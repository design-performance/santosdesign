var soltar=function(){};
(function(){
const reduz=matchMedia('(prefers-reduced-motion: reduce)').matches;
const intro=document.getElementById('intro');
const jaViu=(()=>{try{return sessionStorage.getItem('js-intro')}catch(e){return null}})();
let acabou=false, timers=[];
const T=(f,ms)=>timers.push(setTimeout(f,ms));

function fim(){
  if(acabou) return; acabou=true; timers.forEach(clearTimeout);
  try{sessionStorage.setItem('js-intro','1')}catch(e){}
  intro.classList.add('abre');
  document.body.classList.remove('preso');
  setTimeout(()=>{intro.style.display='none'},950); window.__depoisIntro&&window.__depoisIntro();
  setTimeout(()=>soltar(),250);
}
if(reduz||jaViu){intro.style.display='none';document.body.classList.remove('preso');addEventListener('load',()=>{soltar();window.__depoisIntro&&window.__depoisIntro()});return iniciaFisica();}

document.getElementById('pular').addEventListener('click',fim);
addEventListener('keydown',e=>{if(e.key==='Escape'||e.key==='Enter')fim()});

// 1) grade + log + contador
requestAnimationFrame(()=>intro.classList.add('grid'));
const linhas=[...document.querySelectorAll('#log div')];
linhas.forEach((l,i)=>{T(()=>l.classList.add('on'),150+i*380);T(()=>l.classList.add('ok'),400+i*380)});
const conta=document.getElementById('conta'), barra=document.getElementById('barra');
const D=1700, t0=performance.now();
(function passo(t){
  if(acabou) return;
  const p=Math.min((t-t0)/D,1), e=1-Math.pow(1-p,3), n=Math.round(e*100);
  conta.textContent=String(n).padStart(3,'0'); barra.style.transform='scaleX('+e+')';
  if(p<1) requestAnimationFrame(passo); else conta.classList.add('cheio');
})(t0);
// 2) a frase: esqueleto, depois preenchida
const ws=[...document.querySelectorAll('#frase span')];
T(()=>{document.getElementById('log').style.opacity=0;conta.style.opacity=.15},1750);
ws.forEach((w,i)=>T(()=>w.classList.add('ver'),1800+i*70));
ws.forEach((w,i)=>T(()=>w.classList.add('cheio'),2250+i*90));
// 3) abre a cortina
T(fim,3150);
iniciaFisica();
})();

