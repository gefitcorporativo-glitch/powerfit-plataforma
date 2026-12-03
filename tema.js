/* ============================================================
   TEMA CLARO / ESCURO (etapa 1: Hub e Campanhas)
   A escolha fica salva neste computador (localStorage 'pf_tema').
   No tema claro, o menu lateral e a barra do topo continuam escuros.
   ============================================================ */
(function(){
const CHAVE='pf_tema';
let tema='escuro';
try{tema=localStorage.getItem(CHAVE)||'escuro'}catch(e){}
const raiz=document.documentElement;
raiz.dataset.tema=tema;

// Cores usadas nos gráficos (Hub): grade e barras neutras
window.temaClaro=()=>raiz.dataset.tema==='claro';
window.pfCor=function(k){
  const c=temaClaro();
  return ({grade:c?'rgba(0,0,0,.06)':'rgba(255,255,255,.04)',neutro:c?'rgba(0,0,0,.12)':'rgba(255,255,255,.12)'})[k]||'#999';
};

const ESCURO_HUB='--bg:#0A0A0A;--s1:#111111;--s2:#1A1A1A;--s3:#242424;--bd:rgba(255,255,255,0.07);--bdo:rgba(230,169,43,0.28);--tx:#fff;--tm:rgba(255,255,255,0.68);--td:rgba(255,255,255,0.38);--or:#E6A92B;';
const ESCURO_CAMP='--fundo:#0A0A0A;--fundo2:#111111;--fundo3:#1A1A1A;--texto:#E8E4DC;--texto2:#9A9488;--borda:rgba(232,228,220,.08);--laranja:#E6A92B;';
const st=document.createElement('style');st.id='tema-css';st.textContent=`
html[data-tema=claro]{
  --bg:#F2F0EB;--s1:#FFFFFF;--s2:#F5F3EF;--s3:#E9E6E0;--bd:rgba(25,22,18,.11);--bdo:rgba(196,138,22,.40);
  --tx:#1C1A17;--tm:rgba(28,26,23,.74);--td:rgba(28,26,23,.50);--or:#C48A16;--or-d:rgba(196,138,22,.12);--or-m:rgba(196,138,22,.30);
  --gr:#16A34A;--re:#DC2626;--am:#D97706;
  --fundo:#F2F0EB;--fundo2:#FFFFFF;--fundo3:#F7F5F1;--texto:#1C1A17;--texto2:#6A645A;--borda:rgba(25,22,18,.12);
  --verde:#1E9A5E;--vermelho:#D23F3F;--azul:#2F7FC0;--roxo:#8B4FD0;
  color-scheme:light;
}
/* Menu lateral e barra do topo continuam escuros */
html[data-tema=claro] .tabs,html[data-tema=claro] .topbar{${ESCURO_HUB}color:#fff}
html[data-tema=claro] header.top{${ESCURO_CAMP}color:#E8E4DC}
/* Quadros que tinham fundo escuro fixo */
html[data-tema=claro] [style*="linear-gradient(135deg,#1a0a00"],html[data-tema=claro] [style*="linear-gradient(135deg,#001a00"]{background:var(--s1)!important}
html[data-tema=claro] [style*="color:rgba(255,255,255"]{color:var(--tm)!important}
html[data-tema=claro] .modal-ov{background:rgba(30,26,20,.45)}
/* Botão de tema */
.tema-btn{background:transparent;border:1px solid rgba(255,255,255,.14);color:rgba(255,255,255,.75);border-radius:7px;padding:5px 10px;font-size:12.5px;cursor:pointer;font-family:inherit;white-space:nowrap}
.tema-btn:hover{color:#fff;border-color:rgba(255,255,255,.3)}
`;
(document.head||raiz).appendChild(st);

window.alternarTema=function(){
  tema=temaClaro()?'escuro':'claro';raiz.dataset.tema=tema;
  try{localStorage.setItem(CHAVE,tema)}catch(e){}
  document.querySelectorAll('.tema-btn').forEach(b=>b.innerHTML=rotulo());
  // Card aberto: redesenha com as cores do tema
  const m=document.getElementById('m-card');
  if(m&&m.classList.contains('open')&&typeof renderCardModalBody==='function')renderCardModalBody();
};
const rotulo=()=>temaClaro()?'🌙 Tema escuro':'☀️ Tema claro';
function botao(){
  if(document.querySelector('.tema-btn'))return;
  const alvo=document.querySelector('.topbar-r')||document.querySelector('header.top .user-chip');
  if(!alvo)return;
  const b=document.createElement('button');b.type='button';b.className='tema-btn';b.title='Trocar entre tema claro e escuro';b.innerHTML=rotulo();b.onclick=alternarTema;
  alvo.insertBefore(b,alvo.firstChild);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',botao);else botao();
})();
