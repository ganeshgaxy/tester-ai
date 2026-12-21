const brief=get('brief')
const ribbon=brief.querySelector('g')
for(let i=0;i<48;i++){
  const path=document.createElementNS('http://www.w3.org/2000/svg','ellipse')
  for(const [key,value] of Object.entries({cx:160,cy:160,rx:135,ry:45+25*Math.sin(i*Math.PI/24),transform:'rotate('+i*3.75+' 160 160)'}))path.setAttribute(key,value)
  ribbon.append(path)
}

// Insert reading intervals into the measured timeline without shifting any
// pointer targets, dialog animations or content offsets within the demo.
let briefs=[]
function measureBriefs(){
  briefs=[]
  const length=unit*1.12
  const add=(at,page,title,analysis,decision)=>{
    briefs.push({at,start:at+briefs.length*length,length,page,title,analysis,decision})
  }
  const before=match=>{
    const s=segments.find(match)
    return unit*5.7+boardTravel+s.start-.08*unit
  }
  const action=name=>before(s=>s.action===name)
  const page=name=>before(s=>s.view===name)
  add(1.6*unit,'Features','Where should testing start?',
    'AI groups Jira stories by feature and flags recent activity, from new code changes to blocked tickets.',
    'Pick the feature that needs your attention first.')
  add(2.34*unit,'Feature overview','Get the checkout brief',
    'AI reads the epic and its linked stories to summarize what a guest should be able to do at checkout.',
    'Check the scope against the customer’s goal before you plan tests.')
  add(3.44*unit,'Ticket tree','Trace the dependencies',
    'AI follows Jira links from the epic to its stories and subtasks, grouping related work into branches.',
    'Spot the missing prerequisite that could block a full checkout test.')
  add(4.81*unit,'Visualization','See what’s ready to test',
    'AI groups tickets by capability and keeps their Jira status. Completed work folds away so open items stand out.',
    'Choose which areas to test now and which need another build.')
  add(page('scenarios'),'Scenarios · User flows','Walk through checkout',
    'AI turns acceptance criteria into steps and expected results, from entering an address to confirming an order.',
    'Check each step against the product before adopting the flow.')
  add(before(s=>s.next==='gaps'),'Scenarios · Gaps','What did the stories miss?',
    'AI compares proposed tests with the requirements and flags behavior without a matching check.',
    'Decide what should happen if stock changes just before payment.')
  add(before(s=>s.next==='risks'),'Scenarios · Code risks','Follow the code change',
    'AI compares linked code changes with existing scenarios and points to paths that may behave differently.',
    'Focus regression tests on risky paths like retrying a payment.')
  add(before(s=>s.next==='journey'),'Scenarios · Journeys','Test across boundaries',
    'AI connects individual flows into a customer journey, including interruptions and recovery.',
    'Check that the same order survives a failed payment and retry.')
  add(page('plan'),'Test plan','Turn risks into a plan',
    'AI combines the proposed flows, coverage gaps and code risks into a draft test plan.',
    'Set priorities and decide what needs a human check before release.')
  add(page('news'),'What’s new','What changed overnight?',
    'AI compares staged tickets with yesterday’s activity and drafts test notes from each change.',
    'Review the notes and pick the checks worth repeating today.')
  add(page('lab'),'Test lab','Verify the actual behavior',
    'AI turns test notes into a checklist of observable results for each staged ticket.',
    'Try each check in the UI and record what worked, partly worked or failed.')
  add(page('issuesView'),'Issues','Make failures reproducible',
    'AI uses the failed checks and ticket context to draft steps, expected behavior and the observed result.',
    'Reproduce the issue and correct the draft before sharing it.')
  add(page('runs'),'Runnables','Replay the critical paths',
    'AI translates reviewed scenarios into repeatable steps with assertions for the expected outcomes.',
    'Choose the environment and inspect the evidence from each run.')
  add(action('build'),'Generate scripts','From checks to code',
    'AI drafts end-to-end scripts from the selected flows, including an assertion that a retry keeps the original order ID.',
    'Review the selectors and assertions before sending the tests to CI.')
  add(action('pipeline'),'CI pipeline','Read the failures first',
    'CI runs the scripts across browsers. AI groups the results by scenario so you can compare failures.',
    'Investigate the failed checks before making a release call.')
  return briefs.length*length
}
function showBrief(distance){
  let elapsed=0
  for(const item of briefs){
    const p=(distance-item.start)/item.length
    if(p<0)break
    if(p>=1){elapsed+=item.length;continue}
    const index=briefs.indexOf(item)
    if(brief.dataset.page!==item.page){
      brief.dataset.page=item.page
      brief.querySelector('b').textContent=item.page
      brief.querySelector('h2').textContent=item.title
      brief.querySelector('p').textContent=item.analysis
      brief.querySelector('strong').textContent=item.decision
    }
    brief.hidden=false
    const tilt=(1-ramp(p,0,.24)-ramp(p,.76,1))
    brief.style.opacity=1-Math.abs(tilt)
    brief.style.setProperty('--tilt',reduced.matches?0:tilt)
    brief.style.setProperty('--spin',(index*37+(reduced.matches?0:p*65))+'deg')
    brief.style.setProperty('--progress',p)
    return item.at
  }
  brief.hidden=true
  return distance-elapsed
}
