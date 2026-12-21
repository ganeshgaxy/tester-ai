const foldCanvas=get('minimize'),evidence=get('evidence'),light=get('desktopLight')
const windowFrames={}
function prepareWindows(){
  if(reduced.matches)return
  const shape=w/h>1.5?'wide':w/h>1?'tablet':'phone'
  if(windowFrames.shape===shape)return
  windowFrames.shape=shape
  for(const name of ['qa','jira']){
    const image=new Image()
    image.onload=()=>{if(scrollY>closingStart)update()}
    image.src='assets/window-'+name+'-'+shape+'.jpg'
    windowFrames[name]=image
  }
}

// Bend each horizontal band into the Dock. The base narrows first,
// then the top edge follows along the same curve.
function foldWindow(image,target,p){
  const ratio=Math.min(devicePixelRatio,2.5,Math.sqrt(8400000/(w*h)))
  const W=Math.round(w*ratio),H=Math.round(h*ratio)
  if(foldCanvas.width!==W||foldCanvas.height!==H){
    foldCanvas.width=W;foldCanvas.height=H
  }
  const ctx=foldCanvas.getContext('2d')
  ctx.clearRect(0,0,W,H)
  const rect=target.getBoundingClientRect()
  const x=(rect.left+rect.width/2)*ratio,y=(rect.top+rect.height/2)*ratio
  const pinch=ramp(p,0,.62),pull=ramp(p,.23,1)
  const top=pull*y,bottom=mix(H,y,pinch)
  const height=Math.max(1,bottom-top)
  const stride=Math.max(1,Math.floor(H/960))
  for(let row=0;row<height;row+=stride){
    const frac=row/height
    const curve=pinch*ramp((top+row)/y,.03,1)
    const span=mix(W,rect.width*ratio*.55,curve)
    const left=(x-rect.width*ratio*.275)*curve
    const band=Math.min(stride,height-row)
    ctx.drawImage(image,0,frac*image.height,image.width,band/height*image.height,left,top+row,span,band+.6)
  }
  foldCanvas.style.opacity=1-ramp(p,.83,1)
}
function showEvidence(t){
  evidence.hidden=t<=.27||t>=.706
  if(evidence.hidden)return
  const phone=w/h<.94,motion=!reduced.matches
  const unit=Math.min(w/(phone?425:1420),h/(phone?905:820))
  const enter=ramp(t,.27,.335),exit=ramp(t,.633,.706)
  const spread=motion?ramp(t,.303,.405)*(1-ramp(t,.608,.695)):1
  const focus=motion?ramp(t,.45,.53)*(1-ramp(t,.595,.655)):0
  evidence.style.setProperty('--co',unit+'px')
  evidence.style.setProperty('--coDrift',t*70+'%')
  evidence.style.opacity=enter*(1-exit)
  const stack=evidence.querySelector('.coStack')
  stack.style.transform='rotateX('+(motion?4:0)+'deg) rotateY('+(motion?-9:0)+'deg) rotateZ('+(motion?-2:0)+'deg) scale('+(phone ? .66 : 1)+')'
  evidence.querySelector('.coGuides').style.opacity=spread
  Array.from(stack.children).forEach((el,i)=>{
    const n=i-1,lift=i===2?focus:0
    const reveal=motion?ramp(t,.295+i*.019,.349+i*.019):1
    el.style.opacity=reveal*(1-exit)*(i===2?1:1-.38*focus)
    const dx=n*(phone?1:5)*spread-lift*(phone?0:6)
    const z=(n*36*spread+lift*80-280*(1-spread))*unit
    el.style.transform='translate3d('+dx+'%,'+(n*117*spread-lift*4)+'%,'+z+'px) rotateY('+(lift*9)+'deg)'
  })
}
function resetClosing(){
  foldCanvas.hidden=evidence.hidden=light.hidden=true
  dock.classList.remove('closing')
  desk.classList.remove('drafted')
}
function closeWalkthrough(t){
  const motion=!reduced.matches
  const app=ramp(t,.038,.129),browser=ramp(t,.163,.252)
  const back=ramp(t,.673,.89),reveal=ramp(t,.903,.99)
  const dockLevel=motion?ramp(t,0,.04)*(1-ramp(t,.25,.3)):0
  dock.classList.toggle('closing',dockLevel>0)
  dock.style.opacity=dockLevel
  dock.style.transform='translate(-50%,'+((1-dockLevel)*125)+'%)'
  get('launch').firstElementChild.style.opacity=0
  get('launch').style.transform='scale('+(1+.18*Math.sin(Math.PI*app))+')'
  const first=app<1
  const p=first?app:browser
  const image=first?windowFrames.qa:windowFrames.jira
  const folding=motion&&p>0&&p<1&&image?.naturalWidth>0
  foldCanvas.hidden=!folding
  camera.style.opacity=first&&folding?0:1-app
  browserFrame.style.opacity=!first&&folding?0:1-browser
  if(folding)foldWindow(image,first?get('launch'):dock.children[1],p)

  // Keep the wallpaper attached to the display while the camera backs away.
  const factor=motion?mix(Math.max(w/.54,h/.294)/deskWidth,1,back):1
  const width=deskWidth*factor
  const center=mix(w/2,w*(w<=h ? .42 : .5)-deskWidth*.0155,motion?back:1)
  // The display sits above the photo's midpoint. Begin centered on the glass.
  desk.style.transform=`translate(${center-width*.4845}px,${h/2-width*mix(.2195,.2813,motion?back:1)}px) scale(${factor})`
  desk.style.opacity=1
  light.hidden=t<=.15||t>=.88
  light.style.opacity=1-ramp(t,.67,.88)
  showEvidence(t)
  const draft=ramp(t,.875,1)
  desk.classList.toggle('drafted',draft>0)
  desk.style.setProperty('--ink',1-draft*.93)
  desk.style.setProperty('--lines',draft*.88)
  desk.style.setProperty('--trace',2400*(1-draft))
  const signature=get('signature')
  signature.inert=reveal<.75
  signature.style.opacity=reveal
  signature.style.transform=motion?`translateY(${(1-reveal)*5}%)`:'none'
}
