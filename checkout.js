const assembly=get('assembly')
const checkoutOpening=new URLSearchParams(location.search).get('opening')!=='desk'?createCheckout():null
let checkoutTravel=0,dockTravel=0
function measureCheckout(){
  checkoutTravel=checkoutOpening&&!reduced.matches?Math.max(h*10,5600):0
  dockTravel=unit*.96
  return checkoutTravel+dockTravel
}
function afterJira(distance){
  assembly.hidden=!checkoutTravel||distance<=0||distance>=checkoutTravel
  if(!assembly.hidden)checkoutOpening(distance/checkoutTravel)
  const d=distance-checkoutTravel
  // Slow the pointer while it approaches the Dock.
  return d<dockTravel*2?d/2:d-dockTravel
}
function createCheckout(){
  const button=document.createElement('div');button.id='assemble'
  assembly.classList.add('checkoutIntro')
  assembly.setAttribute('aria-label','Guest checkout coverage analysis')
  document.title='Guest checkout · AI assisted QA'
  assembly.innerHTML=`
    <div class="coGrid"></div>
    <div class="coPrologue">
      <svg viewBox="0 0 1500 330" preserveAspectRatio="none" aria-hidden="true">
        <defs><linearGradient id="coFlow"><stop stop-color="#6da4ff"/><stop offset=".46" stop-color="#73ffdb"/><stop offset="1" stop-color="#ad89ff"/></linearGradient></defs>
        <g fill="none" stroke="url(#coFlow)"></g>
      </svg>
      <div class="coEyebrow">AI ASSISTED QA</div>
      <h2>AI is changing <span>when QA starts.</span></h2>
      <p>As soon as a developer opens a pull request, AI can compare the code with the Jira story. QA can investigate risks before the first build is ready.</p>
    </div>
    <div class="coBridge">
      <div class="coEyebrow">FROM ONE BUG TO A WORKFLOW</div>
      <h2>How can AI help us <span>catch this earlier?</span></h2>
      <p>Start with a Jira ticket and its linked merge or pull request. AI can spot the same risk from two directions.</p>
      <div class="coSources">
        <div><div class="coLabel">JIRA　 /　 CHK-243</div><h3>Check the requirement</h3>One order, one charge. Is there a test for a late approval?</div>
        <div><div class="coLabel">LINKED MR　 /　 !482</div><h3>Trace the code change</h3>The retry sends a second request. Can both payments succeed?</div>
      </div>
      <div class="coLaunch"><img src="assets/assist-icon.svg" alt="">Open QA Assist to review both.</div>
    </div>
    <div class="coCopy">
      <div class="coEyebrow">CHK-240　 /　 GUEST CHECKOUT</div>
      <div class="coWords">
        <div class="coSetup"><h1>Can you catch<br><span>the bug?</span></h1><p>Imagine a bug in guest checkout. The usual payment tests pass. How would you find it before a shopper does?</p></div>
        <div><h1>One order.<br><span>Two charges?</span></h1><p>A shopper retries a payment after a timeout. What if the first charge went through?</p></div>
        <div><h1>Look inside<br><span>checkout.</span></h1><p>AI traces the payment change from the Jira story to the tests running in CI.</p></div>
        <div><h1>Find the<br><span>missing test.</span></h1><p>The tests pass, but none checks a late approval. AI flags the gap for QA review.</p></div>
        <div><h1>Retry once.<br><span>Charge once.</span></h1><p>QA adds a delayed approval test and verifies the order ID and charge count.</p></div>
      </div>
    </div>
    <div class="coStage">
      <svg class="coGuides" viewBox="0 0 640 770" fill="none" aria-hidden="true">
        <path stroke-dasharray="3 6" d="M66 0v770M574 0v770M0 385h640"/>
        <path d="M0 22h28M14 8v28M612 22h28M626 8v28M0 748h28M14 734v28M612 748h28M626 734v28"/>
      </svg>
      <div class="coStack">
        <div class="coLayer"><div class="coLabel">Requirement <span>CHK-243</span></div><div class="coMain">One charge per order</div><div class="coDetail">A retry must keep the original order ID.</div></div>
        <div class="coLayer"><div class="coLabel">Code change <span>MR !482</span></div><div class="coMain">Retry on timeout</div><div class="coDetail"><code>retryPayment(order.id)</code></div></div>
        <div class="coLayer"><div class="coLabel">Test scenarios <span>Guest checkout</span></div><div class="coMain"></div><div class="coDetail">What if approval arrives after the retry?</div></div>
        <div class="coLayer"><div class="coLabel">CI results <span>Before review</span></div><div class="coMain">2 of 2 checks passed</div><div class="coDetail">Only the existing payment cases ran.</div></div>
        <div class="coFace">
          <div class="coLabel">GUEST CHECKOUT <span>02 / 02</span></div>
          <div class="coPay">Payment</div>
          <div class="coBank"><div>DEBIT <svg viewBox="0 0 28 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 8q3 4 0 8M9 6q4 6 0 12M14 4q5 8 0 16M19 2q6 10 0 20"/></svg></div><svg viewBox="0 0 52 38" width="48" fill="none" stroke="#382f4477" stroke-width="1.5"><rect x="1" y="1" width="50" height="36" rx="8" fill="#dae4e9"/><path d="M1 12h16v14H1m50-14H35v14h16M9 1l8 11m18 0L43 1M9 37l8-11m18 0 8 11"/></svg><div>••••　 ••••　 ••••　 4242</div></div>
          <div class="coAmount">Order total <span>€129.00</span></div>
          <div class="coSubmit">Pay €129.00 →</div>
        </div>
        <div class="coTest">
          <div class="coLabel">CHK-243　 /　 REGRESSION TEST</div>
          <div class="coMain">Late payment approval</div>
          <div class="coSteps">01　 Delay the first response<br>02　 Retry the same order<br>03　 Release the original approval</div>
          <div class="coChecks"><div>✓　Same order ID</div><div>✓　One captured charge</div></div>
        </div>
      </div>
    </div>`
  assembly.append(button)
  button.textContent='Scroll to inspect ↓'
  const find=s=>assembly.querySelector(s)
  const stack=find('.coStack'),face=find('.coFace'),test=find('.coTest')
  const [setup,...words]=find('.coWords').children,layers=[...assembly.querySelectorAll('.coLayer')]
  const intro=find('.coPrologue'),bridge=find('.coBridge'),stage=find('.coStage')
  const sources=[...find('.coSources').children],launch=find('.coLaunch')
  const wave=find('.coPrologue g')
  for(let i=0;i<36;i++){
    const y=i*5
    wave.insertAdjacentHTML('beforeend',`<path d="M-100 ${80+y} C340 ${480-y},430 ${y-180},820 ${140+y*.4} S1220 ${400-y*2},1620 ${40+y}"/>`)
  }
  const gap=layers[2]
  const symbols=[
    'M5 3h10l4 4v14H5z M14 3v5h5M9 12h6M9 16h4',
    'M7 6l-6 6 6 6M17 6l6 6-6 6M14 3l-4 18',
    'M3 5h4v4H3zM3 15h4v4H3zM11 7h10M11 17h10',
    'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M8 12l3 3 5-6'
  ]
  layers.forEach((layer,i)=>{
    layer.querySelector('.coLabel').insertAdjacentHTML('afterbegin',`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${symbols[i]}"/></svg>`)
  })
  const guides=find('.coGuides')
  return progress=>{
    // Reserve half the scroll range for the original exploded checkout.
    const t=Math.max(0,Math.min(1,(progress-.245)*2))
    const arrive=ramp(progress,.135,.17),question=ramp(progress,.215,.235)
    const handoff=ramp(progress,.74,.773),finish=ramp(progress,.956,1)
    const open=ramp(t,.07,.35),focus=ramp(t,.39,.53),solve=ramp(t,.62,.77)
    const out=ramp(t,.86,1),phone=w/h<.94
    const unit=Math.min(w/(phone?425:1420),h/(phone?905:820))
    assembly.style.setProperty('--co',unit+'px')
    assembly.style.opacity=ramp(progress,0,.035)*(1-finish)
    assembly.style.setProperty('--coDrift',progress*70+'%')
    guides.style.opacity=open*(1-solve)
    const depart=ramp(progress,.108,.14)
    intro.hidden=depart===1
    bridge.hidden=handoff===0
    intro.style.opacity=1-depart
    intro.style.transform=`translate(-50%,-50%) scale(${1-.24*depart})`
    wave.setAttribute('transform',`translate(${-650*progress} 0)`)
    const preview=arrive*(1-out)
    stage.style.opacity=preview
    stage.style.transform=`translateX(${(1-arrive)*w*.22}px)`
    find('.coCopy').style.opacity=preview
    setup.style.opacity=1-question
    setup.style.transform=`translateY(${-question*18}%)`
    button.style.opacity=arrive*(1-ramp(t,.01,.09))
    bridge.style.opacity=handoff
    bridge.style.transform=`translate(-50%,-50%) scale(${.87+.13*handoff})`
    sources.forEach((card,i)=>{
      const fold=1-ramp(progress,.773+i*.028,.833+i*.028)
      card.style.opacity=1-fold
      card.style.transform=`perspective(900px) translateZ(${-260*fold}px) rotateY(${(i?-1:1)*fold*64}deg)`
    })
    const reveal=ramp(progress,.875,.912)
    launch.style.opacity=reveal
    launch.style.transform=`translateY(${(1-reveal)*25+finish*55}%)`
    const cuts=[0,.17,.42,.67,1]
    words.forEach((word,i)=>{
      const enter=i?1-ramp(t,cuts[i],cuts[i]+.055):1-ramp(progress,.235,.256)
      const leave=i===3?out:ramp(t,cuts[i+1]-.055,cuts[i+1])
      word.style.opacity=1-enter-leave
      word.style.transform='translateY('+((enter-leave)*24)+'%)'
    })
    stack.style.transform=`rotateX(${-6+open*9-solve*6}deg) rotateY(${-16+open*8+solve*15+out*32}deg) rotateZ(${4-open*6+solve}deg) scale(${(phone ? .69 : 1)*(1-.28*out)})`
    face.style.opacity=1-ramp(t,.085,.24)
    face.style.transform=`translate3d(${-open*58}%,${-open*40}%,${(65+open*380)*unit}px) rotateY(${-open*52}deg)`
    layers.forEach((el,i)=>{
      const n=i-1.5
      const active=i===2
      const lift=active?focus*(1-solve):0
      const spread=open*(1-solve)
      el.style.opacity=ramp(t,.095,.23)*(1-solve)*(active?1:1-.52*focus)
      el.style.transform=`translate3d(${phone ? n-lift*2 : n*spread*4-lift*7}%,${n*(8+spread*108)-lift*4}%,${(-i*27+spread*n*(phone?26:52)+lift*(phone?60:115)-solve*360)*unit}px) rotateX(${open*7}deg) rotateY(${lift*9}deg)`
    })
    const flagged=focus>.35
    gap.classList.toggle('coAlert',flagged)
    gap.querySelector('.coMain').textContent=flagged?'Late approval untested':'Success and decline'
    gap.querySelector('.coLabel span').textContent=flagged?'Coverage gap':'Guest checkout'
    test.style.opacity=solve
    test.style.transform=`translate3d(0,${(1-solve)*38}%,${(solve*500-430)*unit}px) rotateX(${(1-solve)*60}deg)`
    find('.coChecks').style.opacity=ramp(t,.745,.81)
  }
}
