// Each capability points back to its position in the Jira issue list.
const areas = [
  ['Cart & entry','var(--color-terminal-ansi-blue)',[[0,'Guest access'],[4,'Promotion codes'],[6,'Stock availability'],[11,'Keyboard access']]],
  ['Delivery','var(--color-terminal-ansi-yellow)',[[1,'Address validation'],[3,'Shipping rates'],[9,'Order summary'],[10,'Email receipts']]],
  ['Payments','var(--color-terminal-ansi-cyan)',[[2,'Duplicate charge prevention'],[7,'Card authentication'],[8,'Declined card recovery'],[12,'Mobile payment fields']]],
  ['Quality checks','var(--color-terminal-ansi-magenta)',[[5,'Order API contracts'],[13,'Browser regression'],[14,'Checkout analytics'],[15,'Performance budget']]]
]
const paths = [
  'M3 10 12 3 21 10V21H15V14H9V21H3Z',
  'M3 7 12 2 21 7 12 12Z M3 12 12 17 21 12 M3 17 12 22 21 17',
  'M4 8H20V21H4Z M3 4H21V8H3Z M9 12H15',
  'M4 18H20L18 15V10A6 6 0 0 0 6 10V15Z M10 21H14',
  'M3 3H10V10H3Z M14 3H21V10H14Z M3 14H10V21H3Z M14 14H21V21H14Z',
  'M3 5H21V21H3Z M3 10H21 M8 3V7 M16 3V7',
  'M12 3A9 9 0 1 0 12 21A9 9 0 1 0 12 3 M12 8V13 M12 16V16.2',
  'M5 19 19 5 M6 5H19V18',
  'M3 5H10L12 8H21V20H3Z',
  'M4 3V19H9 M4 8H9 M10 5H20V11H10Z M10 16H20V22H10Z',
  'M8 6 2 12 8 18 M16 6 22 12 16 18 M14 3 10 21',
  'M4 3H16L20 7V21H4Z M8 10H16 M8 15H16',
  'M3 4H8V20H3Z M10 4H15V14H10Z M17 4H22V18H17Z',
  'M3 12 9 18 21 5',
  'M4 20V14 M12 20V4 M20 20V9'
]
const icon = n => '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[n]+'"/></svg>'
const menu = (id,labels,icons)=>{
  get(id).innerHTML = labels.map((label,i)=>`<div id="${id+i}" class="menu">${icon(icons[i])}${label}</div>`).join('')
}
const features = ['Account settings','Guest checkout','Product search','Order tracking']
menu('general',['Dashboard','Scheduler','Issues','Escapes'],[4,5,6,7])
menu('added',features,[8,8,8,8])
menu('toolList',['Ticket Tree','Repo','Helpers','Figma','Docs','Progress','Visualization','Scenarios',"What’s new",'Test lab','Test Plan','Shift Left','Issues','Runnables'],[9,10,1,4,11,14,12,8,3,6,13,7,6,10])
get('toolList6').querySelector('svg').outerHTML=`<svg width="18" height="18" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path d="M21 12c.552 0 1.005-.449.95-.998a10 10 0 0 0-8.953-8.951c-.55-.055-.998.398-.998.95v8a1 1 0 0 0 1 1z" fill="none" stroke="var(--color-foreground)" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" />
          <path d="M21.21 15.89A10 10 0 1 1 8 2.83" fill="none" stroke="var(--color-foreground)" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" />
        </svg>`
// Use the same issue data as Jira. Only the demo coverage counts are illustrative.
get('overview').innerHTML=panels.overview
const preview=get('preview')
preview.innerHTML=panels.overview
preview.querySelector('.content').insertAdjacentHTML('beforeend',panels.recent)
preview.querySelector('.epicRow').id='epicCard'

