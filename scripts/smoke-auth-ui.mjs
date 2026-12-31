import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { chromium } from '@playwright/test'
import ts from 'typescript'

const source = await readFile('src/core/auth-ui.ts', 'utf8')
const javascript = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.ES2022,
    target: ts.ScriptTarget.ES2022,
  },
  fileName: 'auth-ui.ts',
  reportDiagnostics: true,
})
if (javascript.diagnostics?.length) {
  throw new Error(ts.formatDiagnostics(javascript.diagnostics, {
    getCanonicalFileName: (fileName) => fileName,
    getCurrentDirectory: () => process.cwd(),
    getNewLine: () => '\n',
  }))
}

const server = createServer((request, response) => {
  if (request.url === '/auth-ui.js') {
    response.writeHead(200, { 'content-type': 'text/javascript; charset=utf-8' })
    response.end(javascript.outputText)
    return
  }
  response.writeHead(200, { 'content-type': 'text/html; charset=utf-8' })
  response.end(`<!doctype html><html><body><main id="auth"></main><script type="module">
    window.authUi = await import('/auth-ui.js')
    window.authReady = true
  </script></body></html>`)
})

await new Promise((resolve, reject) => {
  server.once('error', reject)
  server.listen(0, '127.0.0.1', resolve)
})

const address = server.address()
if (!address || typeof address === 'string') throw new Error('auth UI smoke server did not bind')

