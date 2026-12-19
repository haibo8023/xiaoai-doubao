// Experimental MiGPT-Next adapter for xiaomi.wifispeaker.l17a.
// MIoT spec v1/v2 service 7. No raw audio, firmware changes or persistent history.
// Call before general AI fallback. Supply reply(text, instructions) explicitly.
// Stop this session before dispatching local music. Timing is an estimate.
export const instructions = "Play English games with a three-year-old. Use English only. Answer in at most ten simple words. Accept Chinese, gently model correct English and ask one playful question. Never request personal information. No dangerous activities. For distress ask a parent for help."
export function createSession(reply, {now=Date.now, wait=ms=>new Promise(r=>setTimeout(r,ms))}={}) {
  let deadline=0, generation=0, turns=0
  function stop(){ generation++; deadline=0; turns=0 }
  async function handle(engine,msg){
    const text=msg.text?.trim()
    if(!text)return false
    const q=text.toLowerCase().replace(/[\s，。！？,.!?]/g,'').replace(/^小爱同学/,'')
    if(!q)return false
    const start=/^(开始英语陪练|英语时间|开始学英语)$/.test(q)
    if(!start && now()>=deadline){stop();return false}
    if(/^(播放|暂停|音量|关灯|开灯|大声|小声|关闭|打开)/.test(q)){stop();return false}
    if(/^(结束|退出|停止|再见|不玩了|bye|goodbye)/.test(q)){stop();return true}
    if(start)stop()
    const id=++generation
    deadline=now()+30000
    const live=()=>id===generation && now()<deadline
    try {
      await engine.speaker.abortXiaoAI()
      if(!live())return true
      const line=start?'Hello! What animal says meow?':await reply(text,instructions)
      if(!live())return true
      if(typeof line!=='string'||!line.trim()||line.length>120)throw Error('Invalid short reply')
      if(!await engine.MiOT.doAction(7,3,line))throw Error('Speech rejected')
      if(!live())return true
      if(++turns>=10){stop();return true}
      await wait(1100+450*line.trim().split(/\s+/).length)
      if(!live())return true
      if(!await engine.MiOT.doAction(7,1))throw Error('Wake rejected')
      if(live())deadline=now()+30000
      return true
    } catch(error){if(id===generation)stop();throw error}
  }
  return {handle,stop}
}
