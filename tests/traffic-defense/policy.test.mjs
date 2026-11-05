import assert from 'node:assert/strict';
import test from 'node:test';
import {readRateLimitRule, crawlerDefenseRules, invalidQueryRule} from '../../scripts/public/traffic-defense.mjs';
test('default observes only GETs in explicit route prefixes',()=>{
 const r=readRateLimitRule({name:'reads',paths:['/api/','/people/'],requests:120});
 assert.equal(r.action.mitigate.rateLimit.limit,120);
 assert.equal(r.action.mitigate.rateLimit.action,'log');
 assert.deepEqual(r.conditionGroup.map(g=>g.conditions[1]),Array(2).fill({type:'method',op:'eq',value:'GET'}));
});
test('crawler deny tokens do not capture assistants, search, or previews',()=>{
 const rules=crawlerDefenseRules({userAgents:['GPTBot','ClaudeBot','meta-externalagent','MJ12bot','cohere.ai']});
 const matches=new RegExp(rules[1].conditionGroup[0].conditions[0].value,'i');
 for(const agent of ['Mozilla/5.0 (compatible; GPTBot/1.0)','claudebot/1.0','meta-externalagent/1.1','MJ12bot/v1','cohere.ai']) assert.ok(matches.test(agent),agent);
 for(const agent of ['ChatGPT-User/1.0','Claude-User/1.0','Googlebot/2.1','bingbot/2.0','facebookexternalhit/1.1','Slackbot-LinkExpanding','notGPTBot','cohereXai']) assert.equal(matches.test(agent),false,agent);
 assert.equal(rules[0].action.mitigate.actionDuration,'1h');
 assert.equal(rules[0].action.mitigate.rateLimit.limit,10);
 assert.equal(rules[1].action.mitigate.actionDuration,undefined);
});
test('hourly read challenges exclude mutations and reject unsafe persistence',()=>{
 const r=readRateLimitRule({name:'hourly',paths:['/people/'],requests:300,window:3600,methods:['GET','HEAD'],action:'challenge'});
 assert.deepEqual(r.conditionGroup[0].conditions[1],{type:'method',op:'inc',value:['GET','HEAD']});
 assert.equal(r.action.mitigate.actionDuration,undefined);
 for(const patch of [{methods:['POST']},{duration:3600},{duration:42,action:'deny'}]) assert.throws(()=>readRateLimitRule({name:'x',paths:['/people/'],requests:300,...patch}));
 for(const userAgents of [[],['bot'],['Mozilla'],['.*'],['GPTBot|Googlebot']]) assert.throws(()=>crawlerDefenseRules({userAgents}));
});
test('unsafe or invalid policies fail before creating drafts',()=>{
 for(const patch of [{paths:['/']},{requests:0},{window:1},{keys:['cookie']},{action:'bypass'}])
  assert.throws(()=>readRateLimitRule({name:'reads',paths:['/api/'],requests:120,...patch}));
});
test('query validation rejects only present malformed parameters on public reads',()=>{
 const rule=invalidQueryRule({name:'queries',paths:['/directory'],parameters:[{key:'offset',pattern:'^(0|[1-9][0-9]{0,6})$'}]});
 const conditions=rule.conditionGroup[0].conditions;
 assert.deepEqual(conditions[2],{type:'query',key:'offset',op:'ex'});
 assert.equal(conditions[3].neg,true);
 const valid=new RegExp(conditions[3].value);
 for(const value of ['0','50','1234567']) assert.ok(valid.test(value));
 for(const value of ['-1','NaN','Infinity','1e6','10000000']) assert.equal(valid.test(value),false);
 assert.throws(()=>invalidQueryRule({name:'x',paths:['/directory'],parameters:[{key:'offset',pattern:'.*'}]}));
});
