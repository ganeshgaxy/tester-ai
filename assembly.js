function showEvidence(t){
  const cards=get('evidence')
  cards.hidden=t<=.24||t>=.68||reduced.matches
  const draft=ramp(t,.68,.94)
  desk.classList.toggle('drafted',draft>0)
  if(draft>0){
    desk.style.setProperty('--ink',1-draft*.93)
    desk.style.setProperty('--lines',draft*.88)
    desk.style.setProperty('--trace',2400*(1-draft))
  }
  if(cards.hidden)return
  Array.from(cards.children).forEach((el,i)=>{
    const open=ramp(t,.24+i*.034,.42+i*.028)
    const close=ramp(t,.51+i*.034,.61+i*.034)
    const spread=open*(1-close),n=i-1
    const x=(w>h?n*.29:n*.08)*spread+close*(w>h ? .39 : .35)
    const y=n*(w>h ? .13 : .2)*spread
    el.style.opacity=open*(1-close)
    el.style.transform='translate(-50%,-50%) translate3d('+x*w+'px,'+y*h+'px,'+(-h*(.8*(1-spread)+.11*Math.abs(n)))+'px) rotateY('+(n*-32*spread+55*close)+'deg) rotateX('+(12*spread)+'deg) scale('+(1-.94*close)+')'
  })
}
