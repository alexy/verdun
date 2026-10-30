import assert from 'node:assert/strict';
import test from 'node:test';
import { publicReadCache } from '../../lib/src/traffic/public-read-cache.js';
test('public reads coalesce, refresh, serve bounded stale data and honor cooldown',async()=>{
 let now=0,calls=0; const read=publicReadCache({now:()=>now});
 const load=async()=>{calls++;return {edition:calls}};
 const [a,b]=await Promise.all([read('public',load,()=>true),read('public',load,()=>true)]);
 assert.equal(calls,1);assert.deepEqual(a,b);
 now=61_000;const fail=async()=>{calls++;throw Error('429')};
 assert.deepEqual(await read('public',fail,()=>true),a);assert.equal(calls,2);
 await read('public',fail,()=>true);assert.equal(calls,2);
 now=400_000;await assert.rejects(read('public',fail,()=>true),/429/);
});
test('nonretryable errors never resurrect an invalid edition',async()=>{
 let now=0;const read=publicReadCache({now:()=>now});
 await read('edition',async()=>1,()=>false); now=61_000;
 await assert.rejects(read('edition',async()=>{throw Error('409')},()=>false));
 assert.equal(await read('edition',async()=>2,()=>false),2);
});