function iniciaFisica(){
  const palco=document.getElementById('palco');
  const cards=[...palco.querySelectorAll('.card')];
  const cursor=document.getElementById('cursor');
  function pronto(){
    if(!window.Matter){return setTimeout(pronto,60)}
    const {Engine,Bodies,Body,Composite,Constraint,Sleeping}=Matter;
    const engine=Engine.create({enableSleeping:true}); engine.gravity.y=1.1;
    let W=palco.clientWidth,H=palco.clientHeight,paredes=[];
    const mob=W<700, base=mob?Math.min(W*.4,160):Math.min(Math.max(W*.19,230),320);
    const itens=cards.map((el,i)=>{
      const w=Math.round(base*(+el.dataset.w||1)), h=Math.round(w*.78);
      el.style.setProperty('--w',w+'px'); el.style.setProperty('--h',h+'px');
      const x=W*(.18+.16*i)+(Math.random()*40-20), y=-h-i*160;
      const b=Bodies.rectangle(x,y,w,h,{chamfer:{radius:16},restitution:.25,friction:.4,frictionAir:.012,density:.0016});
      Body.setAngle(b,(Math.random()-.5)*.5);
      return {el,b,w,h};
    });
    function montaParedes(){
      Composite.remove(engine.world,paredes);
      W=palco.clientWidth;H=palco.clientHeight;const g=200;
      paredes=[Bodies.rectangle(W/2,H+g/2,W*3,g,{isStatic:true}),Bodies.rectangle(-g/2,H/2-2000,g,H*2+4000,{isStatic:true}),Bodies.rectangle(W+g/2,H/2-2000,g,H*2+4000,{isStatic:true})];
      Composite.add(engine.world,paredes);
    }
    montaParedes(); addEventListener('resize',()=>{montaParedes();itens.forEach(i=>Sleeping.set(i.b,false))});
    let soltou=false;
    soltar=function(){ if(soltou) return; soltou=true; itens.forEach((it,i)=>setTimeout(()=>{Composite.add(engine.world,it.b);it.el.classList.add('solto')},i*140)); };
    if(document.body.classList.contains('preso')===false && document.getElementById('intro').style.display==='none') soltar();
    // arrastar só pelos cards: a página continua rolando no celular
    let arrasto=null;
    itens.forEach(it=>{
      it.el.addEventListener('pointerdown',e=>{
        e.preventDefault(); it.el.setPointerCapture?.(e.pointerId);
        const r=palco.getBoundingClientRect(), px=e.clientX-r.left, py=e.clientY-r.top;
        Sleeping.set(it.b,false);
        const c=Constraint.create({pointA:{x:px,y:py},bodyB:it.b,pointB:{x:px-it.b.position.x,y:py-it.b.position.y},stiffness:.2,damping:.1,length:0});
        Composite.add(engine.world,c);
        arrasto={it,c,x0:e.clientX,y0:e.clientY,t0:performance.now(),moveu:false};
      });
      it.el.addEventListener('click',e=>e.preventDefault());
      it.el.addEventListener('pointerenter',()=>cursor.classList.add('on'));
      it.el.addEventListener('pointerleave',()=>cursor.classList.remove('on'));
      it.el.addEventListener('keydown',e=>{if(e.key==='Enter')location.href=it.el.href});
    });
    addEventListener('pointermove',e=>{
      cursor.style.translate=e.clientX+'px '+e.clientY+'px';
      if(!arrasto) return;
      const r=palco.getBoundingClientRect();
      arrasto.c.pointA={x:e.clientX-r.left,y:e.clientY-r.top};
      if(Math.hypot(e.clientX-arrasto.x0,e.clientY-arrasto.y0)>6){arrasto.moveu=true;cursor.textContent='jogar'}
    });
    const solta=e=>{
      if(!arrasto) return;
      Composite.remove(engine.world,arrasto.c);
      const clique=!arrasto.moveu&&performance.now()-arrasto.t0<350;
      const href=arrasto.it.el.href; arrasto=null; cursor.textContent='abrir'; if(!e.target.closest||!e.target.closest('.card')) cursor.classList.remove('on');
      if(clique) location.href=href;
    };
    addEventListener('pointerup',solta); addEventListener('pointercancel',solta);
    // laço: só roda com o palco na tela
    let visivel=true;
    window.__palcoVisivel=v=>{visivel=v};
    let ult=performance.now();
    (function laco(t){
      const dt=Math.min(t-ult,32); ult=t;
      if(visivel){ Engine.update(engine,dt);
        for(const it of itens){const p=it.b.position; it.el.style.transform='translate('+(p.x-it.w/2)+'px,'+(p.y-it.h/2)+'px) rotate('+it.b.angle+'rad)';}
      }
      requestAnimationFrame(laco);
    })(ult);
  }
  pronto();
}


