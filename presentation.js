const camera=get('camera')
const generateScripts=actionText(get('runs'),'Generate scripts').parentElement
generateScripts.id='generateScripts'
const specs=['guest-checkout','delivery-address','payment-retry','stock-change','order-reference']
const browsers=['Chromium','Firefox','WebKit']
const snippet=[
  "test('retry preserves the order', async () => {",
  "  await checkout.payAsGuest()",
  "  const id = await orders.latestId()",
  "  await checkout.retryPayment()",
  "  expect(await orders.latestId()).toBe(id)",
  "})"
]
get('workspace').insertAdjacentHTML('beforeend',`
  <div id="shimmer" hidden aria-hidden="true">
    <div></div><div></div><section></section>
    <div></div><div></div><div></div><div></div>
  </div>`)
get('assist').insertAdjacentHTML('beforeend',`
  <section id="automation" hidden aria-label="Automated test pipeline demonstration">
    <div id="studio">
      <div class="buildMeta"><img src="assets/assist-mark.svg" alt=""> QA Assist <span> / </span> Runnables <small>Demo</small></div>
      <div id="generator">
        <h2 id="buildTitle">Generating scripts</h2>
        <div class="buildCaption">Guest checkout · Playwright / TypeScript</div>
        <div class="buildColumns">
          <div id="specFiles">${specs.map(name=>'<div><span>○</span>'+name+'.spec.ts</div>').join('')}</div>
          <div class="editor"><div>TS　 order-reference.spec.ts</div><pre id="snippet"></pre></div>
        </div>
        <div class="buildFoot"><span id="built"></span><b id="sendCI">Send to CI　 →</b></div>
      </div>
      <div id="pipeline">
        <h2>Guest checkout <span>#482</span></h2>
        <div class="buildCaption">Staging · 5 specs across 3 browsers</div>
        <div id="stages">${['Checkout','Build','E2E tests','Report'].map(x=>'<div><span>○</span>'+x+'</div>').join('')}</div>
        <div id="jobs">${browsers.map(name=>'<div><b>'+name+'</b><div><div></div></div><span>Queued</span></div>').join('')}</div>
        <div id="runSummary"></div>
      </div>
    </div>
  </section>`)

function ramp(value,a,b){
  const x=Math.max(0,Math.min(1,(value-a)/(b-a)))
  return x*x*(3-2*x)
}

function automate(action,p){
  const build=action==='build', running=action==='pipeline'
  const source=build||action==='send'
  const dialog=get('automation')
  dialog.hidden=action==='scripts'
  get('generator').hidden=!source
  get('pipeline').hidden=source
  const enter=1
  dialog.style.opacity=enter
  get('studio').style.scale=.94+.06*enter
  if(source){
    const progress=build?ramp(p,.12,.87):1
    const count=Math.floor(5*progress)
    get('buildTitle').textContent=count===5?'Scripts ready':'Generating scripts'
    get('built').textContent=count+' of 5 scripts generated'
    get('sendCI').style.opacity=count===5?1:.4
    Array.from(get('specFiles').children).forEach((row,i)=>{
      row.firstChild.textContent=i<count?'✓':i===count?'◌':'○'
      row.classList.toggle('built',i<count)
    })
    const code=snippet.join('\n')
    get('snippet').textContent=code.slice(0,Math.round(progress*code.length))
    get('snippet').classList.toggle('loading',progress<.03)
  }else if(!dialog.hidden){
    const time=running?p:1
    const done=time>=.92
    const stage=time<.1?0:time<.23?1:time<.84?2:time<.92?3:4
    Array.from(get('stages').children).forEach((node,i)=>{
      const failed=i===2&&stage>2
      node.className=failed?'failed':i<stage?'built':i===stage?'live':''
      node.firstChild.textContent=failed?'×':i<stage?'✓':i===stage?'◉':'○'
    })
    Array.from(get('jobs').children).forEach((node,i)=>{
      const fraction=ramp(time,.23+i*.035,.68+i*.08)
      node.children[1].firstChild.style.width=fraction*100+'%'
      node.classList.toggle('failed',fraction===1)
      node.lastChild.textContent=fraction===1?'4 passed · 1 failed':fraction?Math.round(fraction*100)+'%':'Queued'
    })
    get('runSummary').innerHTML=done?
      '<b>12 passed　 ·　 3 failed</b><div>Order reference changed on retry in all three browsers. The standard checkout passed.</div><small>order-reference.spec.ts　 /　 ISS-14</small>':
      ['Preparing the CI runner…','Building the test suite…','Running browser checks…','Collecting traces and screenshots…'][stage]
  }
  if(action==='scripts'||action==='send'){
    const node=action==='scripts'?generateScripts:get('sendCI')
    const box=bounds(node)
    const f=ramp(p,.24,.86)
    pointer.style.opacity=ramp(p,0,.18)
    pointer.style.transform='translate('+mix(w*.55,box.left+box.width*.55,f)+'px,'+mix(h*.52,box.top+box.height*.55,f)+'px) scale('+(p>.88&&p<.98 ? .74 : 1)+')'
  }
}

