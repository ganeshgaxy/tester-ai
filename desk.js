const get = id => document.getElementById(id)
const tickets = [
  ['Story','Continue as a guest from the cart','High','Ready for QA','Complete checkout without signing in. Check that the cart, prices and discounts carry over.'],
  ['Story','Validate delivery addresses by country','High','Ready for QA','Try Belgian and US postal codes. Change country and verify that the validation rules change too.'],
  ['Bug','Prevent duplicate orders after payment retries','High','Ready for QA','Simulate a delayed payment response and retry. Confirm a single order, charge and receipt.'],
  ['Story','Recalculate shipping when the address changes','Medium','In progress','Switch delivery zones and check the rate, estimated date and final total before payment.'],
  ['Story','Apply a promotion code to a guest cart','Medium','Ready for QA','Try expired, valid and already applied codes. Verify the discount against the order total.'],
  ['Task','Add API contract tests for order creation','High','In progress','Check required fields, error responses and backward compatibility with existing clients.'],
  ['Bug','Handle stock changes during payment','High','Blocked','Buy the last item in another session. Verify the shopper receives a clear message and no charge.'],
  ['Story','Support card authentication challenges','High','Ready for QA','Use the payment sandbox to complete, cancel and time out authentication. Check the resulting order state.'],
  ['Story','Preserve the cart after a declined card','High','Ready for QA','Decline the first payment, switch cards and confirm the same items and shipping choice remain.'],
  ['Story','Show the order confirmation summary','Medium','Ready for QA','Compare the item quantities, tax, shipping and total with the order record.'],
  ['Story','Email a receipt to the guest shopper','Medium','In progress','Check the recipient, currency, totals and order reference. Confirm a retry sends no duplicate receipt.'],
  ['Task','Audit keyboard navigation and field errors','High','Ready for QA','Complete the flow with the keyboard. Check focus order, error announcements and accessible field names.'],
  ['Bug','Fix clipped payment fields on mobile Safari','Medium','Ready for QA','Open the keyboard on a small iPhone and confirm every input and the payment action remain reachable.'],
  ['Task','Run cross-browser checkout regression','Medium','Blocked','Run the purchase and recovery paths in Safari, Firefox and Chromium once the stock issue is resolved.'],
  ['Task','Verify checkout analytics events','Low','Verified','Compare the event sequence with the tracking plan. Confirm one purchase event per order and no personal data.'],
  ['Task','Measure checkout performance on slow connections','Medium','Verified','Compare loading and interaction timings against the release baseline on a throttled mobile connection.']
]
const dialog = document.querySelector('dialog')
const colors = {'Blocked':'blocked','In progress':'progress','Verified':'done'}
get('count').textContent = tickets.length
tickets.forEach(([type,title,priority,status,check],index)=>{
  const key = 'CHK-' + (241+index)
  const button = document.createElement('button')
  button.className = 'row'
  button.innerHTML = `<em class="${type.toLowerCase()}" aria-label="${type}" title="${type}">${{Story:'▮',Task:'✓',Bug:'●'}[type]}</em>
    <small>${key}</small><span>${title}</span>
    <small class="priority ${priority.toLowerCase()}">${priority}</small>
    <b class="${colors[status] || ''}">${status}</b>`
  button.onfocus = ()=>{
    if(!button.matches(':focus-visible')) return
    const box = button.getBoundingClientRect()
    if(box.bottom>h || box.top<barHeight) scrollBy(0,box.top-h/2)
  }
  button.onclick = ()=>{
    dialog.querySelector('small').textContent = [key,type,priority+' priority',status].join(' · ')
    dialog.querySelector('h2').textContent = title
    dialog.querySelector('p').textContent = check
    dialog.showModal()
  }
  get('issues').append(button)
})