const browser = await chromium.launch({ headless: true })
try {
  const page = await browser.newPage()
  await page.goto(`http://127.0.0.1:${address.port}/`)
  await page.waitForFunction(() => window.authReady === true)
  await page.evaluate(() => {
    window.authCalls = []
    window.authPending = {}
    const deferred = (key) => new Promise((resolve, reject) => {
      window.authPending[key] = { resolve, reject }
    })
    window.authController = window.authUi.mountVerdunAuth(document.querySelector('#auth'), {
      initialIntent: 'sign_up',
      continuations: { signUp: 'to continue', logIn: 'to return' },
      note: 'Context <strong>stays text</strong>.',
      adapters: {
        signUp(input) {
          window.authCalls.push({ action: 'sign_up', input })
          return deferred('sign_up')
        },
        requestLoginCode(input) {
          window.authCalls.push({ action: 'request_code', input })
          return deferred('request_code')
        },
        logInWithPassword(input) {
          window.authCalls.push({ action: 'password', input })
          return deferred('password')
        },
        completeChallenge(input) {
          window.authCalls.push({ action: 'challenge', input })
          return deferred('challenge')
        },
        async mountGoogle() {
          return false
        },
      },
      onAuthenticated(account) {
        window.authCalls.push({ action: 'authenticated', account })
      },
      onNotice(message) {
        window.authCalls.push({ action: 'notice', message })
      },
      errorMessage(error) {
        return error instanceof Error ? error.message : String(error)
      },
    })
  })

  await expectText(page, '.verdun-auth__heading', 'Sign up to continue')
  await expectText(page, '.verdun-auth__note', 'Context <strong>stays text</strong>.')
  await assertCount(page, '.verdun-auth__note strong', 0, 'app notes must be escaped')
  await assertCount(page, '[role="tab"][data-verdun-auth-intent]', 2, 'persistent Sign up / Log in choices')
  await page.waitForFunction(() => !document.querySelector('[data-verdun-auth-google-group]'))
  await assertFocused(page, '#auth input[name="email"]', 'initial auth focus should enter the email field')

  await page.getByLabel('Email').fill('friend@example.test')
  await page.getByLabel('Choose a password (10+ characters)').fill('correct horse battery staple')
  await page.getByRole('button', { name: 'Sign up', exact: true }).last().click()
  await expectText(page, '.verdun-auth__submit', 'Sending verification…')
  await assert(page, '.verdun-auth__submit:disabled', 'sign-up submit should disable immediately')
  await assertFocused(page, '.verdun-auth__heading', 'pending sign-up should retain focus inside auth')
  await assertCount(page, '[data-verdun-auth-google-group]', 0, 'unavailable provider must stay hidden while email is pending')
  await page.locator('.verdun-auth__submit').dispatchEvent('click')
  await assertCallCount(page, 'sign_up', 1, 'sign-up must not submit twice while pending')
  await page.evaluate(() => window.authPending.sign_up.resolve({ challengeId: 'signup-challenge' }))

  await expectText(page, '.verdun-auth__heading', 'Check your email to finish signing up')
  await expectText(page, '.verdun-auth__challenge-copy', 'If this email can be used to sign up')
  await assertFocused(page, '#auth input[name="code"]', 'sign-up challenge should focus the code field')
  await assertCount(page, '[role="tab"][data-verdun-auth-intent]', 2, 'intent choices during challenge')
  await assertState(page, { intent: 'sign_up', stage: 'challenge', email: 'friend@example.test', challengePurpose: 'verify_email' })

  await page.getByRole('tab', { name: 'Log in' }).click()
  await expectText(page, '.verdun-auth__heading', 'Log in to return')
  await expectText(page, '.verdun-auth__hint', 'For existing accounts only. A login code does not create an account.')
  await assertInputValue(page, '#auth input[name="email"]', 'friend@example.test', 'email should survive intent changes')
  await assertFocused(page, '#auth input[name="email"]', 'login-code intent should focus the email field')
  await assertState(page, { intent: 'log_in', loginMethod: 'email_code', stage: 'credentials', challengePurpose: null })

  await page.getByRole('button', { name: 'Email me a login code' }).click()
  await expectText(page, '.verdun-auth__submit', 'Sending code…')
  await assert(page, '.verdun-auth__submit:disabled', 'login-code submit should disable immediately')
  await page.locator('.verdun-auth__submit').dispatchEvent('click')
  await assertCallCount(page, 'request_code', 1, 'login code must not submit twice while pending')
  await page.evaluate(() => window.authPending.request_code.reject(new Error('Delivery failed safely.')))
  await expectText(page, '.verdun-auth__error', 'Delivery failed safely.')
  await assertInputValue(page, '#auth input[name="email"]', 'friend@example.test', 'email should survive errors')

  await page.getByRole('tab', { name: 'Password', exact: true }).click()
  await assertCount(page, '.verdun-auth__error:not(:empty)', 0, 'changing methods should clear inline errors')
  await assertFocused(page, '#auth input[name="password"]', 'password method should focus the password when email is retained')
  await page.getByLabel('Password', { exact: true }).fill('wrong password value')
  await page.getByRole('tab', { name: 'Email code' }).click()
  await page.getByRole('tab', { name: 'Password', exact: true }).click()
  await assertInputValue(page, '#auth input[name="password"]', '', 'password should clear on method changes')
  await page.getByLabel('Password', { exact: true }).fill('correct horse battery staple')
  await page.getByRole('button', { name: 'Log in', exact: true }).last().click()
  await expectText(page, '.verdun-auth__submit', 'Logging in…')
  await page.evaluate(() => window.authPending.password.resolve({ id: 'account-1' }))
  await page.waitForFunction(() => window.authCalls.some((entry) => entry.action === 'authenticated'))

  await page.getByRole('tab', { name: 'Email code' }).click()
  await page.getByRole('button', { name: 'Email me a login code' }).click()
  await page.evaluate(() => window.authPending.request_code.resolve({ challengeId: 'login-challenge' }))
  await expectText(page, '.verdun-auth__heading', 'Check your email to log in')
  await expectText(page, '.verdun-auth__challenge-copy', 'If an account uses that address')
  await assertFocused(page, '#auth input[name="code"]', 'login challenge should focus the code field')
  await page.getByLabel('Six-digit code').fill('12a34b56')
  await assertInputValue(page, '#auth input[name="code"]', '123456', 'code input should retain only six digits')
  await page.getByRole('button', { name: 'Confirm code' }).click()
  await expectText(page, '.verdun-auth__submit', 'Confirming…')
  await page.evaluate(() => window.authPending.challenge.reject(new Error('That code did not work.')))
  await expectText(page, '.verdun-auth__error', 'That code did not work.')
  await assertInputValue(page, '#auth input[name="code"]', '', 'code should clear after a failed attempt')
  await page.getByRole('tab', { name: 'Sign up' }).click()
  await assertState(page, { intent: 'sign_up', stage: 'credentials', email: 'friend@example.test', challengePurpose: null })
  if (await page.locator('input[name="code"]').count()) throw new Error('code input survived leaving its challenge')

  await page.evaluate(() => window.authController.destroy())
  await assertCount(page, '#auth > *', 0, 'destroy should clear the mounted UI')

  await page.evaluate(() => {
    const resolved = async () => ({ challengeId: 'unused' })
    window.authController = window.authUi.mountVerdunAuth(document.querySelector('#auth'), {
      adapters: {
        signUp: resolved,
        requestLoginCode: resolved,
        logInWithPassword: async () => ({ id: 'unused' }),
        completeChallenge: async () => ({ id: 'unused' }),
        mountGoogle(host) {
          host.innerHTML = '<button type="button">Continue with Google</button>'
          return true
        },
      },
      onAuthenticated() {},
    })
  })
  await expectText(page, '.verdun-auth__provider-hint', 'Continue with Google signs you up if you’re new and logs you in if you already have an account.')
  await expectText(page, '[data-verdun-auth-google]', 'Continue with Google')
  await page.evaluate(() => window.authController.destroy())

  await page.evaluate(() => {
    window.authCalls = []
    window.providers = []
    window.authController = window.authUi.mountVerdunProviderAuth(document.querySelector('#auth'), {
      continuation: 'to <em>continue</em>',
      note: 'Use your organization account.',
      providerHint: 'New members can join with this provider.',
      adapters: {
        mountProvider(host, context) {
          window.providers.push(context)
          if (window.providers.length === 1) return false
          host.innerHTML = '<button type="button">Continue with Example</button>'
          host.querySelector('button').onclick = () => context.onCredential('test-input')
          return () => window.authCalls.push({ action: 'cleanup' })
        },
        authenticate(input, signal) {
          window.authCalls.push({ action: 'verify', input })
          return new Promise((resolve, reject) => { window.authPending.verify = { resolve, reject, signal } })
        },
      },
      onAuthenticated(account) {
        window.authCalls.push({ action: 'authenticated', account })
      },
      errorMessage: error => error.message === 'provider_unavailable'
        ? 'Sign-in is unavailable.'
        : 'Check the <strong>account</strong>.',
    })
  })
  const retry = page.getByRole('button', { name: 'Try again' })
  const provider = page.getByRole('button', { name: 'Continue with Example' })
  await expectText(page, '.verdun-auth__heading', 'Sign in to <em>continue</em>')
  await assertCount(page, '#auth em, #auth form, #auth input, #auth [role=tab], .verdun-auth__divider', 0, 'provider-only controls')
  await expectText(page, '#auth [role=alert]', 'Sign-in is unavailable.')
  await retry.click()
  await expectText(page, '.verdun-auth__provider-hint', 'New members can join with this provider.')
  await page.evaluate(() => window.providers[0].onError(new Error('late failure')))
  await provider.click()
  await expectText(page, '#auth [role=status]', 'Signing in…')
  await page.evaluate(() => window.providers[1].onCredential('duplicate'))
  await assertCallCount(page, 'verify', 1, 'only the first credential should be verified while pending')
  await page.evaluate(() => window.authPending.verify.reject(new Error('internal failure')))
  await expectText(page, '#auth [role=alert]', 'Check the <strong>account</strong>.')
  await assertCount(page, '#auth strong', 0, 'provider error copy must be escaped')
  await assertCallCount(page, 'cleanup', 1, 'failed provider cleanup')
  await retry.click()
  await page.evaluate(() => window.providers[1].onCredential('stale'))
  await provider.click()
  await assertCallCount(page, 'verify', 2, 'only the current mount can submit credentials')
  await page.evaluate(() => window.authPending.verify.resolve({ id: 'verified' }))
  await expectText(page, '#auth [role=status]', 'Signed in.')
  await assertCallCount(page, 'authenticated', 1, 'provider completion must run once')
  await page.evaluate(() => { window.authController.destroy(); window.authController.destroy() })
  await assertCallCount(page, 'cleanup', 2, 'provider cleanup must run once per successful mount')
  await assertCount(page, '#auth > *', 0, 'provider destroy clears the host')

  await page.evaluate(() => {
    window.authController = window.authUi.mountVerdunProviderAuth(document.querySelector('#auth'), {
      adapters: {
        mountProvider(host, context) {
          void context.onCredential('late')
          return new Promise(resolve => { window.authPending.mount = resolve })
        },
        authenticate(input, signal) {
          return new Promise(resolve => { window.authPending.verify = { resolve, signal } })
        },
      },
      onAuthenticated() { window.authCalls.push({ action: 'authenticated' }) },
    })
    window.authController.destroy()
    if (!window.authPending.verify.signal.aborted) throw new Error('destroy must cancel verification')
    window.authPending.mount(() => window.authCalls.push({ action: 'cleanup' }))
    window.authPending.verify.resolve({ id: 'too-late' })
  })
  await assertCallCount(page, 'cleanup', 3, 'late mount also gets cleaned up')
  await assertCallCount(page, 'authenticated', 1, 'a destroyed controller must ignore late results')
  await assertCount(page, '#auth > *', 0, 'late completion must not restore the dialog')
  console.log('auth UI smoke passed')
} finally {
  await browser.close()
  await new Promise((resolve) => server.close(resolve))
}

