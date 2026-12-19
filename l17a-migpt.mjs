import {createSession} from './l17a.mjs'

// Explicit opt-in. Nothing is sent on import or outside a lesson.
export function withEnglish(config, options={}) {
  const {baseURL,apiKey,model}=config.openai
  const clock=options.now??Date.now
  let history=[],expires=0,timer
  function clear(){
    clearTimeout(timer)
    history=[]
    expires=0
  }
  function remember(messages){
    clear()
    history=messages.slice(-6)
    expires=clock()+30000
    timer=setTimeout(clear,30000)
    timer.unref?.()
  }
  const session=createSession(async(text,system)=>{
    const messages=[...history,{role:'user',content:text.slice(0,160)}]
    const response=await (options.fetch??fetch)(baseURL.replace(/\/$/,'')+'/chat/completions',{
      method:'POST',redirect:'error',signal:AbortSignal.timeout(8000),
      headers:{'Content-Type':'application/json',Authorization:'Bearer '+apiKey},
      body:JSON.stringify({model,messages:[{role:'system',content:system},...messages],stream:false})
    })
    if(!response.ok)throw Error('Lesson request failed')
    const line=(await response.json()).choices?.[0]?.message?.content?.trim()
    if(!line || !/^[a-zA-Z ,.!?‘’'“-]+$/.test(line) || line.split(/\s+/).length>14)
      return 'Let us play! Can you say cat?'
    return line
  },options)
  return {...config,async onMessage(engine,msg){
    const q=msg.text?.trim()??''
    if(clock()>=expires)clear()
    if(/播放|点歌|放一首|听歌|冰雪奇缘|堆.*雪人|let\s*(it\s*)?go|build\s*a\s*snowman|[爱艾]莎|音量|关灯|开灯|切歌|暂停/i.test(q)){
      session.stop(); clear()
      return config.onMessage?.call(this,engine,msg)
    }
    if(/^(小爱同学|小爱)$/.test(q)&&expires>clock())return {handled:true}
    let spoken
    const io={speaker:engine.speaker,MiOT:{async doAction(s,a,...args){
      const ok=await engine.MiOT.doAction(s,a,...args)
      if(ok&&a===3)spoken=args[0]
      return ok
    }}}
    try {
      if(await session.handle(io,msg)){
        if(spoken){
          if(/英语|学英语/.test(q))clear()
          remember([...history,{role:'user',content:q.slice(0,160)},{role:'assistant',content:spoken}])
        }else clear()
        return {handled:true}
      }
    }catch{
      clear();session.stop()
      console.warn('English session stopped')
      return {handled:true}
    }
    clear()
    return config.onMessage?.call(this,engine,msg)
  }}
}
