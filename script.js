/* ── CHARTS ── */
Chart.defaults.font.family = "'Plus Jakarta Sans', sans-serif";
Chart.defaults.color = '#c5c2ba';

const LBL = {id:'lbl',afterDatasetsDraw(chart){
  const {ctx}=chart;
  chart.data.datasets.forEach((ds,di)=>{
    chart.getDatasetMeta(di).data.forEach((el,i)=>{
      ctx.save();ctx.fillStyle='#f0eee9';
      ctx.font='700 12px "Plus Jakarta Sans",sans-serif';
      ctx.textAlign='center';ctx.fillText(ds.data[i]+'%',el.x,el.y-9);ctx.restore();
    });
  });
}};

const TIP={backgroundColor:'#1b1b28',titleColor:'#f0eee9',bodyColor:'#c5c2ba',borderColor:'rgba(255,255,255,.12)',borderWidth:1,padding:13,cornerRadius:10};
const scX={ticks:{color:'#7a7888',font:{size:11,weight:'500'}},grid:{display:false},border:{display:false}};
const scY=(max)=>({min:0,max,ticks:{color:'#5a5868',callback:v=>v+'%',font:{size:10}},grid:{color:'rgba(255,255,255,.05)'},border:{display:false}});

new Chart(document.getElementById('c1'),{type:'bar',
  data:{labels:['18–29 anos','30–49 anos','50 anos ou mais'],datasets:[{data:[69,58,57],backgroundColor:['#2dd4a8','#6c8fff','#f5b731'],borderRadius:9,borderSkipped:false,barPercentage:.5}]},
  options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false},tooltip:{...TIP,callbacks:{label:c=>` ${c.parsed.y}%`}}},scales:{x:scX,y:scY(90)}},plugins:[LBL]});

new Chart(document.getElementById('c2'),{type:'bar',
  data:{labels:['R$1–R$30','R$31–R$49','R$50–R$99','R$100+','Recusa/NS'],datasets:[
    {label:'2024',data:[33,3,17,39,8],backgroundColor:'#f5b731',borderRadius:7,borderSkipped:false,barPercentage:.42},
    {label:'2025',data:[36,3,17,37,7],backgroundColor:'#e06820',borderRadius:7,borderSkipped:false,barPercentage:.42}
  ]},
  options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false},tooltip:{...TIP,callbacks:{label:c=>`${c.dataset.label}: ${c.parsed.y}%`}}},scales:{x:scX,y:scY(52)}},plugins:[LBL]});

(()=>{
  const cvs=document.getElementById('c3'),gctx=cvs.getContext('2d');
  const grad=gctx.createLinearGradient(0,0,0,310);
  grad.addColorStop(0,'rgba(108,143,255,.22)');grad.addColorStop(1,'rgba(108,143,255,.0)');
  new Chart(cvs,{type:'line',
    data:{labels:['2023','2024','2025'],datasets:[{data:[14,15,17],borderColor:'#6c8fff',backgroundColor:grad,borderWidth:3.5,pointBackgroundColor:'#6c8fff',pointBorderColor:'#14141e',pointBorderWidth:3,pointRadius:9,pointHoverRadius:11,tension:.38,fill:true}]},
    options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false},tooltip:{...TIP,callbacks:{label:c=>` ${c.parsed.y}%`}}},scales:{x:scX,y:{min:10,max:22,ticks:{color:'#5a5868',callback:v=>v+'%',font:{size:10}},grid:{color:'rgba(255,255,255,.05)'},border:{display:false}}}},plugins:[LBL]});
})();

new Chart(document.getElementById('c4'),{type:'bar',
  data:{labels:['Problemáticos\n(≥8 pts)','Risco moderado\n(3–7 pts)','Baixo risco\n(1–2 pts)','Sem problemas\n(0 ponto)'],datasets:[
    {label:'2024',data:[10,26,28,35],backgroundColor:'#f5b731',borderRadius:7,borderSkipped:false,barPercentage:.4},
    {label:'2025',data:[11,28,29,32],backgroundColor:'#e06820',borderRadius:7,borderSkipped:false,barPercentage:.4}
  ]},
  options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false},tooltip:{...TIP,callbacks:{label:c=>`${c.dataset.label}: ${c.parsed.y}%`}}},scales:{x:{...scX,ticks:{...scX.ticks,font:{size:9,weight:'500'}}},y:scY(45)}},plugins:[LBL]});

/* ── SLIDESHOW ── */
const track=document.getElementById('track');
const slides=track.querySelectorAll('.slide');
const tabs=document.querySelectorAll('.tab-btn');
const counter=document.getElementById('counter');
let cur=0;
const total=slides.length;

function go(n){
  cur=((n%total)+total)%total;
  track.style.transform=`translateX(-${cur*100}%)`;
  tabs.forEach((b,i)=>b.classList.toggle('active',i===cur));
  counter.textContent=`${cur+1} / ${total}`;
}
document.getElementById('prev').addEventListener('click',()=>go(cur-1));
document.getElementById('next').addEventListener('click',()=>go(cur+1));
document.addEventListener('keydown',e=>{
  if(document.activeElement.tagName==='SELECT') return;
  if(e.key==='ArrowRight') go(cur+1);
  if(e.key==='ArrowLeft')  go(cur-1);
});

