const fs = require('node:fs')
const path = require('node:path')
const http = require('node:http')
const {spawn, execFileSync} = require('node:child_process')
const {randomBytes} = require('node:crypto')
const {setTimeout: delay} = require('node:timers/promises')
const fromLauncher = process.argv.includes('--launcher')
const ui = fs.readFileSync(path.join(__dirname,'glass.js'),'utf8')
const config = path.join(__dirname,'theme.json')
const secret = randomBytes(24).toString('hex')
const clients = new Map()
let state = fs.existsSync(config) ? JSON.parse(fs.readFileSync(config,'utf8')) : {}
let revision = 0
let imageRevision = 0
let address
let saveTimer
function save(){
  clearTimeout(saveTimer)
  saveTimer = null
  try {
    fs.writeFileSync(config+'.tmp',JSON.stringify(state))
    fs.renameSync(config+'.tmp',config)
  } catch(e){ console.error('保存失败',e.message) }
}
function update(change){
  if(change.reset) state = {}
  else state = {...state,...change}
  revision++
  if(change.reset || 'image' in change) imageRevision=revision
  for (const client of clients.values()) client.apply(change.reset ? state : change, !!change.reset)
  clearTimeout(saveTimer)
  saveTimer = setTimeout(save,350)
}
process.on('exit',()=>{if(saveTimer) save()})
process.on('SIGINT',()=>process.exit())
const server = http.createServer(async (req,res)=>{
  res.setHeader('Cache-Control','no-store')
  res.setHeader('Referrer-Policy','no-referrer')
  res.setHeader('X-Frame-Options','DENY')
  if(req.headers.host !== address || req.url !== '/'+secret){
    res.writeHead(404).end()
    return
  }
  if(req.method==='GET'){
    res.setHeader('Content-Type','text/html; charset=utf-8')
    res.end('<!doctype html><title>Liquid Glass · Codex</title><body style="margin:0;background:#111827"><script>'+ui+';mountGlass(true)</script></body>')
    return
  }
  if(req.method!=='POST'||req.headers.origin!=='http://'+address){
    res.writeHead(403).end()
    return
  }
  try {
    let body=''
    for await(const chunk of req.setEncoding('utf8')){
      body+=chunk
      if(body.length>16000000) throw Error()
    }
    const msg=JSON.parse(body)
    if(msg.change) update(msg.change)
    const snapshot={image:'',...state}
    if(msg.revision>=imageRevision) delete snapshot.image
    res.end(JSON.stringify({revision,state:msg.revision===revision?undefined:snapshot}))
  } catch {res.writeHead(400).end()}
})
function openPanel(){
  const url='http://'+address+'/'+secret
  const edge=path.join(process.env['ProgramFiles(x86)'],'Microsoft/Edge/Application/msedge.exe')
  const child=fs.existsSync(edge) ? spawn(edge,['--app='+url,'--window-size=510,820'],{detached:true,stdio:'ignore'}) :
    spawn('rundll32.exe',['url.dll,FileProtocolHandler',url],{stdio:'ignore'})
  child.unref()
}
function isGlassPage(page){
  if(page.type!=='page'||!/^app:\/\/-\/index\.html(?:[?#]|$)/.test(page.url))return false
  const route=new URL(page.url).searchParams.get('initialRoute')||''
  return !/^\/avatar-overlay(?:[/?#]|$)/.test(route)
}
function connect(page){
  const ws=new WebSocket(page.webSocketDebuggerUrl)
  let id=0
  const send=(method,params={})=>ws.send(JSON.stringify({id:++id,method,params}))
  const evaluate=expression=>send('Runtime.evaluate',{expression})
  const client={
    apply(data,reset){
      if(ws.readyState===1) evaluate('window.__liquidUpdate?.('+JSON.stringify(data)+','+reset+')')
    }
  }
  clients.set(page.id,client)
  ws.onclose=()=>clients.delete(page.id)
  ws.onerror=()=>ws.close()
  ws.onopen=()=>{
    send('Runtime.enable')
    send('Runtime.addBinding',{name:'__codexGlassMessage'})
    send('Page.enable')
    mount()
  }
  function mount(){
    evaluate('if(location.protocol==="app:" && location.host==="-" && document.body){'+ui+';mountGlass(false)}')
  }
  ws.onmessage=event=>{
    const {method,params,result,error}=JSON.parse(event.data)
    if(error||result?.exceptionDetails) console.error(error?.message||result.exceptionDetails.exception?.description)
    if(method==='Page.loadEventFired') mount()
    if(method!=='Runtime.bindingCalled'||params.name!=='__codexGlassMessage') return
    const msg=JSON.parse(params.payload)
    if(msg.ready) client.apply(state,true)
    else if(msg.open) openPanel()
    else if(msg.change) update(msg.change)
  }
}
async function main(){
  const folder=execFileSync('powershell.exe',['-NoProfile','-Command',
    '[Console]::OutputEncoding=[Text.Encoding]::UTF8; (Get-AppxPackage OpenAI.Codex).InstallLocation'],{encoding:'utf8',windowsHide:true}).trim()
  const exe=path.join(folder,'app','ChatGPT.exe')
  if(!fs.existsSync(exe)) throw Error('找不到 Windows 商店版 Codex')
  const profile=path.join(process.env.APPDATA,'Codex/web/Codex')
  const markers=[path.join(profile,'DevToolsActivePort'),path.join(process.env.LOCALAPPDATA,'Packages/OpenAI.Codex_2p2nqsd0c76g0/LocalCache/Roaming/Codex/web/Codex/DevToolsActivePort')]
  const stamp=f=>{try{return fs.statSync(f).mtimeMs}catch{return 0}}
  const before=markers.map(stamp)
  execFileSync('powershell.exe',['-NoProfile','-NonInteractive','-Command'," $ErrorActionPreference='Stop'; Add-Type -TypeDefinition 'using System;using System.Runtime.InteropServices;public class PackagedLaunch { [ComImport,Guid(\"2e941141-7f97-4756-ba1d-9decde894a3d\"),InterfaceType(ComInterfaceType.InterfaceIsIUnknown)] interface Manager {void ActivateApplication([MarshalAs(UnmanagedType.LPWStr)] string id,[MarshalAs(UnmanagedType.LPWStr)] string args,uint flags,out uint pid);} public static void Run(string id,string args){uint pid;var m=(Manager)Activator.CreateInstance(Type.GetTypeFromCLSID(new Guid(\"45BA127D-10A8-46EA-8AB7-56EA9078943C\")));m.ActivateApplication(id,args,0,out pid);} }'; $pkg=Get-AppxPackage OpenAI.Codex; if(!$pkg){throw 'Missing ChatGPT package'}; [PackagedLaunch]::Run(($pkg.PackageFamilyName+'!App'),('--user-data-dir='+[char]34+$env:GLASS_PROFILE+[char]34+' --remote-debugging-port=0'))"],{windowsHide:true,env:{...process.env,GLASS_PROFILE:profile}})
  let port
  for(let i=0;i<150&&!port;i++){
    await delay(200)
    for(const [j,f] of markers.entries())if(stamp(f)>before[j]){
      try{port=Number(fs.readFileSync(f,'utf8').split('\n')[0])}catch{}
      if(port)break
    }
  }
  if(!port) throw Error('请先从系统托盘退出已运行的原版 Codex，再点击 Codex 美化快捷方式。')
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  address='127.0.0.1:'+server.address().port
  if(fromLauncher) process.stdout.write('ready\n')
  else console.log('美化已启动，点击右侧水滴打开设置。')
  let misses=0
  while(misses<5){
    try {
      const response=await fetch('http://127.0.0.1:'+port+'/json/list',{signal:AbortSignal.timeout(2500)})
      const pages=await response.json()
      for(const page of pages){
        if(!clients.has(page.id)&&isGlassPage(page)) connect(page)
      }
      misses=0
    } catch {misses++}
    await delay(1200)
  }
  process.exit()
}
main().catch(e=>{
  if(fromLauncher) process.stdout.write(e.message+'\n',()=>process.exit(1))
  else {console.error(e.message);process.exit(1)}
})
