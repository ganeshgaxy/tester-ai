// This chapter is a reversible demonstration. No action persists to Jira.
workPanels.issuesViewHeader=workPanels.issuesHeader
get('lab').innerHTML=workPanels.lab
get('issuesView').innerHTML=workPanels.issues
get('runs').innerHTML=workPanels.runs
const side=get('ticketSide'), overlay=get('workOverlay'), workWindow=get('workWindow')
side.innerHTML=workPanels.staged+workPanels.labPreview+workPanels.issuePreview
const [staged,labDetails,issueDetails]=side.children
staged.insertAdjacentHTML('beforeend','<div id="generate">✦　Generate test notes</div>'+workPanels.notes)
workWindow.innerHTML=workPanels.verify+workPanels.draft+workPanels.result
const [verify,draft,results]=workWindow.children
const stagedRow=document.querySelector('#news .ch345 > .ch346')
const labRow=document.querySelector('.labTicket')
const issueRow=document.querySelector('.issueTarget')
const runRow=document.querySelector('.runTarget')
const checkRows=[...verify.querySelectorAll('.checkRow')]
const choices=[0,1,2,0,0,0]
const notePanel=staged.querySelector('.generated')
const moments=[
  ['Guest cart','1 item · €49.00','Continue as guest'],
  ['Delivery','Standard · €5.00','Total €54.00'],
  ['Payment','Card authorized','1 charge · €54.00'],
  ['Confirmation','Order #1042','Receipt sent once']
]
results.querySelectorAll('.wf228').forEach((tile,i)=>{
  const [name,detail,outcome]=moments[i]
  tile.innerHTML=`<span>✓　0${i+1}</span><b>${name}</b><span>${detail}</span><strong>${outcome}</strong>`
})
notePanel.insertAdjacentHTML('beforeend','<div class="focusChecks"><b>What to test</b><ol><li>Submit payment twice. Check for one order.</li><li>Delay confirmation. Look for a pending message.</li><li>Retry and compare both order references.</li></ol></div>')
const actionText=(root,label)=>[...root.querySelectorAll('div')].find(el=>!el.childElementCount&&el.textContent.trim()===label)
const runAction=actionText(runRow,'Run')
const finish=verify.querySelector('.finishChecks')
finish.textContent='Finish verification'
const runLabel=actionText(runRow,'Never run')
const sectionMenu={lab:9,issuesView:12,runs:13}
const workTargets={
  ticket:stagedRow,generate:get('generate'),select:labRow,
  verify:labDetails.querySelector('.verifyAction'),finish,
  issue:issueRow,draft:actionText(issueDetails,'Draft ticket'),
  close:actionText(draft,'✕'),run:runAction
}
checkRows.forEach((row,i)=>{
  workTargets['check'+i]=row.querySelector('.outcomes').children[choices[i]]
})
function measureWorkflow(add,screen){
  const step=(view,action,length,options={})=>add(unit*length,{kind:'workflow',view,action,...options})
  const nav=(view,id)=>step(view,'menu',1,{menu:id})
  step('news','ticket',1.45)
  step('news','generate',.85)
  step('news','notes',1.4)
  nav('news',9)
  step('lab','select',1.15)
  step('lab','verify',1.15)
  choices.forEach((_,i)=>step('lab','check'+i,i===0?1.15:.66,{check:i}))
  step('lab','finish',1.25)
  step('lab','saved',.95)
  nav('lab',12)
  step('issuesView','issue',1.22)
  step('issuesView','draft',1.28)
  step('issuesView','close',1.7)
  nav('issuesView',13)
  step('runs','environment',1.25)
  step('runs','secret',1.15)
  step('runs','run',1.4)
  step('runs','running',1.2)
  step('runs','result',1.5)
  step('runs','scripts',1.2)
  step('runs','build',1.9)
  step('runs','send',1)
  step('runs','handoff',1.55)
  step('runs','pipeline',2.2)
  step('runs','report',1.1)
}
const bounds=node=>node.getBoundingClientRect()
function renderWorkflow(scene){
  const {kind,view,action,p,menu,check}=scene
  const active=kind==='workflow'
  for(const [name,id] of Object.entries(sectionMenu))get('toolList'+id).classList.toggle('active',view===name)
  side.hidden=overlay.hidden=true
  get('inspector').hidden=false
  stagedRow.classList.toggle('picked',active&&view==='news'&&action!=='ticket')
  if(!active)return false
  const ease=(a,b)=>{
    const x=Math.min(1,Math.max(0,(p-a)/(b-a)))
    return reduced.matches?Number(x>=.5):x*x*(3-2*x)
  }
  const automation=['scripts','build','send','handoff','pipeline','report'].includes(action)
  const moving=action==='menu'
  const mobile=w<=1100
  const isCheck=check!==undefined
  const saved=view==='lab'&&(moving||action==='saved')
  const dialogBox=isCheck||action==='finish'?verify:action==='close'?draft:action==='result'?results:null
  const currentSide=view==='news'?staged:view==='lab'?labDetails:view==='issuesView'?issueDetails:null
  const showing=currentSide&&!['ticket','select','issue'].includes(action)&&!(mobile&&moving)
  const target=moving?get('toolList'+menu):workTargets[action]
  const focus=(node,container,anchor=.4)=>{
    if(!node)return 0
    const parent=bounds(container)
    return Math.max(0,Math.min(parent.height-container.parentElement.clientHeight,bounds(node).top-parent.top-container.parentElement.clientHeight*anchor))
  }
  const shift=(node,y)=>node.style.transform='translateY('+(-y)+'px)'
  if(moving){
    const shiftY=Math.max(0,target.offsetTop+70-get('menus').clientHeight)
    shift(get('tools'),shiftY)
    if(w<=680)get('menus').style.transform='translateX('+(-130*(1-ease(0,.35)))+'%)'
  }
  const page=get(view)
  const selected={news:stagedRow,lab:labRow,issuesView:issueRow,runs:runRow}[view]
  const desired=Math.max(0,bounds(selected).top-bounds(page).top-(get('workspace').clientHeight-60)*.35)
  const maxY=Math.max(0,page.offsetHeight+60-get('workspace').clientHeight)
  const approaching=['ticket','select','issue','run'].includes(action)
  shift(page,mix(action==='ticket'?maxY:0,Math.min(desired,maxY),approaching?ease(0,.58):1))
  if(automation)shift(page,action==='scripts'?Math.min(desired,maxY)*(1-ease(0,.55)):0)
  const configuring=action==='environment'||action==='secret'
  if(configuring)shift(page,configTravel(page)*(action==='environment'?ease(0,.35):1))
  if(action==='run')shift(page,mix(configTravel(page),Math.min(desired,maxY),ease(0,.58)))
  selected.classList.toggle('picked',!approaching&&!configuring)
  if(showing){
    side.hidden=false
    get('inspector').hidden=true
    for(const panel of side.children)panel.hidden=panel!==currentSide
    const notes=action==='notes'?ease(.03,.65):moving?1:0
    notePanel.style.clipPath='inset(0 0 '+(100-100*notes)+'% 0)'
    get('generate').textContent=notes===1?'✓　Test notes generated':notes>0?'✦　Generating test notes…':'✦　Generate test notes'
    const travel=Math.max(0,currentSide.offsetHeight-side.clientHeight)
    shift(currentSide,view==='news'?travel*(moving?1:ease(.03,.72)*notes):view==='issuesView'?travel*(moving||action==='close'?1:ease(.06,.53)):0)
  }
  const count=saved||action==='finish'?6:isCheck?check+Number(p>.82):0
  checkRows.forEach((row,i)=>{
    const chosen=i<count
    row.classList.toggle('checked',chosen)
    row.querySelectorAll('.outcomes>div').forEach((el,j)=>el.classList.toggle('chosen',chosen&&j===choices[i]))
  })
  verify.querySelector('.wf67').textContent=count+'/6 checked'
  verify.querySelector('.wf68').textContent=count===6?'4 working · 1 partly · 1 failed':count?'Checking':'Not started'
  verify.querySelector('.wf69').style.setProperty('--checked',count/6*100+'%')
  labRow.classList.toggle("reviewed",saved)
  labDetails.classList.toggle("reviewed",saved)
  labRow.children[1].textContent=saved?'6/6':'0/6'
  labRow.children[2].lastElementChild.textContent=saved?'Partly working':'To test'
  labDetails.querySelectorAll('.wf43').forEach((card,i)=>{
    card.firstElementChild.lastElementChild.lastElementChild.textContent=saved?(i?'Not working':'Working'):'To test'
  })
  const anotherRun=runRow.nextElementSibling
  anotherRun.querySelector('.wf403').textContent=action==='running'?'Queued':'Paused'
  anotherRun.querySelector('.wf409').textContent='Resume'
  runLabel.textContent=action==='running'?'Running':action==='result'||automation?'Passed':'Never run'
  runAction.textContent=action==='running'?'Step '+Math.min(5,1+Math.floor(p*5))+'/5':action==='result'||automation?'Results':'Run'
  if(dialogBox){
    overlay.hidden=false
    for(const panel of workWindow.children)panel.hidden=panel!==dialogBox
    const travel=Math.max(0,dialogBox.offsetHeight-workWindow.clientHeight)
    let top=travel*ease(.24,.8)
    if(isCheck){
      const previous=check?focus(checkRows[check-1],verify):0
      top=mix(previous,focus(checkRows[check],verify),ease(0,.48))
    }
    if(action==='finish')top=mix(focus(checkRows.at(-1),verify),travel,ease(0,.48))
    if(action==='close')top=travel*(ease(.1,.45)-ease(.55,.84))
    shift(dialogBox,top)
    overlay.style.opacity=isCheck&&check>0||action==='finish'?1:ease(0,.14)
  }
  const cursor=get('pointer')
  cursor.style.opacity=target?1:0
  if(!target)return true
  const point=el=>{const box=bounds(el);return [box.left+box.width*.5,box.top+box.height*.5]}
  const from=isCheck&&check?point(workTargets['check'+(check-1)]):point(get('workspace'))
  const end=point(target)
  const fraction=ease(.08,isCheck ? .77 : .89)
  const [x,y]=end.map((v,i)=>mix(from[i],v,fraction))
  cursor.style.transform='translate('+(x-3)+'px,'+(y-2)+'px) scale('+(p>.89&&p<.98 ? .74 : 1)+')'
}