const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const address = 'studio.atlassian.net/browse/CHK-240'
const desk = get('desk'), browserFrame = get('browser'), jira = get('jira')
let w,h,deskWidth,barHeight,duration,zoom,closingStart,closingLength
function resize(){
  w = document.documentElement.clientWidth
  h = innerHeight
  deskWidth = w<=h ? w*1.19 : Math.min(h*1.86,w*1.05)
  desk.style.width = deskWidth+'px'
  barHeight = get('chrome').offsetHeight
  duration = reduced.matches ? h : Math.max(h*3,1800)

  zoom = Math.min(3.4,w/(get('address').offsetWidth*1.05))
  jiraOverflow = Math.max(0,jira.scrollHeight+barHeight-h)
  closingStart=duration+jiraOverflow+measureAssist()+measureCheckout()
  closingLength=unit*(reduced.matches?3.6:8)
  document.body.style.height = Math.ceil(h+closingStart+closingLength)+'px'
  update()
}
const mix = (a,b,t)=>a+(b-a)*t
function update(){
  const offset=scrollY
  const p = offset/duration
  const step = (a,b)=>Math.max(0,Math.min(1,(p-a)/(b-a)))
  const ease = (a,b)=>{
    const t = step(a,b)
    return t*t*(3-2*t)
  }
  const wake = ease(.025,.15), approach = ease(.14,.43), pull = ease(.75,1)
  const initial = deskWidth*.543/w
  const peak = reduced.matches ? 1 : zoom
  const scale = mix(mix(initial,peak,approach),1,pull)
  // Anchor the browser to the display glass, then frame the address bar.
  const x = mix(w*(w <= h ? .42 : .5)-deskWidth*.0155,w/2,approach)-w*scale/2
  const y = mix(mix(h/2-deskWidth*.2103,h*.31-barHeight*peak/2,approach),0,pull)
  const factor = scale/initial
  desk.style.transform = `translate(${x-deskWidth*.213*factor}px,${y-deskWidth*.071*factor}px) scale(${factor})`
  desk.style.opacity = 1-pull
  get('start').style.opacity = 1-ease(0,.06)
  get('start').inert = p>.06
  browserFrame.style.transform = `translate(${x}px,${y}px) scale(${scale})`
  browserFrame.style.height = mix(w*.548,h,approach)+'px'
  browserFrame.style.opacity = wake
  browserFrame.inert = p<.999 || offset>duration+jiraOverflow
  updateAssist(afterJira(Math.min(scrollY,closingStart)-duration-jiraOverflow))
  camera.style.opacity=1
  get('signature').hidden=scrollY<=closingStart
  showEvidence((scrollY-closingStart)/closingLength)
  if(scrollY>closingStart) closeWalkthrough((scrollY-closingStart)/closingLength)
  get('url').textContent = address.slice(0,Math.round(address.length*step(.38,.64)))
  get('enter').style.opacity = ease(.60,.64)-ease(.66,.69)
  get('enter').style.transform = 'scale('+(1-.2*ease(.64,.66))+')'
  get('caret').style.opacity = p<.66 ? 1 : 0
  get('address').style.outline = p>.33 && p<.66 ? '2px solid #388bff' : 'none'
  get('load').style.width = 100*ease(.66,.8)+'%'
  get('load').style.opacity = 1-ease(.8,.83)
  get('blank').style.opacity = 1-ease(.76,.83)
  jira.style.opacity = ease(.76,.85)
  jira.style.transform = 'translateY('+Math.max(-jiraOverflow,Math.min(0,duration-offset))+'px)'
}
function closeWalkthrough(t){
  const app=ramp(t,.02,.14),browser=ramp(t,.16,.28)
  const back=ramp(t,.26,.61),reveal=ramp(t,.64,.84)
  const motion=!reduced.matches
  camera.style.opacity=1-app
  if(motion){
    camera.style.transformOrigin='50% 50%'
    camera.style.transform=`perspective(${h*1.6}px) translateY(${app*42}%) rotateX(${app*28}deg) scale(${1-app*.91})`
    browserFrame.style.transform=`translate(${browser*w*.5}px,${browser*h*.5}px) scale(${1-browser})`
  }
  browserFrame.style.opacity=1-browser
  // Start close enough that the unlit glass fills the viewport, even in portrait.
  const factor=motion?mix(Math.max(w/.54,h/.294)/deskWidth,1,back):1
  const width=deskWidth*factor
  const center=mix(w/2,w*(w <= h ? .42 : .5)-deskWidth*.0155,motion?back:1)
  desk.style.transform=`translate(${center-width*.4845}px,${h/2-width*.2813}px) scale(${factor})`
  desk.style.opacity=motion?1:browser
  const signature=get('signature')
  signature.style.opacity=reveal
  signature.style.clipPath=motion?`inset(0 0 ${(1-reveal)*8}% 0)`:'none'
  signature.style.transform=motion?`translateY(${(1-reveal)*8}%)`:'none'
}
get('start').onclick = ()=>scrollTo({top:duration*.26,behavior:reduced.matches?'instant':'smooth'})
window.addEventListener('scroll',update,{passive:true})
window.addEventListener('resize',resize)
reduced.onchange = resize


