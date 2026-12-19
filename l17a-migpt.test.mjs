import assert from 'node:assert/strict'
import {withEnglish} from './l17a-migpt.mjs'
let time=1,requests=0,actions=[]
const engine={speaker:{abortXiaoAI:async()=>true},MiOT:{doAction:async(...args)=>{actions.push(args);return true}}}
const c=withEnglish({openai:{baseURL:'https://example.invalid'},onMessage(){return 'native'}},{
  now:()=>time,wait:async()=>{},fetch:async(url,opts)=>{
    requests++
    assert.equal(JSON.parse(opts.body).messages.at(-1).content,'小猫')
    return {ok:true,json:async()=>({choices:[{message:{content:'Yes! A cat!'}}]})}
  }
})
const say=text=>c.onMessage(engine,{text})
assert.equal(await say('今天星期几'),'native')
await say('英语时间')
await say('小爱同学')
await say('小猫')
assert.deepEqual(actions.map(a=>a[1]),[3,1,3,1])
assert.equal(await say('播放汪汪队的歌'),'native')
assert.equal(await say('小猫'),'native')
await say('开始学英语')
await say('再见')
assert.equal(await say('小猫'),'native')
await say('英语时间')
time+=31000
assert.equal(await say('小猫'),'native')
assert.equal(requests,1)
console.log('Integration OK')
