// Runnables is a scroll-driven demo. The credentials here are display labels only.
const runSetup=get('runs').querySelector('.wf352')
const configFields=[
  {label:'Environment',name:'Staging',detail:'checkout.example',other:'Local preview',icon:'M3 5h18v12H3z M8 21h8 M12 17v4'},
  {label:'Secret',name:'QA login',detail:'••••••••',other:'No credentials',icon:'M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3 M12 14v3'}
]
runSetup.innerHTML=configFields.map((f,i)=>`
  <div class="setting">
    <span>${f.label}</span>
    <div class="selector">
      <svg viewBox="0 0 24 24"><path d="${f.icon}"/></svg>
      <section><b>${f.name}</b><small>${f.detail}</small></section>
      <svg viewBox="0 0 24 24"><path d="m7 10 5 5 5-5"/></svg>
    </div>
    <section class="choices" hidden>
      <span>${f.other}</span><b>${f.name}<span>✓</span></b>
    </section>
  </div>`).join('')
const settings=[...runSetup.children]
function configTravel(page){
  const room=get('workspace').clientHeight-60
  return Math.max(0,runSetup.offsetTop+runSetup.offsetHeight+134-room)
}
function renderSetup(action,p){
  const index=['environment','secret'].indexOf(action)
  settings.forEach((field,i)=>{
    const floating=field.lastElementChild
    const active=index===i
    const selected=index<0||index>i||active&&p>.82
    field.querySelector('b').textContent=selected?configFields[i].name:'Select '+configFields[i].label.toLowerCase()
    field.querySelector('small').hidden=!selected
    field.classList.toggle('choosing',active)
    floating.hidden=!active||p<.42||p>.91
    if(!floating.hidden){
      const amount=ramp(p,.42,.56)*(1-ramp(p,.82,.91))
      floating.style.transform=reduced.matches?'none':'perspective(550px) rotateX('+(-50*(1-amount))+'deg)'
      floating.style.opacity=amount
    }
    if(!active)return
    const box=bounds(field.querySelector('.selector'))
    const target=floating.hidden?box:bounds(floating.lastElementChild)
    const f=ramp(p,.44,.77)
    const start=ramp(p,.05,.38)
    const x=mix(w*.53,box.left+box.width*.64,start)
    const y=mix(h*.5,mix(box.top+box.height/2,target.top+target.height/2,f),start)
    pointer.style.opacity=ramp(p,0,.12)*(1-ramp(p,.86,.92))
    pointer.style.transform='translate('+x+'px,'+y+'px) scale('+(p>.8&&p<.88 ? .72 : 1)+')'
  })
}

get('assist').insertAdjacentHTML('beforeend',`
  <section id="handoff" hidden>
    <div class="vanish">
      ${Array.from({length:9},()=>'<div class="orbit"></div>').join('')}
      <div class="receiver"><span>CI</span></div>
      ${specs.map((name,i)=>`<div class="packet"><div><b>TS</b> 0${i+1} / 05</div>
        <span>${name}.spec.ts</span><section></section><section></section><section></section></div>`).join('')}
    </div>
    <div class="transferStatus"><small>QA ASSIST　 →　 CI</small><h2>Sending test suite</h2><span></span></div>
  </section>`)
const handoff=get('handoff')
const packets=[...handoff.querySelectorAll('.packet')]
const rings=[...handoff.querySelectorAll('.orbit')]
function flyScripts(p){
  handoff.hidden=false
  const enter=ramp(p,0,.12),exit=ramp(p,.9,1)
  handoff.style.opacity=reduced.matches?1:enter-exit
  let sent=0
  packets.forEach((packet,i)=>{
    const u=Math.min(1,Math.max(0,(p-.015-i*.121)/.445))
    if(u>=.92)sent++
    const side=i%2?-1:1
    const depth=1-u
    const x=side*depth*Math.min(w*.38,420)
    const y=depth*(i%3-1)*Math.min(h*.2,160)
    packet.style.opacity=reduced.matches?0:ramp(u,0,.16)*(1-ramp(u,.72,.96))
    packet.style.transform='translate3d('+x+'px,'+y+'px,'+(260-u*970)+'px) rotateY('+(-side*depth*48)+'deg) rotateZ('+(-side*depth*14)+'deg) scale('+(1-.87*u*u)+')'
  })
  rings.forEach((ring,i)=>{
    const f=((i/9+(reduced.matches?0:p*.54))%1)
    ring.style.transform='translateZ('+(380-1320*f)+'px) rotateZ('+(f*64)+'deg) scale('+(1.33-f)+')'
    ring.style.opacity=Math.sin(Math.PI*f)*.48
  })
  handoff.querySelector('.transferStatus span').textContent=sent+' of 5 specs received'
  handoff.querySelector('h2').textContent=sent===5?'Pipeline queued':'Sending test suite'
}

