import assert from 'node:assert/strict';
import test from 'node:test';
import {readRateLimitRule} from '../../scripts/public/traffic-defense.mjs';
test('default observes only GETs in explicit route prefixes',()=>{
 const r=readRateLimitRule({name:'reads',paths:['/api/','/people/'],requests:120});
 assert.equal(r.action.mitigate.rateLimit.limit,120);
 assert.equal(r.action.mitigate.rateLimit.action,'log');
 assert.deepEqual(r.conditionGroup.map(g=>g.conditions[1]),Array(2).fill({type:'method',op:'eq',value:'GET'}));
});
test('unsafe or invalid policies fail before creating drafts',()=>{
 for(const patch of [{paths:['/']},{requests:0},{window:1},{keys:['cookie']},{action:'bypass'}])
  assert.throws(()=>readRateLimitRule({name:'reads',paths:['/api/'],requests:120,...patch}));
});
