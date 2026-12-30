function mountGlass(standalone){
  // 智能伙伴与主窗口共用入口，浮窗必须保持透明。
  if(!standalone){
    const route=new URLSearchParams(location.search).get('initialRoute')||''
    if(/^\/avatar-overlay(?:[/?#]|$)/.test(route)||document.querySelector('#root [data-avatar-overlay-content-frame]'))return
  }
  if(window.__liquidUpdate){
    window.__codexGlassMessage?.('{"ready":true}')
    return
  }
  const defaults={
    enabled:true,mode:'auto',image:'',scale:100,x:50,y:50,brightness:92,soft:0,
    start:'#13203e',end:'#321846',angle:145,from:0,to:100,a:18,b:40,
    opacity:24,blur:9,radius:24,shine:34,bend:21,motion:true
  }
  let settings={...defaults}
  const host=document.createElement('div')
  host.id='liquid-glass'
  document.body.append(host)
  const root=host.attachShadow({mode:'open'})
  const style=document.createElement('style')
  document.head.append(style)
  const wallpaper=document.createElement('div')
  wallpaper.id='liquid-wallpaper'
  const photo=document.createElement('div')
  wallpaper.append(photo)
  document.body.prepend(wallpaper)
  const slider=(key,label,max=100,min=0,unit='%')=>`<label>${label}<output id="o-${key}"></output><input type="range" data-key="${key}" min="${min}" max="${max}" data-unit="${unit}"></label>`
  const toggle=(key,label)=>`<label class="toggle">${label}<input type="checkbox" data-key="${key}"></label>`
  root.innerHTML=`<style>
  :host{all:initial;position:fixed;z-index:2147483646;right:14px;top:50%;font:14px/1.5 "Segoe UI","Microsoft YaHei",sans-serif;color:white;pointer-events:none;-webkit-app-region:no-drag}
  *{box-sizing:border-box}
  button,select,input{font:inherit;cursor:pointer;accent-color:#9de6fc}
  button,select{border:1px solid #ffffff24;background:#ffffff10;color:inherit;border-radius:12px;padding:7px 12px;transition:background .2s}
  option{background:#172038;color:white}
  button:hover,select:hover{background:#ffffff29}
  button[data-lg-hover]:not(#drop){background-image:radial-gradient(72px circle at var(--lg-hx) var(--lg-hy),#ffffff23,transparent)}
  button[data-lg-press]:not(#drop){scale:calc(1 - var(--lg-force,0) * .05)}
  #drop{pointer-events:auto;touch-action:none;display:grid;place-items:center;width:38px;height:38px;padding:0;border-radius:50%;background:radial-gradient(ellipse at 32% 8%,#ffffff38,transparent 68%),#20314d44;box-shadow:inset 0 1px 1px #ffffff80,inset 0 -1px 2px #a8d3ff55,0 4px 14px #08173026;backdrop-filter:blur(7px) saturate(132%);cursor:grab}
  #drop:active{cursor:grabbing}
  article{pointer-events:auto;position:fixed;top:50%;right:18px;transform:translateY(-50%);width:min(382px,95vw);max-height:92vh;overflow:auto;scrollbar-width:thin;scrollbar-color:#ffffff33 transparent;padding:20px;background:radial-gradient(ellipse at var(--light-x,20%) 0%,#e3f6ff1c,transparent 52%),#0c192da8;border:1px solid #ffffff20;border-radius:30px;corner-shape:superellipse(1.5);box-shadow:inset 0 1px 1px #ffffff52,inset 0 -1px 1px #d1eaff24,0 16px 48px #040c2533;backdrop-filter:blur(20px) saturate(135%)}
  article.full{right:50%;transform:translate(50%,-50%);width:min(440px,95vw);max-height:96vh}
  header,footer,.row,.toggle{display:flex;align-items:center;justify-content:space-between;gap:8px}
  strong{font-size:21px;font-weight:600;letter-spacing:-.5px}
  small{color:#bbcede;font-size:12px}
  #close{border:none;background:none;font-size:21px;padding:0 4px}
  nav{display:flex;position:relative;isolation:isolate;margin:16px 0;background:#0002;border-radius:22px;padding:3px}
  nav button{flex:1;border:0;background:none;color:#cdd7e6;z-index:1;border-radius:22px}
  nav .active{color:white}
  #fluid{position:absolute;inset:3px;pointer-events:none;filter:url(#lg-join);opacity:.21}
  #fluid i{position:absolute;top:0;left:0;width:33.3333%;height:100%;border-radius:24px;background:#fff}
  #fluid i+ i{width:22%;left:5.6667%}
  #lens{position:absolute;top:3px;bottom:3px;left:3px;width:calc((100% - 6px)/3);border-radius:24px;box-shadow:inset 0 1px 1px #ffffff5c,inset 0 -1px 2px #def4ff30,0 3px 7px #03142b17;pointer-events:none}
  label{display:block;margin:13px 0;font-size:13px}
  output{float:right;color:#aae8ff;font-variant-numeric:tabular-nums}
  input[type=range]{display:block;width:100%;margin:6px 0;height:14px}
  input[type=color]{border:none;background:none;width:50px;height:32px;vertical-align:middle}
  input[type=checkbox]{width:18px;height:18px}
  #preview{height:98px;border-radius:16px;overflow:hidden;position:relative;isolation:isolate;display:grid;place-items:center;margin:14px 0}
  #sample{padding:10px 26px;corner-shape:superellipse(1.5)}
  footer{margin-top:16px;padding-top:14px;border-top:1px solid #fff2}
  #pick{background:#b9eaff;color:#142336;font-weight:600;flex:1}
  [hidden]{display:none!important}
  </style>
  <button id="drop" title="液态玻璃设置" aria-label="液态玻璃设置" hidden><svg width="21" height="23" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.6"><path d="M12 2C9 6 4.6 10.4 4.6 14.2a7.4 7.4 0 1 0 14.8 0C19.4 10.4 15 6 12 2Z"/><path stroke-linecap="round" d="M8 14q0 3 3 4"/></svg></button>
  <article hidden>
  <header><strong>Liquid Glass</strong><small id="status">自动保存</small><button id="close" aria-label="关闭">×</button></header>
  <div id="preview"><div id="sample">液态玻璃</div></div>
  <div class="row">${toggle('enabled','启用美化')}<select data-key="mode" aria-label="背景基调"><option value="auto">跟随 Codex</option><option value="dark">深色背景</option><option value="light">浅色背景</option></select></div>
  <svg style="position:absolute;width:0;height:0" aria-hidden="true"><filter id="lg-join" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="3.2"/><feColorMatrix values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 17 -8"/></filter></svg>
  <nav><span id="fluid"><i></i><i></i></span><span id="lens"></span><button class="active">背景</button><button>渐变</button><button>玻璃</button></nav>
  <section><div class="row"><button id="pick">选择本地图片</button><button id="clear">默认背景</button></div>
  <input type="file" hidden accept="image/jpeg,image/png,image/webp,image/avif,image/bmp">
  ${slider('scale','缩放',250,100)}${slider('x','水平位置')}${slider('y','垂直位置')}${slider('brightness','亮度',170,10)}${slider('soft','背景模糊',40,0,' px')}</section>
  <section hidden><div class="row"><label>起始色 <input type="color" data-key="start"></label><label>结束色 <input type="color" data-key="end"></label></div>
  ${slider('angle','方向',360,0,'°')}${slider('from','起点')}${slider('to','终点')}${slider('a','起始色不透明度')}${slider('b','结束色不透明度')}</section>
  <section hidden>${slider('opacity','玻璃不透明度',95,5)}${slider('blur','磨砂模糊',45,0,' px')}${slider('bend','折射强度',55,0,'')}${slider('radius','圆角',36,0,' px')}${slider('shine','边缘高光')}${toggle('motion','鼠标跟随光影与悬浮动效')}</section>
  <footer><button id="reset">恢复默认</button><button id="external">独立窗口 ↗</button></footer>
  </article>`
  const $=selector=>root.querySelector(selector)
  const panel=$('article')
  panel.classList.toggle('full',standalone)
  $('#external').hidden=$('#close').hidden=standalone
  function show(open){
    const anchor=drop.getBoundingClientRect()
    panel.hidden=!open
    $('#drop').hidden=open
    if(!standalone && open) expandPanel(anchor)
  }
  $('#drop').onclick=e=>{if(!e.detail||!dragged) show(true)}
  $('#close').onclick=()=>show(false)
  $('#external').onclick=()=>{window.__codexGlassMessage('{"open":true}');show(false)}
  root.querySelectorAll('nav button').forEach((button,index)=>{
    button.onclick=()=>{
      moveLens(index)
      root.querySelectorAll('nav button').forEach(item=>item.classList.toggle('active',item===button))
      root.querySelectorAll('section').forEach((section,i)=>section.hidden=i!==index)
    }
  })
  let version=-1
  let syncing=false
  let pending
  async function sync(){
    if(syncing) return
    syncing=true
    const change=pending
    pending=undefined
    try{
      const response=await fetch(location.href,{method:'POST',body:JSON.stringify({revision:version,change})})
      const data=await response.json()
      version=data.revision
      if(data.state){
        const next={image:settings.image,...data.state,...pending}
        receive(pending?.reset?{}:next,true)
      }
      $('#status').textContent='自动保存'
    }catch{
      $('#status').textContent='连接已断开'
    }finally{
      syncing=false
      if(pending) sync()
    }
  }
  function edit(change){
    receive(change,!!change.reset)
    if(standalone){
      pending=change.reset?change:{...pending,...change}
      sync()
    }else window.__codexGlassMessage(JSON.stringify({change}))
  }
  $('#reset').onclick=()=>edit({reset:true})
  $('#clear').onclick=()=>edit({image:''})
  const file=$('input[type=file]')
  $('#pick').onclick=()=>file.click()
  file.onchange=async()=>{
    if(!file.files.length) return
    try{
      const bitmap=await createImageBitmap(file.files[0])
      const ratio=Math.min(1,3840/Math.max(bitmap.width,bitmap.height))
      const canvas=document.createElement('canvas')
      canvas.width=Math.max(1,Math.round(bitmap.width*ratio))
      canvas.height=Math.max(1,Math.round(bitmap.height*ratio))
      canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height)
      bitmap.close()
      const image=canvas.toDataURL('image/webp',.91)
      if(image.length>15000000) throw Error()
      edit({image})
      $('#status').textContent='自动保存'
    }catch{$('#status').textContent='图片读取失败，请换一张'}
    file.value=''
  }
  const inputs=root.querySelectorAll('[data-key]')
  for(const input of inputs){
    input.oninput=()=>{
      const key=input.dataset.key
      const value=input.type==='range'?+input.value:input.type==='checkbox'?input.checked:input.value
      const change={[key]:value}
      if(key==='from'&&value>settings.to) change.to=value
      if(key==='to'&&value<settings.from) change.from=value
      edit(change)
    }
  }
  function receive(change,reset){
    if(!reset&&Object.keys(change).every(key=>settings[key]===change[key]))return
    settings=reset?{...defaults,...change}:{...settings,...change}
    for(const input of inputs){
      const key=input.dataset.key
      if(input.type==='checkbox') input.checked=settings[key]
      else input.value=settings[key]
      if(input.type==='range') $('#o-'+key).textContent=input.value+input.dataset.unit
    }
    paint()
  }

  const composer='[class*="ComposerSurface-"],.composer-surface-chrome'
  const panes='.app-shell-left-panel,[data-settings-panel],[class*="bg-[var(--app-shell-panel-background"]'
  const popup='.settings-dialog,[role="dialog"]:not(.reply-chain-focus-panel),[role="menu"],[role="listbox"],[role="alertdialog"],[popover]:popover-open'
  const lenses=[composer,panes,popup,'.bg-background-composer-action-bar','[class*="controlSurface-"]'].join(',')
  // 只匹配独立的背景类，保留 hover、选中态、图标和强调色。
  const tintedSurfaces=[
    'surface','surface-card','surface-secondary','surface-tertiary','surface-elevated',
    'surface-elevated-secondary','token-main-surface-primary','token-bg-primary','token-bg-secondary'
  ].map(name=>'[class^="bg-'+name+'/"],[class*=" bg-'+name+'/"]').join(',')
  // dot 的消息和回复面板各有独立背景，气泡只在最内层着色。
  const dotStyles=`
    #root .messaging-root.messaging-embedded,
    #root .messaging-embedded :is(.thread-pane,.message-bubble-wrap,.message-bubble-content,.message-bubble-surface),
    #root .messaging-embedded [class*="transcriptBackdrop-"] .from-surface,
    #root .messaging-embedded .reply-chain-header,
    #root .messaging-embedded .reply-chain-backdrop::before,
    #root [data-dot-sidebar] header::before{
      background:transparent!important;box-shadow:none!important
    }
    #root .messaging-embedded .composer-wrap{
      border-bottom-color:transparent!important
    }
    #root .messaging-embedded .conversation-viewport > .messages-scroll:not(.reply-chain-transcript){
      --lg-footer:var(--messaging-footer-height,0px);
      mask-image:linear-gradient(to bottom,transparent,#000 16px,#000 calc(100% - var(--lg-footer) - 10px),transparent calc(100% - var(--lg-footer) + 5px))!important
    }
    #root .messaging-embedded .reply-chain-backdrop{
      background:rgb(var(--lg-tint) / clamp(.42,var(--lg-alpha),.82))!important;
      backdrop-filter:blur(clamp(12px,var(--lg-blur),22px)) saturate(120%)!important
    }
    #root .messaging-embedded :is(.message-row .message-bubble:not(:has([data-orbit-message-parts]),[data-option-picker-choice]),
      .message-content-presentation button[class*="Card-"],.attachment-card,.typing-bubble,.composer-upload,.message-code-block){
      --lg-message:rgb(var(--lg-tint) / clamp(.15,calc(var(--lg-alpha) + .06),.9));
      background:linear-gradient(145deg,rgb(255 255 255 / calc(var(--lg-edge) * .16)),transparent 68%),var(--lg-message)!important;
      backdrop-filter:blur(min(10px,var(--lg-blur))) saturate(118%);
      box-shadow:inset 0 1px 1px rgb(255 255 255 / calc(var(--lg-edge) * .68)),inset 0 -1px rgb(255 255 255 / .07),0 3px 10px var(--lg-shadow);
      corner-shape:superellipse(1.45)
    }
    #root .messaging-embedded .message-row.self :is(.message-bubble,.message-content-presentation button[class*="Card-"]){
      --lg-message:color-mix(in srgb,var(--messaging-outgoing-background,var(--color-background-info)) 45%,rgb(10 34 68 / calc(.27 + var(--lg-alpha) * .65)));
      color:var(--messaging-outgoing-foreground,white)
    }
    #root .messaging-embedded :is(.message-inline-actions,.reply-chain-focus-panel,.message-list,.message-row){
      --dot-activity-bubble-background:var(--lg-sheet);
      --dot-activity-button-background:var(--lg-sheet)
    }
    #root .messaging-embedded :is(.message-reaction:not([aria-pressed="true"]),.message-markdown code,.working-indicator),
    #root [data-dot-sidebar][data-summary-panel-variant]{
      background-color:var(--lg-sheet)!important
    }
  `
  const surfaceStyles=`
    #root :is(${tintedSurfaces}):not([data-lg-surface],thead),
    #root :is(.bg-page-search,.bg-background-viewer-control,[class~="bg-(--segmented-control-background)"],
      [class~="bg-(--app-shell-sidebar-popover-background)"],.bg-background-mode-toggle-track,.bg-background-segmented-form-track),
    #root [data-settings-panel] :is(textarea.bg-primary-soft,[class^="Material-"],[style*="background-color: var(--color-background-panel"]){
      background-color:var(--lg-sheet)!important
    }
    /* 固定栏的底色用于遮住滚过的文字，渐变不能再盖住下一行。 */
    #root :is([data-settings-panel],.settings-dialog) .sticky.bg-surface{
      border-radius:0 0 12px 12px
    }
    #root [data-settings-panel] .sticky.bg-surface ~ [data-lg-clipped]{
      clip-path:inset(var(--lg-cutoff) -16px -16px)
    }
    #root :is([data-settings-panel],.settings-dialog) .sticky.bg-surface,
    #root [class^="shell-"][data-sticky]::before,
    #root [class*="productTopInset-"]::before{
      background:var(--lg-sheet)!important;
      backdrop-filter:blur(16px) saturate(120%);
      box-shadow:inset 0 -1px rgb(255 255 255 / .07)!important
    }
    #root :is([data-settings-panel],.settings-dialog) .sticky[class~="after:from-surface"]::after,
    #root .viewer-header-fade{
      background:transparent!important;box-shadow:none!important
    }
    #root :is([data-settings-panel],.settings-dialog) thead{
      background-color:transparent!important
    }
    #root :is([data-settings-panel],.settings-dialog) thead :is(th,td){
      background-color:var(--lg-sheet)!important;
      backdrop-filter:blur(10px) saturate(115%);
      box-shadow:inset 0 1px rgb(255 255 255 / .1)!important
    }
    #root :is([data-settings-panel],.settings-dialog) thead th:first-child{border-start-start-radius:10px;border-end-start-radius:10px}
    #root :is([data-settings-panel],.settings-dialog) thead th:last-child{border-start-end-radius:10px;border-end-end-radius:10px}
    #root [data-settings-panel] table[class*="permissions-site-width"] tbody td{
      background-color:rgb(var(--lg-tint) / .08)!important;box-shadow:none!important
    }
    #root [data-settings-panel] table[class*="permissions-site-width"] :is(th,td):is(:first-child,:last-child){
      backdrop-filter:blur(14px) saturate(118%)
    }
    body .command-menu-dialog :is([cmdk-root],[data-cmdk-root],.unified-search-surface),
    body .command-menu-dialog [cmdk-list][data-lg-surface]{
      background:transparent!important;backdrop-filter:none!important;box-shadow:none!important
    }
    body :is([class*="suggestionMenu-"],.composer-home-top-menu):not([data-lg-surface]){
      background:rgb(var(--lg-tint) / .73)!important;
      backdrop-filter:blur(16px) saturate(125%)!important;
      box-shadow:inset 0 1px 1px rgb(255 255 255 / var(--lg-edge)),0 8px 26px var(--lg-shadow)!important
    }
  `
  // 固定栏使用半透明背景时，裁掉已滚入固定栏背后的正文。
  function updateSettingsClip(scope){
    for(const header of scope.querySelectorAll('.sticky.bg-surface')){
      const bottom=header.getBoundingClientRect().bottom
      for(let body=header.nextElementSibling;body;body=body.nextElementSibling){
        const overlap=bottom-body.getBoundingClientRect().top
        if(overlap>0){
          body.style.setProperty('--lg-cutoff',Math.ceil(overlap)+'px')
          body.setAttribute('data-lg-clipped','')
        }else if(body.hasAttribute('data-lg-clipped')){
          body.style.removeProperty('--lg-cutoff')
          body.removeAttribute('data-lg-clipped')
        }
      }
    }
  }
  function onSettingsScroll(event){
    const el=event.target
    if(el instanceof Element&&el.matches('[data-settings-panel] .overflow-y-auto')&&!wallpaper.hidden){
      updateSettingsClip(el)
    }
  }
  if(!standalone)document.addEventListener('scroll',onSettingsScroll,{capture:true,passive:true})
  const controls='button,[role="tab"],[role="menuitem"],[role="option"],.sidebar-item'
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const motion=()=>settings.motion&&!reduced.matches
  const clamp=(x,min,max)=>Math.max(min,Math.min(max,x))
  const alpha=(color,pct)=>color+Math.round(clamp(pct,0,100)*2.55).toString(16).padStart(2,'0')
  const preview=$('#preview')
  const previewPhoto=document.createElement('div')
  const overlay=document.createElement('i')
  preview.prepend(previewPhoto,overlay)
  const drop=$('#drop')
  show(standalone)
  const surfaces=new Map()
  const diffRoots=new Map()
  const ambient=document.createElement('canvas')
  const context=ambient.getContext('2d',{willReadFrequently:true})
  let backdrop
  let backdropKey=''
  let picture
  let lastImage
  let isDark=true
  let frame=0
  let backdropVersion=0
  function sampleBackdrop(){
    const s=settings
    const key=[innerWidth,innerHeight,isDark,s.scale,s.soft,s.x,s.y,s.a,s.b,s.from,s.to,s.angle,s.start,s.end,s.brightness,picture?.naturalWidth].join('/')
    if(key===backdropKey || !innerWidth || !innerHeight)return
    backdropKey=key
    const ratio=Math.min(1,1800/Math.max(innerWidth,innerHeight))
    const w=ambient.width=Math.ceil(innerWidth*ratio)
    const h=ambient.height=Math.ceil(innerHeight*ratio)
    const scale=s.scale/100+s.soft/300
    context.fillStyle='#283952'
    context.fillRect(0,0,w,h)
    context.save()
    context.filter='brightness('+s.brightness+'%) blur('+s.soft*ratio+'px)'
    if(picture?.naturalWidth){
      const fit=Math.max(w/picture.width,h/picture.height)*scale
      const dw=picture.width*fit,dh=picture.height*fit
      context.drawImage(picture,(w-dw)*s.x/100,(h-dh)*s.y/100,dw,dh)
    }else{
      context.translate(w*(1-scale)*s.x/100,h*(1-scale)*s.y/100)
      context.scale(scale,scale)
      const bg=context.createLinearGradient(0,0,w,h)
      bg.addColorStop(0,'#336690')
      bg.addColorStop(.53,'#3c5079')
      bg.addColorStop(1,'#6c6094')
      context.fillStyle=bg
      context.fillRect(0,0,w,h)
      for(const [x,y,rx,ry,color,stop] of [[.94,1,.59,.84,'#a47eae',.84],[.08,0,.72,1.04,'#61b4ba',.76]]){
        context.save()
        context.translate(x*w,y*h)
        context.scale(rx*w,ry*h)
        const spot=context.createRadialGradient(0,0,0,0,0,stop)
        spot.addColorStop(0,color)
        spot.addColorStop(1,color+'00')
        context.fillStyle=spot
        context.fillRect(-1,-1,2,2)
        context.restore()
      }
    }
    context.restore()
    const angle=s.angle*Math.PI/180
    const x=Math.sin(angle),y=-Math.cos(angle)
    const length=(Math.abs(x)*w+Math.abs(y)*h)/2
    const grad=context.createLinearGradient(w/2-x*length,h/2-y*length,w/2+x*length,h/2+y*length)
    grad.addColorStop(s.from/100,alpha(s.start,s.a))
    grad.addColorStop(s.to/100,alpha(s.end,s.b))
    context.fillStyle=grad
    context.fillRect(0,0,w,h)
    backdrop=context.getImageData(0,0,w,h).data
    backdropVersion++
  }
  function pixel(x,y){
    const col=clamp(Math.floor(x*ambient.width/innerWidth),0,ambient.width-1)
    const row=clamp(Math.floor(y*ambient.height/innerHeight),0,ambient.height-1)
    return (row*ambient.width+col)*4
  }
  function readLight(box){
    let r=0,g=0,b=0,energy=0
    for(let y=0;y<8;y++){
      for(let x=0;x<12;x++){
        const i=pixel(box.x+(x+.5)*box.width/12,box.y+(y+.5)*box.height/8)
        r+=backdrop[i]
        g+=backdrop[i+1]
        b+=backdrop[i+2]
        const light=(backdrop[i]*.213+backdrop[i+1]*.715+backdrop[i+2]*.072)/255
        energy+=light*light
      }
    }
    const mean=(r*.213+g*.715+b*.072)/96/255
    return {rgb:[r,g,b].map(v=>Math.round(v/96)).join(' '),
      contrast:Math.sqrt(Math.max(0,energy/96-mean*mean)),light:mean}
  }

  // 沿圆角法线采样壁纸，只绘制边缘，中心由原生 backdrop-filter 实时处理。
  function refract(element,entry,box,radius){
    const {bend,blur,shine}=settings
    const key=[box.x,box.y,box.width,box.height,radius,bend,blur,shine,backdropVersion].map(Math.round).join('/')
    if(entry.key===key)return
    entry.key=key
    if(!bend||box.width<10||box.height<10){
      element.style.setProperty('--lg-rim','none')
      return
    }
    const canvas=document.createElement('canvas')
    const ratio=Math.min(1.5,1200/Math.max(box.width,box.height))
    const w=canvas.width=Math.ceil(box.width*ratio)
    const h=canvas.height=Math.ceil(box.height*ratio)
    const ctx=canvas.getContext('2d')
    const image=ctx.createImageData(w,h)
    const data=image.data
    const r=Math.min(radius*ratio,w/2,h/2)
    const lip=Math.min(18*ratio,w*.28,h*.28)
    const reach=Math.ceil(Math.max(r,lip))
    const tint=isDark?[15,24,40]:[245,249,255]
    const mix=isDark ? .29 : .63
    for(let y=0;y<h;y++){
      const dy=Math.min(y+.5,h-y-.5)
      for(let x=0;x<w;x++){
        if(dy>reach&&x===reach&&w>reach*2)x=w-reach
        const dx=Math.min(x+.5,w-x-.5)
        const u=Math.max(0,r-dx),v=Math.max(0,r-dy)
        const distance=u||v?r-Math.cbrt(u*u*u+v*v*v):Math.min(dx,dy)
        if(distance>=lip||distance<-.8)continue
        const nx=u||v?u*u:Number(dx<dy)
        const ny=u||v?v*v:Number(dx>=dy)
        const norm=Math.hypot(nx,ny)||1
        const ax=(x<w/2?1:-1)*nx/norm
        const ay=(y<h/2?1:-1)*ny/norm
        const t=clamp(distance/lip,0,1)
        const curvature=(1-t)*(1-t)*(1+.6*t)
        const offset=Math.min(bend*.45,lip*.86/ratio)*curvature
        const sx=box.x+(x+.5)/ratio,sy=box.y+(y+.5)/ratio
        const i=pixel(sx+ax*offset,sy+ay*offset)
        const reflected=pixel(sx-ax*offset*1.8,sy-ay*offset*1.8)
        const focus=Math.exp(-Math.pow((t-.16)*10,2))
        const glint=(shine/100)*(.6+.4*Math.sin(5*x/w+3*y/h))*(.55+.45*ay)
        const highlight=glint*(105*focus+52*curvature)
        const dest=(y*w+x)*4
        for(let c=0;c<3;c++){
          const light=backdrop[i+c]*.89+backdrop[reflected+c]*.11
          data[dest+c]=light*(1-mix)+tint[c]*mix+highlight
        }
        data[dest+3]=Math.min(215,100+bend*5)*(1-t*t*(3-2*t))*(1-blur/100)
      }
    }
    ctx.putImageData(image,0,0)
    element.style.setProperty('--lg-rim','url("'+canvas.toDataURL()+'")')
  }
  function tune(element,entry){
    const box=element.getBoundingClientRect()
    const w=element.offsetWidth,h=element.offsetHeight
    if(!backdrop||!w||!h||!innerWidth||!innerHeight)return
    const {light,contrast,rgb}=readLight(box)
    const dense=element.matches(popup)
    const wide=element.matches(panes)
    const glare=isDark?light:1-light
    const depth=dense ? .43 : wide ? -.09 : 0
    const opacity=clamp(settings.opacity/100+depth+.29*Math.max(0,glare-.43)+contrast*.23,.04,.95)
    const blur=settings.blur*(wide ? .72 : 1)*(1+contrast*1.6+(dense ? .65 : 0))
    const radius=Math.min(settings.radius,Math.min(h,w)/2)
    const vars=element.style
    vars.setProperty('--lg-alpha',opacity.toFixed(3))
    vars.setProperty('--lg-ambient',rgb)
    vars.setProperty('--lg-blur',blur.toFixed(1)+'px')
    refract(element,entry,box,radius)
    element.setAttribute('data-lg-surface','')
  }
  const resize=new ResizeObserver(entries=>{
    for(const {target} of entries){
      const entry=surfaces.get(target)
      if(entry)tune(target,entry)
      if(target.matches('[data-settings-panel]'))updateSettingsClip(target)
    }
  })
  function removeSurface(el){
    resize.unobserve(el)
    el.removeAttribute('data-lg-surface')
    for(const name of ['alpha','ambient','blur','rim','x','y','lift','glint','dx','dy'])el.style.removeProperty('--lg-'+name)
    surfaces.delete(el)
  }
  function clearSurfaces(){
    for(const el of surfaces.keys())removeSurface(el)
    for(const body of document.querySelectorAll('[data-lg-clipped]')){
      body.style.removeProperty('--lg-cutoff')
      body.removeAttribute('data-lg-clipped')
    }
    for(const sheet of diffRoots.values())sheet.remove()
    diffRoots.clear()
  }
  function scan(refresh=false){
    if(standalone||!settings.enabled)return
    for(const panel of document.querySelectorAll('[data-settings-panel]'))updateSettingsClip(panel)
    for(const el of surfaces.keys()){
      if(!el.isConnected||!el.matches(lenses))removeSurface(el)
    }
    for(const el of document.querySelectorAll(lenses)){
      if(surfaces.has(el)&&!refresh)continue
      if(!surfaces.has(el)){
        surfaces.set(el,{})
        resize.observe(el)
      }
      tune(el,surfaces.get(el))
    }
    for(const [el,sheet] of diffRoots)if(!el.isConnected||!sheet.isConnected)diffRoots.delete(el)
    for(const el of document.querySelectorAll('diffs-container')){
      if(!el.shadowRoot||diffRoots.has(el))continue
      const sheet=document.createElement('style')
      sheet.textContent=':host,pre[data-file],pre[data-diff]{--codex-diffs-surface:transparent!important;--diffs-bg:transparent!important;--diffs-bg-buffer:transparent!important;background-color:transparent!important}'
      el.shadowRoot.append(sheet)
      diffRoots.set(el,sheet)
    }
  }
  function queueScan(){
    if(frame||!settings.enabled||standalone)return
    frame=setTimeout(()=>{frame=0;scan()},16)
  }
  const watch=new MutationObserver(changes=>{
    for(const change of changes){
      if(change.target===style)continue
      if(change.removedNodes.length&&[...surfaces.keys(),...diffRoots.keys()].some(el=>!el.isConnected))return queueScan()
      for(const node of change.addedNodes){
        if(node.nodeType===1&&(node.matches(lenses+',diffs-container')||node.querySelector(lenses+',diffs-container')))return queueScan()
      }
    }
  })
  // 弹簧只在目标值发生变化时运行，低帧率时拆分时间步。
  const running=new Set()
  let tick=0
  let previousTime=0
  function advance(time){
    const elapsed=clamp((time-previousTime)/1000,.001,.04)
    previousTime=time
    const steps=Math.ceil(elapsed*120)
    const dt=elapsed/steps
    for(const spring of running){
      for(let i=0;i<steps;i++){
        spring.velocity+=((spring.target-spring.value)*spring.stiffness-spring.velocity*spring.damping)*dt
        spring.value+=spring.velocity*dt
      }
      if(!motion()||Math.abs(spring.target-spring.value)<.001&&Math.abs(spring.velocity)<.015){
        running.delete(spring)
        spring.value=spring.target
        spring.velocity=0
      }
      spring.draw(spring.value,spring.velocity)
    }
    tick=running.size?requestAnimationFrame(advance):0
  }
  function spring(draw,stiffness=330,damping=28){
    const state={value:0,target:0,velocity:0,draw,stiffness,damping}
    return (value,instant=false)=>{
      state.target=value
      if(instant||!motion()){
        running.delete(state)
        state.value=value
        state.velocity=0
        draw(value,0)
        return
      }
      running.add(state)
      if(!tick){
        previousTime=performance.now()
        tick=requestAnimationFrame(advance)
      }
    }
  }
  const lensFront=spring((value,v)=>{
    const stretch=1+Math.min(.16,Math.abs(v)*.012)
    $('#lens').style.transform='translateX('+(value*100)+'%) scaleX('+stretch+')'
    $('#fluid i').style.transform=$('#lens').style.transform
  },370,29)
  const lensTail=spring(value=>{
    $('#fluid i+i').style.transform='translateX('+(value*100/0.66)+'%)'
  },195,24)
  function moveLens(index){
    lensFront(index)
    lensTail(index)
  }
  const openSpring=spring(value=>{
    panel.style.scale=String(.83+.17*value)
    panel.style.opacity=String(clamp(value*1.55,0,1))
    panel.style.borderRadius=(30+28*(1-value))+'px'
  })
  function expandPanel(box){
    const left=box.x<innerWidth/2
    panel.style.right=left?'auto':'18px'
    panel.style.left=left?'18px':'auto'
    panel.style.transformOrigin=(left?'left ':'right ')+clamp(box.y-panel.getBoundingClientRect().top,0,panel.offsetHeight)+'px'
    openSpring(0,true)
    openSpring(1)
  }
  let drag
  let dragged=false
  let offsetX=0,offsetY=0
  const dragX=spring((x,v)=>{
    offsetX=x
    drop.style.translate=x+'px '+offsetY+'px'
    drop.style.setProperty('--stretch-x',String(1+clamp(Math.abs(v)*.00008,0,.18)))
  },390,30)
  const dragY=spring((y,v)=>{
    offsetY=y
    drop.style.translate=offsetX+'px '+y+'px'
    drop.style.setProperty('--stretch-y',String(1+clamp(Math.abs(v)*.00008,0,.18)))
  },390,30)
  const squash=spring(amount=>{
    drop.style.setProperty('--size',String(1-.1*amount))
    drop.style.scale='calc(var(--size) * var(--stretch-x,1)) calc(var(--size) * var(--stretch-y,1))'
  },445,25)
  drop.addEventListener('pointerdown',event=>{
    if(event.button!==0)return
    dragged=false
    drag={x:event.clientX-offsetX,y:event.clientY-offsetY,baseX:event.clientX,baseY:event.clientY}
    drop.setPointerCapture(event.pointerId)
    squash(1)
  })
  drop.addEventListener('pointermove',event=>{
    if(!drag)return
    if(Math.hypot(event.clientX-drag.baseX,event.clientY-drag.baseY)>4)dragged=true
    if(!dragged)return
    dragX(clamp(event.clientX-drag.x,66-innerWidth,4))
    dragY(clamp(event.clientY-drag.y,44-innerHeight/2,innerHeight/2-52))
  })
  function stopDrag(event){
    if(!drag)return
    if(dragged){
      dragX(event.clientX<innerWidth/2?66-innerWidth:0)
      dragY(clamp(event.clientY-drag.y,44-innerHeight/2,innerHeight/2-52))
    }
    drag=null
    squash(0)
  }
  drop.addEventListener('pointerup',stopDrag)
  drop.addEventListener('pointercancel',stopDrag)
  let hovered,pressed,lit,origin
  const lightX=spring(value=>lit?.style.setProperty('--lg-x',value+'%'),480,35)
  const lightY=spring(value=>lit?.style.setProperty('--lg-y',value+'%'),480,35)
  const pressure=spring(value=>{
    if(pressed){
      pressed.style.setProperty('--lg-force',String(value))
      if(value===0){
        pressed.removeAttribute('data-lg-press')
        pressed=null
      }
    }
    if(!surfaces.has(lit))return
    lit.style.setProperty('--lg-lift',String(value))
  },460,27)
  function unlight(){
    if(!lit)return
    for(const key of ['x','y','lift','glint'])lit.style.removeProperty('--lg-'+key)
    lit=null
  }
  function pointer(event){
    if(!motion()||!settings.enabled)return
    const target=event.composedPath()[0]
    if(!target?.closest)return
    const control=target.closest(controls)
    if(hovered!==control){
      hovered?.removeAttribute('data-lg-hover')
      hovered=control
    }
    if(control){
      const box=control.getBoundingClientRect()
      control.setAttribute('data-lg-hover','')
      control.style.setProperty('--lg-hx',event.clientX-box.x+'px')
      control.style.setProperty('--lg-hy',event.clientY-box.y+'px')
    }
    if(target.closest('article')){
      const box=panel.getBoundingClientRect()
      panel.style.setProperty('--light-x',(event.clientX-box.x)+'px')
    }
    if(pressed&&origin){
      pressed.style.setProperty('--lg-dx',clamp((event.clientX-origin.x)*.09,-4,4)+'px')
      pressed.style.setProperty('--lg-dy',clamp((event.clientY-origin.y)*.09,-3,3)+'px')
    }
    const surface=target.closest('[data-lg-surface]')
    const entering=lit!==surface
    if(entering){
      unlight()
      lit=surface
    }
    if(!lit)return
    const box=lit.getBoundingClientRect()
    lightX(clamp((event.clientX-box.x)/box.width*100,0,100),entering)
    lightY(clamp((event.clientY-box.y)/box.height*100,0,100),entering)
    lit.style.setProperty('--lg-glint','1')
  }
  function down(event){
    if(!motion()||event.button!==0||!settings.enabled)return
    pointer(event)
    if(pressed)pressed.removeAttribute('data-lg-press')
    pressed=hovered===drop?null:hovered
    origin={x:event.clientX,y:event.clientY}
    pressed?.setAttribute('data-lg-press','')
    pressed?.style.setProperty('--lg-dx','0px')
    pressed?.style.setProperty('--lg-dy','0px')
    pressure(1)
  }
  function up(){
    origin=null
    pressure(0)
  }
  function leave(){
    hovered?.removeAttribute('data-lg-hover')
    hovered=null
    unlight()
    up()
  }
  document.addEventListener('pointermove',pointer,{passive:true,capture:true})
  document.addEventListener('pointerdown',down,true)
  document.addEventListener('pointerup',up,true)
  document.addEventListener('pointercancel',leave,true)
  document.addEventListener('scrollend',()=>{
    if(!settings.enabled)return
    for(const [el,entry] of surfaces){
      if(!el.matches(panes))tune(el,entry)
    }
  },true)
  window.addEventListener('blur',leave)
  window.addEventListener('resize',()=>{
    dragX(clamp(offsetX,66-innerWidth,0),true)
    dragY(clamp(offsetY,44-innerHeight/2,innerHeight/2-52),true)
    sampleBackdrop()
    scan(true)
  })
  function paint(){
    const s=settings
    const nativeDark=document.documentElement.dataset.theme!=='light'
    isDark=s.mode==='auto'?nativeDark:s.mode==='dark'
    const tint=isDark?'15 24 40':'245 249 255'
    const color=isDark?'#f5f9ff':'#142136'
    const gradient='linear-gradient('+s.angle+'deg,'+alpha(s.start,s.a)+' '+s.from+'%,'+alpha(s.end,s.b)+' '+s.to+'%)'
    const aurora='radial-gradient(ellipse 72% 104% at 8% 0%,#61b4ba,transparent 76%),radial-gradient(ellipse 59% 84% at 94% 100%,#a47eae,transparent 84%),linear-gradient(132deg,#336690,#3c5079 53%,#6c6094)'
    if(lastImage!==s.image){
      lastImage=s.image
      backdropKey=""
      const src=s.image?'url("'+s.image+'")':aurora
      photo.style.backgroundImage=previewPhoto.style.backgroundImage=src
      picture=null
      if(s.image){
        picture=new Image()
        picture.onload=()=>{sampleBackdrop();scan(true)}
        picture.src=s.image
      }
    }
    for(const layer of [photo,previewPhoto]){
      Object.assign(layer.style,{position:'absolute',inset:0,backgroundSize:'cover',backgroundPosition:s.x+'% '+s.y+'%',transformOrigin:s.x+'% '+s.y+'%',transform:'scale('+(s.scale/100+s.soft/300)+')',filter:'brightness('+s.brightness+'%) blur('+s.soft+'px)',zIndex:-2})
    }
    const tintColor='rgb('+tint+' / '+(isDark ? .29 : .63)+')'
    const veil='linear-gradient('+tintColor+','+tintColor+'),'+gradient
    overlay.style.cssText='position:absolute;inset:0;z-index:-1;background:'+veil
    $('#sample').style.cssText='color:'+color+';background:rgb('+tint+' / '+s.opacity/100+');border-radius:'+s.radius+'px;box-shadow:inset 0 1px 1px rgb(255 255 255 / '+s.shine/100+'),0 6px 16px #08132a1c;backdrop-filter:blur('+s.blur+'px)'
    wallpaper.hidden=!s.enabled&&!standalone
    const base='body{isolation:isolate!important;background:transparent!important}#liquid-wallpaper{position:fixed;inset:0;z-index:-1;overflow:hidden;pointer-events:none;background:#283952}#liquid-wallpaper:after{content:"";position:absolute;inset:0;background:'+veil+'}'
    if(standalone){style.textContent=base;return}
    if(!s.motion||!s.enabled)leave()
    if(!s.enabled){
      style.textContent=''
      watch.disconnect()
      clearSurfaces()
      return
    }
    const radius=s.radius+'px'
    const light=s.shine/100
    const sheet='rgb('+tint+' / '+clamp(s.opacity*.0065,.07,.62)+')'
    style.textContent=base+surfaceStyles+dotStyles+`
      :root{
        --lg-tint:${tint};--lg-radius:${radius};--lg-edge:${light};--lg-sheet:${sheet};
        --lg-ambient:110 157 201;--lg-alpha:${s.opacity/100};--lg-blur:${s.blur}px;
        --lg-shadow:rgb(4 14 35 / ${isDark ? .16 : .085});
      }
      #root{--color-text-secondary:${alpha(color,83)};--color-text-tertiary:${alpha(color,69)};--color-token-text-secondary:${alpha(color,83)}}
      #root,#root .shell-debug-panel-margins,#root [class^="backing-"],#root [class^="backing-"]:before,
      #root .app-shell-left-panel:before,#root .sidebar-navigation,#root .bg-surface:not(webview),
      #root .bg-token-main-surface-primary,#root .bg-token-bg-primary,#root .bg-surface-canvas,
      #root [class~="electron:bg-surface"],#root [class~="windows:bg-surface"],
      #root [class*="dockInset-"],#root [class*="dockInset-"]:before,
      #root [class*="capsule-"][class*="group-"]:before,
      #root [class*="bg-[image:var(--app-shell-content-fade)"],
      #root [class*="footer-"][class*="shiftWithTranscript-"]:before,
      #root [class*="footer-"][class*="shiftWithTranscript-"]:after,
      #root [class*="footer-"]:has(.thread-composer-column):before,
      #root [class*="footer-"]:has(.thread-composer-column):after{
        background:transparent!important;box-shadow:none!important
      }
      #root :is(.bg-surface-secondary,.bg-surface-tertiary,.bg-surface-card,.bg-token-bg-secondary,.bg-token-bg-tertiary,
        [class*="bubble-"],.bg-user-message,.bg-surface-elevated-secondary,.bg-surface-elevated,.bg-token-text-code-block-background,
        .settings-dialog-sidebar,.settings-dialog-panel-header,.settings-dialog-content),
      #root [data-settings-panel] :is(button.bg-surface,select,input:not([type=checkbox],[type=radio],[type=range])),
      #root [class*="summary-panel"] header:not([data-lg-surface]){
        background-color:var(--lg-sheet)!important
      }
      #root :is(pre:not(pre pre),diffs-container){
        background-color:rgb(var(--lg-tint) / ${Math.min(.75,s.opacity/100+.17)})!important;
        --diffs-bg:transparent!important;--diffs-bg-buffer:transparent!important
      }
      #root [class*="bg-[var(--app-shell-panel-background"]:not([data-lg-surface]),
      #root [class*="ComposerSurface-"]:not([data-lg-surface]),
      #root .bg-background-composer-action-bar:not([data-lg-surface]){
        background:var(--lg-sheet)!important
      }
      #root [class*="--codex-diffs-surface"]{--codex-diffs-surface:transparent!important}
      #root [class*="--codex-diffs-surface:var("]{background-color:var(--lg-sheet)!important;backdrop-filter:blur(9px)}
      #root pre:not(pre pre){border-radius:min(16px,var(--lg-radius))!important;box-shadow:inset 0 1px #ffffff1f,0 4px 12px #0915250a}
      #root :is(pre pre,pre code,.monaco-editor .margin,.monaco-editor-background,.monaco-editor){background-color:transparent!important}
      #root .monaco-editor{background-color:var(--lg-sheet)!important}
      #root [role="tab"][aria-selected="true"]{background-color:rgb(var(--lg-tint) / .22)!important;box-shadow:inset 0 1px #ffffff32,0 2px 5px #0711280e}
      .settings-dialog-backdrop{background-color:#0a142030!important;backdrop-filter:blur(4px)!important}
      :is(.bg-token-dropdown-background,[data-radix-popper-content-wrapper]>div,.bg-surface-elevated:not(#root *)):not([data-lg-surface]){
        background-color:rgb(var(--lg-tint) / .76)!important;backdrop-filter:blur(14px) saturate(125%)!important
      }
      body [data-lg-surface],#root [data-lg-surface][data-lg-surface]{
        --lg-glint:0;--lg-lift:0;--lg-x:24%;--lg-y:0%;
        --lg-spark:rgb(255 255 255 / calc(var(--lg-edge) * var(--lg-glint) * (.8 + .2 * var(--lg-lift))));
        background-color:rgb(var(--lg-tint) / var(--lg-alpha))!important;
        background-image:
          radial-gradient(ellipse 22% 1.6px at var(--lg-x) 0%,var(--lg-spark),transparent),
          radial-gradient(ellipse 15% 1px at var(--lg-x) 100%,var(--lg-spark),transparent),
          radial-gradient(ellipse 1.1px 25% at 0% var(--lg-y),var(--lg-spark),transparent),
          radial-gradient(ellipse 1.1px 25% at 100% var(--lg-y),var(--lg-spark),transparent),
          radial-gradient(ellipse 150px 105px at var(--lg-x) var(--lg-y),rgb(255 255 255 / calc(var(--lg-edge) * var(--lg-glint) * (.14 + .17 * var(--lg-lift)))),transparent),
          radial-gradient(ellipse 58% 24px at var(--lg-x) 0%,rgb(255 255 255 / calc(var(--lg-edge) * .23)),transparent),
          radial-gradient(ellipse 60% 28px at 75% 104%,rgb(var(--lg-ambient) / .17),transparent),
          var(--lg-rim,none),
          linear-gradient(126deg,rgb(255 255 255 / calc(var(--lg-edge) * .105)),transparent 38%,rgb(var(--lg-ambient) / .055))!important;
        background-size:auto,auto,auto,auto,auto,auto,auto,calc(100% + var(--lg-lift) * 3px) calc(100% + var(--lg-lift) * 2px),auto!important;
        background-position:center!important;background-repeat:no-repeat!important;
        backdrop-filter:blur(var(--lg-blur)) saturate(127%)!important;
        box-shadow:
          inset .5px .8px 1px rgb(255 255 255 / calc(var(--lg-edge) * (1 + var(--lg-lift) * .38))),
          inset -.5px -.6px 1px rgb(255 255 255 / calc(var(--lg-edge) * .45)),
          inset 0 -4px 8px rgb(var(--lg-ambient) / .08),
          inset 0 2px 5px #ffffff08,0 2px 5px #06173509,
          0 calc(10px - var(--lg-lift) * 5px) 26px var(--lg-shadow),0 7px 22px rgb(var(--lg-ambient) / .09)!important;
        border-radius:var(--lg-radius)!important;corner-shape:superellipse(1.5);
        border-color:rgb(255 255 255 / calc(var(--lg-edge) * .18))!important
      }
      #root .app-shell-left-panel[data-lg-surface]{border-radius:0 var(--lg-radius) var(--lg-radius) 0!important}
      #root .bg-background-composer-action-bar[data-lg-surface]{border-radius:min(18px,var(--lg-radius)) min(18px,var(--lg-radius)) 0 0!important}
      #root [class*="ComposerLayoutFooter-"] .rounded-full[class~="bg-(--composer-layout-surface-background)"]:not(.contents){
        background:linear-gradient(155deg,rgb(255 255 255 / calc(var(--lg-edge) * .24)),transparent 62%),var(--lg-sheet)!important;
        backdrop-filter:blur(min(6px,var(--lg-blur))) saturate(118%);
        box-shadow:inset 0 1px 1px rgb(255 255 255 / calc(var(--lg-edge) * .7)),inset 0 -1px 1px rgb(var(--lg-ambient) / .12),0 2px 5px #0814280a
      }
      #root [class*="controlSurface-"][data-lg-surface]{border-radius:999px!important}
      #root [data-settings-panel][data-lg-surface]{border-radius:var(--lg-radius) 0 0 var(--lg-radius)!important}
      #root :is(${composer})[data-lg-surface]{scale:calc(1 - var(--lg-lift) * .002) calc(1 - var(--lg-lift) * .012)}
      ${nativeDark!==isDark?'#root,body [data-lg-surface]{--color-text-primary:'+color+';--color-token-text-primary:'+color+';color:'+color+'!important}#root :is(.text-primary,.text-token-text-primary,.text-secondary,.text-token-text-secondary,main,textarea,input,[contenteditable=true],.sidebar-navigation){color:'+color+'!important}':''}
      ${motion()?`
      [data-lg-hover]:hover{background-image:radial-gradient(78px circle at var(--lg-hx) var(--lg-hy),rgb(255 255 255 / calc(var(--lg-edge) * .28)),transparent)!important}
      [data-lg-press]{
        scale:calc(1 - var(--lg-force,0) * .035) calc(1 - var(--lg-force,0) * .063);
        translate:calc(var(--lg-dx,0px) * var(--lg-force,0)) calc(var(--lg-dy,0px) * var(--lg-force,0));
        box-shadow:inset 0 1px 1px rgb(255 255 255 / calc(var(--lg-force,0) * .24))
      }`:''}
    `
    sampleBackdrop()
    scan(true)
    watch.observe(document.body,{childList:true,subtree:true})
  }
  window.__liquidUpdate=receive
  if(standalone){
    receive({},true)
    sync()
    setInterval(sync,900)
  }else{
    new MutationObserver(paint).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']})
    window.__codexGlassMessage('{"ready":true}')
  }
}