/* ── MOBILE MENU ── */
document.getElementById('hamburger').addEventListener('click',()=>{
  document.getElementById('mobileMenu').classList.toggle('open');
});
document.querySelectorAll('.mobile-link').forEach(l=>{
  l.addEventListener('click',()=>document.getElementById('mobileMenu').classList.remove('open'));
});

/* ── NAV ACTIVE ON SCROLL ── */
const sections=['inicio','dados','avaliador','sobre'];
const navLinks=document.querySelectorAll('.nav-link');
window.addEventListener('scroll',()=>{
  const scrollY=window.scrollY+120;
  sections.forEach((id,i)=>{
    const el=document.getElementById(id);
    if(!el) return;
    if(scrollY>=el.offsetTop) navLinks.forEach((l,j)=>l.classList.toggle('active',j===i));
  });
},{passive:true});

/* ── AVALIADOR DE RISCO — LÓGICA ── */
function avaliarRiscoAlto(P,Q,R,S){ return (P&&S)||(Q&&R); }
function contarVerdadeiros(vars){ return vars.filter(Boolean).length; }
function calcularRisco(P,Q,R,S){
  if(avaliarRiscoAlto(P,Q,R,S)) return {nivel:'high',  label:'Alto risco'};
  if(contarVerdadeiros([P,Q,R,S])>=2) return {nivel:'medium',label:'Atenção'};
  return {nivel:'low',label:'Baixo risco'};
}

function lerValores(userId){
  const ler=v=>{ const el=document.querySelector(`select[data-user="${userId}"][data-var="${v}"]`); return el?el.value==='V':false; };
  return {P:ler('p'),Q:ler('q'),R:ler('r'),S:ler('s')};
}

function renderResultado(userId,res){
  const cell=document.getElementById(`result-${userId}`);
  if(!cell) return;
  const dot=`<span class="rdot ${res.nivel}" style="display:inline-block"></span>`;
  cell.innerHTML=`<span class="result-badge ${res.nivel}">${dot} ${res.label}</span>`;
}

function syncSelect(sel){ sel.className='var-select '+(sel.value==='V'?'true':'false'); }

function calcularTodos(){
  ['a','b','c'].forEach(uid=>{
    const {P,Q,R,S}=lerValores(uid);
    renderResultado(uid,calcularRisco(P,Q,R,S));
  });
}

/* ── TABELA VERDADE GERADA DINAMICAMENTE ── */
function gerarTabela(){
  const tbody=document.getElementById('tvBody');
  if(!tbody) return;
  let html='',row=0;
  for(let p=0;p<=1;p++) for(let q=0;q<=1;q++) for(let r=0;r<=1;r++) for(let s=0;s<=1;s++){
    row++;
    const P=Boolean(p),Q=Boolean(q),R=Boolean(r),S=Boolean(s);
    const pAndS=P&&S, qAndR=Q&&R;
    const res=calcularRisco(P,Q,R,S);
    const t=v=>v?'<td class="tv-t">V</td>':'<td class="tv-f">F</td>';
    const rc=res.nivel==='high'?'res-high':res.nivel==='medium'?'res-medium':'res-low';
    const hi=res.nivel==='high'?'hi-row':'';
    html+=`<tr class="${hi}">
      <td>${String(row).padStart(2,'0')}</td>
      ${t(P)}${t(Q)}${t(R)}${t(S)}
      ${t(pAndS)}${t(qAndR)}
      <td class="${rc}">${res.nivel==='high'?'Verdadeiro':'Falso'}</td>
      <td><span class="result-badge ${res.nivel}" style="font-size:.75rem;padding:4px 10px">
        <span class="rdot ${res.nivel}" style="display:inline-block;width:6px;height:6px"></span>
        ${res.label}
      </span></td>
    </tr>`;
  }
  tbody.innerHTML=html;
}

document.addEventListener('DOMContentLoaded',()=>{
  gerarTabela();
  document.querySelectorAll('.var-select').forEach(syncSelect);
});

const imgs = [
  "imgs/betfree_home_400x300_1.png",
  "imgs/betfree_liga_400x300.png",
  "imgs/betfree_quiz_400x300_1.png"
  
];

let imgAtual = 0;
const imgEl = document.querySelector('.IMGJogo');

document.querySelector('.PassarParaEsquerdaImgJogo').addEventListener('click', () => {
  imgAtual = (imgAtual + 1) % imgs.length;
  imgEl.src = imgs[imgAtual];
});

document.querySelector('.PassarParaDireitaImgJogo').addEventListener('click', () => {
  imgAtual = (imgAtual - 1 + imgs.length) % imgs.length;
  imgEl.src = imgs[imgAtual];
});