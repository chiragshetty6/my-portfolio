const byId = id => document.getElementById(id)
const root = document.documentElement
function updateLabel(){
  byId('theme').setAttribute('aria-label',root.dataset.theme==='light'?'Switch to dark mode':'Switch to light mode')
}
updateLabel()
byId('theme').onclick=()=>{
  root.dataset.theme=root.dataset.theme==='light'?'dark':'light'
  try{ localStorage.setItem('chirag-theme',root.dataset.theme) }catch{}
  updateLabel()
}

// Local sample attendance. Nothing is sent to a server.
const bars = document.querySelector('.bars')
let visits=42
for(const count of [20,32,28,41,35,43,37,51,45,57,41,53,48,visits]){
  const bar=document.createElement('span')
  bar.style.height=count*1.5+'%'
  bars.append(bar)
}
byId('check').onclick=()=>{
  visits=visits===60?42:visits+1
  byId('visits').textContent=visits
  byId('attendance').textContent=visits+' check-ins today'
  byId('check').textContent=visits===60?'Reset':'+ Check in'
  bars.lastChild.style.height=visits*1.5+'%'
}

// Exercise the same scenarios against a small in-memory storefront.
const login = code => code==='demo'
const cart=[]
const cases=[
  ['Valid login',()=>login('demo')],
  ['Invalid login',()=>!login('incorrect')],
  ['Sort Z to A',()=>['Bag','Jacket','Cap'].sort().reverse().join()==='Jacket,Cap,Bag'],
  ['Add to cart',()=>{cart.push('Backpack');return cart.length===1 && cart[0]==='Backpack'}]
]
const rows=cases.map(([name])=>{
  const row=document.createElement('div')
  row.textContent=name
  const result=document.createElement('span')
  result.textContent='—'
  row.append(result)
  byId('checks').append(row)
  return result
})
byId('run').onclick=async()=>{
  byId('run').disabled=true
  cart.length=0
  let passed=0
  rows.forEach(r=>r.textContent='—')
  for(const [i,[name,test]] of cases.entries()){
    byId('report').textContent='Checking '+(i+1)+' of 4'
    rows[i].textContent='…'
    await new Promise(done=>setTimeout(done,360))
    const ok=test()
    rows[i].textContent=ok?'✓ PASS':'FAIL'
    if(ok)passed++
  }
  byId('report').textContent=passed+' of 4 passed'
  byId('run').disabled=false
}