(function(){
const reduz=matchMedia('(prefers-reduced-motion: reduce)').matches;
const cenas=[...document.querySelectorAll('.cena')];
const N=cenas.length;
let atual=0, passo=cenas.map(()=>0), trava=false, mexeu=false;
const qtd=i=>+(cenas[i].dataset.passos||1);
// ---- trabalho
const lis=[...document.querySelectorAll('#trab-lista li')];
const $=id=>document.getElementById(id);
function trab(i){
  const t=TRAB[i]; lis.forEach((l,k)=>l.classList.toggle('on',k===i));
  $('trab-url').textContent=t[1].replace(/^https?:\/\//,'').replace(/^\//,'joandersantos.com.br/');
  $('trab-tela').style.setProperty('--cor',t[5]);
  $('trab-img').classList.toggle('on',i===0);
  $('trab-ini').textContent=i===0?'':t[0].split(' ').map(w=>w[0]).join('').slice(0,2);
  $('trab-tipo').textContent=String(i+1).padStart(2,'0')+' · '+t[2];
  $('trab-nome').textContent=t[0]; $('trab-desc').textContent=t[3];
  $('trab-abrir').href=t[1];
  const c=$('trab-caso'); if(t[4]){c.href=t[4];c.style.display=''}else c.style.display='none';
}
lis.forEach((l,i)=>{l.tabIndex=0;l.addEventListener('click',()=>{passo[1]=i;trab(i);hud()});l.addEventListener('keydown',e=>{if(e.key==='Enter'){passo[1]=i;trab(i);hud()}})});
trab(0);
// ---- produtos
const prods=[...document.querySelectorAll('.prod')];
function prod(i){prods.forEach((p,k)=>p.classList.toggle('on',k<=i))}
function render(c){ if(c===1) trab(passo[1]); if(c===2) prod(passo[2]); }
// ---- HUD
const ind=$('indice'), big=document.querySelector('#bigno span');
cenas.forEach((c,i)=>{const b=document.createElement('button');b.type='button';b.innerHTML='<span>'+String(i).padStart(2,'0')+' '+c.dataset.nome+'</span><i></i>';b.addEventListener('click',()=>ir(i,0));ind.appendChild(b)});
function hud(){
  [...ind.children].forEach((b,i)=>b.classList.toggle('on',i===atual));
  $('rot').textContent=String(atual).padStart(2,'0')+' / '+String(N-1).padStart(2,'0')+' · '+cenas[atual].dataset.nome+(qtd(atual)>1?'  ('+(passo[atual]+1)+'/'+qtd(atual)+')':'');
  const tot=(atual+(qtd(atual)>1?passo[atual]/qtd(atual):0))/(N-1); $('prog').style.width=(Math.min(tot,1)*100)+'%';
  $('dicarola').style.opacity=mexeu||atual===N-1?0:1;
  document.querySelector('meta[name=theme-color]').content=getComputedStyle(cenas[atual]).backgroundColor;
}
function trocaNumero(n,dir){
  big.style.transition='none';big.style.transform='translateY(0)';
  big.style.transition='transform .45s cubic-bezier(.77,0,.18,1)';big.style.transform='translateY('+(dir>0?'-110%':'110%')+')';
  setTimeout(()=>{big.style.transition='none';big.textContent=String(n).padStart(2,'0');big.style.transform='translateY('+(dir>0?'110%':'-110%')+')';big.offsetHeight;big.style.transition='transform .55s cubic-bezier(.16,1,.3,1)';big.style.transform='translateY(0)'},450);
}
function ir(i,p,dir){
  if(i<0||i>=N||trava) return;
  if(i===atual){ if(p!=null&&p!==passo[i]){passo[i]=p;render(i);hud()} return; }
  dir=dir||(i>atual?1:-1); trava=true; mexeu=true;
  const de=cenas[atual], para=cenas[i];
  passo[i]=p==null?0:p; render(i);
  de.classList.remove('ativa'); de.classList.add('saindo'); if(dir<0) de.classList.add('volta');
  if(dir<0){para.classList.add('entra-cima'); para.offsetHeight; para.classList.remove('entra-cima');}
  para.classList.add('ativa');
  window.__palcoVisivel&&window.__palcoVisivel(i===0||atual===0);
  trocaNumero(i,dir); const ant=atual; atual=i; hud();
  history.replaceState(null,'','#'+para.id);
  setTimeout(()=>{de.classList.remove('saindo','volta'); if(i!==0) window.__palcoVisivel&&window.__palcoVisivel(false); trava=false;},1050);
}
function prox(){ if(trava||document.body.classList.contains('preso')) return; mexeu=true;
  if(passo[atual]<qtd(atual)-1){passo[atual]++;render(atual);hud();trava=true;setTimeout(()=>trava=false,600);return}
  ir(atual+1,0,1);
}
function ant(){ if(trava||document.body.classList.contains('preso')) return; mexeu=true;
  if(passo[atual]>0){passo[atual]--;render(atual);hud();trava=true;setTimeout(()=>trava=false,600);return}
  if(atual>0) ir(atual-1,qtd(atual-1)-1,-1);
}
// ---- liga o modo cenas
function liga(){
  if(reduz){ prod(2); return; }
  document.body.classList.add('cenas');
  const alvo=cenas.findIndex(c=>'#'+c.id===location.hash);
  cenas[0].classList.add('ativa'); hud();
  if(alvo>0) setTimeout(()=>ir(alvo,0,1),200);
  let acc=0, t=0;
  addEventListener('wheel',e=>{
    e.preventDefault(); if(trava){acc=0;return}
    const now=performance.now(); if(now-t>220) acc=0; t=now; acc+=e.deltaY;
    if(acc>40){acc=0;prox()} else if(acc<-40){acc=0;ant()}
  },{passive:false});
  let y0=null, x0=0, naCarta=false;
  addEventListener('touchstart',e=>{const t=e.touches[0];y0=t.clientY;x0=t.clientX;naCarta=!!e.target.closest('.card')},{passive:true});
  addEventListener('touchmove',e=>{if(!naCarta)e.preventDefault()},{passive:false});
  addEventListener('touchend',e=>{if(y0==null||naCarta){y0=null;return}const t=e.changedTouches[0],dy=y0-t.clientY,dx=x0-t.clientX;y0=null;
    if(Math.abs(dy)>45&&Math.abs(dy)>Math.abs(dx)){dy>0?prox():ant()}});
  addEventListener('keydown',e=>{
    if(document.getElementById('intro').style.display!=='none') return;
    if(['ArrowDown','PageDown',' '].includes(e.key)){e.preventDefault();prox()}
    if(['ArrowUp','PageUp'].includes(e.key)){e.preventDefault();ant()}
    if(e.key==='Home'){ir(0,0,-1)} if(e.key==='End'){ir(N-1,0,1)}
  });
}
document.querySelectorAll('[data-ir]').forEach(a=>a.addEventListener('click',e=>{if(!document.body.classList.contains('cenas'))return;e.preventDefault();ir(+a.dataset.ir,0)}));
liga();
})();