async function expectText(page, selector, expected) {
  await page.waitForFunction(([target, text]) => document.querySelector(target)?.textContent?.includes(text), [selector, expected])
}

async function assert(page, selector, message) {
  if (await page.locator(selector).count() === 0) throw new Error(message)
}

async function assertCount(page, selector, expected, label) {
  const actual = await page.locator(selector).count()
  if (actual !== expected) throw new Error(`${label}: expected ${expected}, found ${actual}`)
}

async function assertCallCount(page, action, expected, label) {
  const actual = await page.evaluate((name) => window.authCalls.filter((entry) => entry.action === name).length, action)
  if (actual !== expected) throw new Error(`${label}: expected ${expected}, found ${actual}`)
}

async function assertInputValue(page, selector, expected, label) {
  const actual = await page.locator(selector).inputValue()
  if (actual !== expected) throw new Error(`${label}: expected ${JSON.stringify(expected)}, found ${JSON.stringify(actual)}`)
}

async function assertFocused(page, selector, label) {
  try {
    await page.waitForFunction((target) => document.activeElement?.matches(target), selector)
  } catch {
    const active = await page.evaluate(() => document.activeElement?.outerHTML ?? '(none)')
    throw new Error(`${label}: active element was ${active}`)
  }
}

async function assertState(page, expected) {
  const actual = await page.evaluate(() => window.authController.getState())
  for (const [key, value] of Object.entries(expected)) {
    if (actual[key] !== value) throw new Error(`auth state ${key}: expected ${JSON.stringify(value)}, found ${JSON.stringify(actual[key])}`)
  }
}
