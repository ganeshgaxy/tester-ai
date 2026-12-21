const categories={flow:'User flows',gaps:'Gaps',risks:'Code risks',journey:'Journeys'}
const scenarios=get('scenarios')
for(const name of ['scenarios','plan','news']) get(name).innerHTML=reviewPanels[name]
const content=scenarios.firstElementChild
const tabs=document.createElement('div')
tabs.className='reviewTabs'
content.append(tabs)
for(const [key,label] of Object.entries(categories)){
  tabs.insertAdjacentHTML('beforeend',`<div id="tab-${key}">${label}</div>`)
  content.insertAdjacentHTML('beforeend',reviewPanels[key])
  content.lastElementChild.id='list-'+key
  content.lastElementChild.querySelector('.focusRow').id='row-'+key
  get('details').insertAdjacentHTML('beforeend',reviewPanels[key+'Detail'])
  get('details').lastElementChild.id='detail-'+key
}

// Every segment is measured in scroll pixels. No timers or modal focus traps.
let segments=[]
function measureReview(){
  segments=[]
  let total=0
  const add=(length,settings)=>{
    // Reserve room on either side of the content so a transition never
    // consumes the scroll distance needed to read a dialog or choose a result.
    const {action,kind}=settings
    const span=reduced.matches?0:unit*.45
    const enter=kind==='modal'||['check0','close','result','build','pipeline'].includes(action)?span:0
    const exit=kind==='modal'||['finish','close','result','send'].includes(action)?span:0
    const full=enter+length+exit
    segments.push({...settings,start:total,length:full,contentLength:length,enter,exit})
    total+=full
  }
  get('sheet').style.height='89dvh'
  const screen=get('workspace').clientHeight-60
  const nav=(view,menu,category)=>add(unit*.95,{view,menu,category,kind:'navigate'})
  nav('visual',7)
  let previous='flow'
  for(const key of Object.keys(categories)){
    const row=get('row-'+key)
    const pan=Math.max(0,row.offsetTop+row.offsetHeight-tabs.offsetTop-screen+45)
    const travel=Math.max(0,get('detail-'+key).offsetHeight-get('sheet').clientHeight)
    add(unit*.86,{kind:'tab',view:'scenarios',category:previous,next:key,pan})
    add(unit*.78,{kind:'row',view:'scenarios',category:key,pan})
    add(unit*1.35+travel,{kind:'modal',view:'scenarios',category:key,pan,travel})
    previous=key
  }
  nav('scenarios',10,'journey')
  for(const view of ['plan','news']){
    const travel=Math.max(0,get(view).offsetHeight-screen)
    add(unit*.7+travel,{kind:'read',view,travel})
    if(view==='plan') nav('plan',8)
  }
  measureWorkflow(add,screen)
  return total
}
function reviewScene(offset){
  if(offset<0) return {}
  const seg=segments.find(s=>offset<s.start+s.length)||segments.at(-1)
  const local=offset-seg.start
  const p=Math.min(1,Math.max(0,(local-seg.enter)/seg.contentLength))
  const arrival=seg.enter?Math.min(1,local/seg.enter):1
  const departure=seg.exit?Math.max(0,Math.min(1,(local-seg.enter-seg.contentLength)/seg.exit)):0
  return {...seg,p,arrival,departure}
}
function renderReview({kind,view,category,next,menu,pan=0,travel=0,p}){
  const modal=kind==='modal'
  const navigating=kind==='navigate'
  const veil=get('veil')
  veil.style.visibility=modal?'visible':'hidden'
  for(const [id,page] of [[7,'scenarios'],[10,'plan'],[8,'news']]){
    get('toolList'+id).classList.toggle('active',view===page)
  }
  if(!kind)return false
  get('toolList6').classList.toggle('active',view==='visual')
  const curve=(a,b)=>{
    const x=Math.max(0,Math.min(1,(p-a)/(b-a)))
    return reduced.matches?Number(x>=.5):x*x*(3-2*x)
  }
  if(w<=680)get('menus').style.transform='translateX('+(-130*(1-(navigating?curve(0,.35):0)))+'%)'
  if(navigating){
    const shift=Math.max(0,get('toolList'+menu).offsetTop+65-get('menus').clientHeight)
    get('tools').style.transform='translateY('+(-shift)+'px)'
  }
  if(modal)get('sheet').style.height=Math.min(innerHeight*.89,get('detail-'+category).offsetHeight)+'px'
  const translate=(node,y)=>node.style.transform='translateY('+(-y)+'px)'
  if(view==='scenarios'){
    for(const key of Object.keys(categories)){
      const active=key===category
      get('list-'+key).style.visibility=active?'inherit':'hidden'
      get('detail-'+key).style.visibility=active?'inherit':'hidden'
      get('tab-'+key).classList.toggle('selected',active)
    }
    const offset=Math.max(0,tabs.offsetTop-14)
    const extra=kind==='row'?pan*curve(0,.6):modal?pan:0
    translate(scenarios,(kind==='tab'&&next==='flow'?curve(0,.55)*offset:offset)+extra)
  }
  for(const name of ['plan','news']){
    const reading=view===name&&kind==='read'
    translate(get(name),reading?Math.max(0,Math.min(travel,p*(travel+unit*.7)-unit*.42)):name===view?segments.find(s=>s.view===name&&s.kind==='read').travel:0)
  }
  const point=node=>{
    const rect=node.getBoundingClientRect()
    return [rect.left+rect.width*.5,rect.top+rect.height*.5]
  }
  const center=point(get('workspace'))
  let from=center,to=center,progress=curve(.14,.92),opacity=1,press=p>.94
  if(navigating){
    to=point(get('toolList'+menu))
    opacity=curve(0,.18)
  }else if(kind==='tab'){
    to=point(get('tab-'+next))
    from=next==='flow'?center:point(get('dismiss'))
  }else if(kind==='row'){
    from=point(get('tab-'+category))
    to=point(get('row-'+category))
  }else if(modal){
    const time=p*(travel+unit*1.35)
    const show=1
    veil.style.opacity=show
    translate(get('details'),Math.max(0,Math.min(travel,time-unit*.4)))
    from=point(get('row-'+category))
    to=point(get('dismiss'))
    progress=curve(1-.82*unit/(travel+unit*1.35),1-.24*unit/(travel+unit*1.35))
    opacity=Math.max(1-curve(0,.12),progress)
    press=progress===1&&show>.5
  }else opacity=0
  const [x,y]=from.map((v,i)=>mix(v,to[i],progress))
  get('pointer').style.opacity=opacity
  get('pointer').style.transform=`translate(${x-3}px,${y-2}px) scale(${press ? .76 : 1})`
  return true
}