const rows=tickets.map(([type,title,priority,status],i)=>{
  const template=panels[type].replace('ticketLine','ticketLine '+(status==='Verified'?'verified':status==='Blocked'?'blocked':status==='In progress'?'working':'pending'))
  return template.replace('@title',title).replace('@key','CHK-'+(241+i))
    .replace('@status',status).replace('@priority',priority).replaceAll('@mrs',i<9?'1':'0')
}).join('')
get('tree').innerHTML=panels.tree.replace('@rows',rows)
get('visual').innerHTML=panels.visual
const boardGrid=get('visual').querySelector('.areaGrid')
boardGrid.id='board'
areas.forEach(([area,,items],index)=>{
  const done=items.filter(([i])=>tickets[i][3]==='Verified').length
  boardGrid.insertAdjacentHTML('beforeend',panels['area'+index].replace('@area',area).replaceAll('@done',done))
  const column=boardGrid.lastElementChild
  for(const status of ['In progress','Ready for QA','Blocked']){
    const group=items.filter(([i])=>tickets[i][3]===status)
    if(!group.length) continue
    const style=status==='In progress'?'working':'pending'
    const label=panels[style+'Label'].replace('Not started',status==='Blocked'?'Blocked':'To do · QA').replace('>1<','>'+group.length+'<')
    column.insertAdjacentHTML('beforeend',label)
    if(status==='Blocked') column.lastElementChild.classList.add('blockedGroup')
    for(const [i,title] of group){
      column.insertAdjacentHTML('beforeend',panels[style].replace('@name',title)
        .replace('@key','CHK-'+(241+i)).replace('@tests',i%3===0?'1 component test':'3 component tests')
        .replace('@e2e',i%2?'1 E2E test':'No E2E tests'))
    }
  }
  if(done) column.insertAdjacentHTML('beforeend',panels.folded.replace('1 delivered',done+' delivered'))
})
const assist=get('assist'), dock=get('dock'), pointer=get('pointer')
let jiraOverflow,unit,boardTravel
function measureAssist(){
  unit = reduced.matches ? 300 : Math.max(510,h*.8)
  assist.hidden=false
  get("visual").hidden=false
  const previous = assist.classList.contains('boardMode')
  assist.classList.add('boardMode')
  boardTravel=Math.max(0,get('visual').offsetHeight+60-get('workspace').clientHeight)
  assist.classList.toggle('boardMode',previous)
  const playback=unit*5.7+boardTravel+measureReview()
  return playback+measureBriefs()
}
function drawAssist(distance){
  const t=distance/unit
  const phase=(a,b)=>{
    const v=Math.max(0,Math.min(1,(t-a)/(b-a)))
    return reduced.matches ? Number(v>=.5) : v*v*(3-2*v)
  }
  const visible=t>0
  for(const node of [assist,dock,pointer]) node.hidden=!visible
  if(!visible) return
  const open=phase(.9,1.42), hover=phase(.35,.68), detail=t>=3.55, selected=t>=2.45, board=t>=4.92
  dock.style.opacity=phase(0,.35)*(1-open)
  dock.style.transform='translate(-50%,'+((1-phase(0,.35))*125)+'%)'
  get('launch').style.transform='scale('+(1+.32*hover-.18*(phase(.75,.85)-phase(.85,.96)))+')'
  get('launch').firstElementChild.style.opacity=hover
  assist.style.opacity=open
  assist.style.transform='scale('+(reduced.matches?1:.08+.92*open)+')'
  assist.style.borderRadius=(20+(1-open)*12)+'px'
  assist.classList.toggle('boardMode',board)
  get('features').hidden=detail
  get('tools').hidden=!detail
  get('general0').classList.toggle('active',!selected)
  get('added1').classList.toggle('active',selected)
  get('toolList0').classList.toggle('active',!board)
  get('toolList6').classList.toggle('active',board)
  const reviewOffset=distance-unit*5.7-boardTravel
  const scene=reviewScene(reviewOffset)
  const view=scene.view || (board?'visual':detail?'tree':selected?'preview':'overview')
  for(const id of ['overview','preview','tree','visual','scenarios','plan','news','lab','issuesView','runs']) get(id).style.visibility=id===view?'visible':'hidden'
  const inspector=get('inspector')
  if(inspector.dataset.view!==view){
    inspector.dataset.view=view
    get('crumbs').innerHTML=workPanels[view+'Header'] || reviewPanels[view+'Header'] || panels[(view==='preview'?'overview':view)+'Header']
    inspector.querySelector('h3').textContent='Activity　⌄'
    const fields=[['Crawl finished · 16 issues','Guest checkout · 2 min ago'],['New MR linked · checkout !482','CHK-243 · 18 min ago'],['Payment retry tests updated','CHK-249 · 32 min ago'],['Stock check blocked','CHK-247 · 1 hour ago'],['Performance budget verified','CHK-256 · Yesterday']]
    get('summary').innerHTML=fields.map(([key,value])=>`<div>${key}<small>${value}</small></div>`).join('')
  }
  const hideMenu=phase(2.45,2.7)-phase(4.15,4.52)+phase(4.92,5.2)
  get('menus').style.transform=w<=680?'translateX('+(-130*hideMenu)+'%)':''
  const target=detail?'toolList6':'added1'
  const menuOverflow=Math.max(0,get(target).offsetTop+55-get('menus').clientHeight)
  get(detail?'tools':'features').style.transform='translateY('+(-menuOverflow)+'px)'
  const previewTravel=Math.max(0,preview.offsetHeight+60-get('workspace').clientHeight)
  preview.style.transform='translateY('+(-previewTravel*phase(2.45,3.15))+'px)'
  const treeTravel=Math.max(0,get('tree').offsetHeight+60-get('workspace').clientHeight)
  get('tree').style.transform='translateY('+(-Math.min(treeTravel,h*.63)*phase(3.83,4.65))+'px)'
  get('visual').style.transform='translateY('+(-Math.min(boardTravel,Math.max(0,distance-unit*5.7)))+'px)'
  const reviewing=renderReview(scene)
  if(renderWorkflow(scene)||reviewing) return
  // Follow actual rendered targets, including the sliding navigation on mobile.
  const point=id=>{
    const box=get(id).getBoundingClientRect()
    return [box.left+box.width*.55,box.top+box.height*.55]
  }
  const move=(a,b,v)=>a.map((n,i)=>mix(n,b[i],v))
  const center=[w*.58,h*.47]
  const menuPoint=()=>[w<=680?147:point(target)[0],point(target)[1]]
  const epicPoint=()=>point('epicCard')
  let pos
  if(t<1.42) pos=move(move([w*.72,h*.52],point('launch'),phase(.05,.7)),center,open)
  else if(!selected) pos=move(center,point('added1'),phase(1.63,2.35))
  else if(!detail) pos=move(menuPoint(),epicPoint(),phase(2.45,3.42))
  else if(!board) pos=move(epicPoint(),menuPoint(),phase(3.55,4.82))
  else pos=move(menuPoint(),center,phase(4.92,5.5))
  const press=[.87,2.45,3.55,4.92].some(n=>Math.abs(t-n)<.065)
  pointer.style.opacity=phase(0,.12)*(1-phase(5.1,5.55))
  pointer.style.transform=`translate(${pos[0]-3}px,${pos[1]-2}px) scale(${press ? .76 : 1})`
}
resize()


document.fonts.ready.then(resize)

