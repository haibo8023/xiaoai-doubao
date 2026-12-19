import {createSession} from './l17a.mjs'
import assert from 'node:assert/strict'
let t=1, calls=[]
const engine={speaker:{abortXiaoAI:async()=>true},MiOT:{doAction:async(...args)=>{calls.push(args);return true}}}
const s=createSession(async()=> 'Yes! A cat!',{now:()=>t,wait:async()=>{}})
const say=text=>s.handle(engine,{text})
assert.equal(await say('猫'),false)
await say('英语时间')
await say('猫')
assert.deepEqual(calls.map(a=>a.slice(0,2)),[[7,3],[7,1],[7,3],[7,1]])
await say('再见')
assert.equal(await say('猫'),false)
await say('开始学英语')
t+=31000
assert.equal(await say('猫'),false)
await say('英语时间')
assert.equal(await say('播放堆雪人'),false)
assert.equal(await say('猫'),false)
console.log('OK')