const layers=['workspace','menus','rail','inspector','ticketSide','sheet','workWindow','studio'].map(get)
function resetDepth(){
  handoff.hidden=true
  for(const node of layers)node.style.removeProperty('rotate')
  get('workspace').style.removeProperty('box-shadow')
  get('workspace').style.removeProperty('opacity')
  get('inspector').style.removeProperty('opacity')
  for(const node of layers)node.style.removeProperty('translate')
  get('assist').style.removeProperty('perspective')
  get('workspace').style.removeProperty('transform')
  for(const node of [get('sheet'),workWindow,get('studio')]){
    node.style.removeProperty('transform')
    node.style.removeProperty('--glint')
    node.style.removeProperty('--edge')
  }
  get('veil').style.removeProperty('perspective')
  overlay.style.removeProperty('perspective')
  settings.forEach(field=>field.lastElementChild.hidden=true)
}

// The shell, tool rail and content occupy different planes during navigation.
function presentDepth(t,{kind,p,action,view,next,arrival=1,departure=0}){
  const strength=w<680?.58:1
  const depth=Math.max(850,w*1.1)
  assist.style.perspective=depth+'px'
  const launch=1-ramp(t,1.02,1.76)
  const swap=[2.45,3.55,4.92].reduce((v,at)=>Math.max(v,t<at?0:1-ramp(t,at,at+.55)),0)
  const incoming=kind==='read'||['ticket','select','issue','environment'].includes(action)||
    (kind==='tab'&&next==='flow')
  // Tilt the old page away before the next panel rotates into the same depth.
  const leaving=kind==='navigate'||action==='menu'
  const out=Math.max(...[2.45,3.55,4.92].map(at=>t<at?ramp(t,at-.32,at):0),leaving?ramp(p,.67,1):0)
  const turn=Math.max(out,swap,incoming?1-ramp(p,0,.39):0)
  if(launch||turn){
    const d=Math.max(launch,turn)*strength
    const main=get('workspace')
    const direction=out?-1:1
    main.style.transform='translate3d('+(direction*d*4)+'%,0,'+(-d*depth*.39)+'px) rotateY('+(-direction*d*36)+'deg) rotateX('+(launch*12)+'deg)'
    main.style.opacity=1-.78*ramp(turn,.65,1)
    main.style.boxShadow='0 1px 0 #fff5, 0 '+d*9+'px 0 #304768, 0 '+d*10+'px 0 #92c4ee80, 0 '+d*18+'px 0 #182944, 0 '+d*48+'px 82px #01061da6'
    get('inspector').style.opacity=1-d*.65
    if(launch){
      get('rail').style.translate='0 0 '+(-launch*depth*.05)+'px'
      get('menus').style.rotate='y '+(launch*34)+'deg'
      get('inspector').style.rotate='y '+(-launch*46)+'deg'
      get('inspector').style.translate='0 0 '+(-launch*depth*.48)+'px'
    }
  }
  if(['generate','verify','draft'].includes(action)){
    const fold=1-ramp(p,0,.42)
    side.style.rotate='y '+(-fold*strength*64)+'deg'
    side.style.translate='0 0 '+(-fold*depth*.26)+'px'
  }
  const screen=kind==='modal'?get('veil'):!overlay.hidden?overlay:!get('automation').hidden?get('automation'):null
  if(screen){
    const face=screen===overlay?workWindow:kind==='modal'?get('sheet'):get('studio')
    const open=1-ramp(arrival,0,1),close=ramp(departure,0,1)
    const fold=open+close
    const tilt=(open-close)*strength
    const editor=face===get('studio')
    const large=face===workWindow||h<660
    const yaw=editor?-54:face===workWindow?27:-22
    const pitch=editor?10:face===workWindow?32:42
    screen.style.opacity=ramp(arrival,0,.32)*(1-ramp(departure,.68,1))
    face.style.transform='perspective('+depth+'px) translate3d('+(tilt*yaw*.4)+'%,'+(tilt*(large?1:8))+'%,'+(-fold*depth*(large ? .85 : .58))+'px) rotateY('+(yaw*tilt)+'deg) rotateX('+(pitch*tilt)+'deg) rotateZ('+(-tilt*4)+'deg)'
    face.style.setProperty('--glint',Math.sin(fold*Math.PI)*.52)
    face.style.setProperty('--edge',(fold*11)+'px')
    if(fold>0)pointer.style.opacity=0
  }
}