// Reset the camera before measuring targets so cursor motion and zoom share coordinates.
function updateAssist(distance){
  distance=showBrief(distance)
  resetDepth()
  camera.style.transform='none'
  workWindow.style.scale='1'
  get('sheet').style.scale='1'
  const loader=get('shimmer')
  loader.hidden=true
  get('automation').hidden=true
  drawAssist(distance)
  if(distance<=0)return
  const t=distance/unit
  const scene=reviewScene(distance-5.7*unit-boardTravel)
  const {kind,action,p,view,next}=scene
  if(view==='runs')renderSetup(action,p)
  if(action==='handoff')flyScripts(p)
  if(['scripts','build','send','pipeline','report'].includes(action))automate(action,p)
  if(view==='runs'){
    const running=action==='running'
    const passed=!['run','environment','secret'].includes(action)&&!running
    const runs=get('runs')
    runs.querySelector('.wf345').textContent=running?'1 live':passed?'1 passed':'1 paused'
    runs.querySelector('.wf344 .wf9').textContent=passed||running?'2 new':'3 new'
    runs.querySelector('.wf348').textContent=running?'1 running now':passed?'Guest checkout passed':'Ready to run'
  }
  if(reduced.matches)return
  const light=18+16*Math.sin(distance/unit*.8)
  assist.style.setProperty('--beam',light+'%')

  const pulse=(v,a,b)=>ramp(v,a,a+(b-a)*.32)*(1-ramp(v,b-(b-a)*.32,b))
  let zoom=0,origin='50% 50%'
  let entry=[1.36,2.45,3.55,4.92].map(at=>t-at).find(x=>x>=0&&x<.3)
  if(['ticket','select','issue','environment'].includes(action)||kind==='read'||(kind==='tab'&&p<.3&&view==='scenarios'&&next==='flow')){
    entry=p*.3/.22
  }
  if(entry!==undefined&&entry<.3){
    loader.hidden=false
    loader.style.opacity=1-ramp(entry,.18,.3)
    loader.style.setProperty('--sweep',entry*450+'%')
  }
  if(t>2.42&&t<3.55){zoom=.14*pulse(t,2.42,3.55);origin='50% 90%'}
  if(t>4.92&&t<5.7){zoom=.1*pulse(t,4.92,5.7);origin='52% 25%'}
  if(kind==='row'){zoom=.14*pulse(p,0,1);origin='50% 27%'}
  if(action==='generate'||action==='notes'||action==='draft'){
    zoom=.21*(action==='generate'?ramp(p,0,.65):action==='notes'?1-ramp(p,.65,1):pulse(p,0,1))
    origin='100% 62%'
  }
  if(action==='environment'||action==='secret'){zoom=.09*pulse(p,0,1);origin='50% 30%'}
  if(action==='running'){zoom=.15*pulse(p,0,1);origin='52% 44%'}
  if(action==='scripts'){zoom=.21*ramp(p,.28,.78)*(1-ramp(p,.94,1));origin='72% 15%'}
  if(action==='build'||action==='pipeline')zoom=.08*pulse(p,0,1)
  if(w>900&&h>620&&zoom){
    camera.style.transformOrigin=origin
    camera.style.transform='scale('+(1+zoom)+')'
  }
  presentDepth(t,scene)
}

