/* Joander Santos · v4 "foco" */
(function(){
'use strict';
var $=function(s,c){return (c||document).querySelector(s)};
var $$=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};
var RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
var CEL=matchMedia('(max-width: 1000px)');
var raiz=document.documentElement;

/* ---------- pausar movimento (vale para tudo que anda sozinho) ---------- */
var pausado=false, autos=[];
try{pausado=localStorage.getItem('js-pausa')==='1'}catch(e){}
var btnP=$('#pausar');
function aplicarPausa(){
  raiz.classList.toggle('pausado',pausado);
  btnP.setAttribute('aria-pressed',pausado);
  $('.txt',btnP).textContent=pausado?'Movimento pausado':'Pausar movimento';
  $('.ico',btnP).textContent=pausado?'▶':'❚❚';
  btnP.setAttribute('aria-label',pausado?'Retomar movimento':'Pausar movimento');
  autos.forEach(function(t){ if(t&&t.paused) t.paused(pausado) });
}
btnP.addEventListener('click',function(){ pausado=!pausado; try{localStorage.setItem('js-pausa',pausado?'1':'0')}catch(e){} aplicarPausa(); });
aplicarPausa();

/* ---------- barra de progresso e seção atual ---------- */
var barra=$('#barra-prog i'), pedido=false;
function prog(){ pedido=false; var h=document.documentElement.scrollHeight-innerHeight; barra.style.transform='scaleX('+(h>0?scrollY/h:0)+')'; }
addEventListener('scroll',function(){ if(!pedido){pedido=true;requestAnimationFrame(prog)} },{passive:true});
prog();
var links=$$('#topo nav a');
if('IntersectionObserver' in window){
  var io=new IntersectionObserver(function(es){
    es.forEach(function(e){ if(e.isIntersecting){ links.forEach(function(a){ if(a.getAttribute('href')==='#'+e.target.id) a.setAttribute('aria-current','true'); else a.removeAttribute('aria-current'); }); } });
  },{rootMargin:'-45% 0px -50% 0px'});
  $$('main > section').forEach(function(s){io.observe(s)});
}

/* ---------- moldura que se adapta (Unimed) ---------- */
var resp=$('[data-resp]'), ap=$('.aparelho',resp), largura=$('.largura',resp);
var PX={desk:'1440 px',tab:'834 px',cel:'390 px'}, pan=null, auto=null;
function ver(t,manual){
  if(manual&&auto){auto.kill();auto=null}
  ap.dataset.tela=t;
  $$('img',ap).forEach(function(im){im.classList.toggle('on',im.dataset.t===t)});
  $$('.resp-tabs button',resp).forEach(function(b){b.setAttribute('aria-pressed',b.dataset.ver===t)});
  largura.textContent=PX[t];
  if(pan){pan.kill();pan=null}
  var im=$('img[data-t="'+t+'"]',ap);
  if(window.gsap){ gsap.set(im,{y:0});
    if(false) setTimeout(function(){ var d=im.offsetHeight-ap.clientHeight; if(d>10) pan=gsap.to(im,{y:-Math.min(d,im.offsetHeight*.5),duration:4,ease:'sine.inOut',yoyo:true,repeat:1,delay:.4}); },950);
  }
}
$$('.resp-tabs button',resp).forEach(function(b){b.addEventListener('click',function(){ver(b.dataset.ver,true)})});

/* ---------- RAIO-X: uma lente que mostra como a página é feita por dentro ---------- */
var modo='estrutura', tudo=false, regioes=[];
function criarRaiox(R){
  var L=document.createElement('div');
  L.className=(R.dataset.raiox==='heroi'?R.className.replace(/\braiox\b/,''):'')+' camada-rx';
  L.setAttribute('aria-hidden','true'); L.setAttribute('inert','');
  Array.prototype.slice.call(R.children).forEach(function(ch){ L.appendChild(ch.cloneNode(true)); });
  $$('[id]',L).forEach(function(e){e.removeAttribute('id')});
  $$('a,button',L).forEach(function(e){e.setAttribute('tabindex','-1')});
  R.appendChild(L);
  var lente=document.createElement('div'); lente.className='lente'; lente.setAttribute('aria-hidden','true');
  lente.innerHTML='<span class="rot">Raio-X · Estrutura</span>'; R.appendChild(lente);
  var st={R:R,L:L,lente:lente,x:-999,y:-999,cr:0,dentro:false,auto:true,visivel:false,heroi:R.dataset.raiox==='heroi'};
  R.addEventListener('pointermove',function(e){
    if(e.pointerType!=='mouse') return;
    var b=R.getBoundingClientRect(); st.x=e.clientX-b.left; st.y=e.clientY-b.top; st.dentro=true; st.auto=false;
  });
  R.addEventListener('pointerleave',function(e){ if(e.pointerType==='mouse') st.dentro=false; });
  R.addEventListener('pointerdown',function(e){
    if(e.pointerType==='mouse') return;
    var b=R.getBoundingClientRect(); st.x=e.clientX-b.left; st.y=e.clientY-b.top; st.dentro=true; st.auto=false;
  });
  R.addEventListener('click',function(e){
    if(e.target.closest('a,button')) return;
    if(matchMedia('(hover: hover)').matches) trocarModo(modo==='estrutura'?'codigo':'estrutura');
  });
  if('IntersectionObserver' in window) new IntersectionObserver(function(es){st.visivel=es[0].isIntersecting}).observe(R); else st.visivel=true;
  regioes.push(st);
}
function trocarModo(m){
  modo=m;
  regioes.forEach(function(st){
    st.L.classList.toggle('codigo',m==='codigo'); st.R.classList.toggle('codigo-on',m==='codigo');
    $('.rot',st.lente).textContent='Raio-X · '+(m==='codigo'?'Código':'Estrutura');
  });
  $$('.camadas button').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.modo===m)});
}
$$('[data-raiox]').forEach(criarRaiox);
/* anotações presas no corpo: converte o ponto da foto para a tela, respeitando object-fit e object-position */
function posAnot(){
  $$('.retrato.fundo').forEach(function(fig){
    var img=$('img',fig); if(!img) return;
    var cw=fig.clientWidth, ch=fig.clientHeight, iw=+img.getAttribute('width'), ih=+img.getAttribute('height');
    var s=Math.max(cw/iw,ch/ih), rw=iw*s, rh=ih*s;
    var op=getComputedStyle(img).objectPosition.split(' '), px=parseFloat(op[0])/100, py=parseFloat(op[1]||'50%')/100;
    var ox=(cw-rw)*px, oy=(ch-rh)*py;
    var fb=fig.getBoundingClientRect(), txt=$('.heroi-in',fig.parentNode), tb=txt?txt.getBoundingClientRect():null;
    $$('.anot li',fig).forEach(function(li){
      var x=ox+(+li.dataset.ix)*rw, y=oy+(+li.dataset.iy)*rh;
      var dentroTxt=tb&&x>tb.left-fb.left-20&&x<tb.right-fb.left+20&&y>tb.top-fb.top-20&&y<tb.bottom-fb.top+20;
      var fora=x<12||x>cw-12||y<70||y>ch-24;
      li.hidden=!!(fora||dentroTxt);
      li.style.left=x.toFixed(1)+'px'; li.style.top=y.toFixed(1)+'px';
      li.classList.toggle('esq',x>cw-240);
    });
  });
}
posAnot(); addEventListener('resize',posAnot); addEventListener('load',posAnot);
$$('.retrato.fundo img').forEach(function(i){ if(!i.complete) i.addEventListener('load',posAnot); });
$$('.camadas button').forEach(function(b){b.addEventListener('click',function(){trocarModo(b.dataset.modo)})});
var btnTudo=$('#rx-tudo');
if(btnTudo) btnTudo.addEventListener('click',function(){
  tudo=!tudo; btnTudo.setAttribute('aria-pressed',tudo); btnTudo.textContent=tudo?'Voltar à superfície':'Ver tudo por dentro';
  regioes.forEach(function(st){st.R.classList.toggle('tudo',tudo)});
});
var tRx=0, ultRx=0, inicioRx=performance.now();
function loopRx(agora){
  var dt=Math.min(50,agora-(ultRx||agora))/1000; ultRx=agora;
  var anda=!RM&&!raiz.classList.contains('pausado');
  if(anda) tRx+=dt;
  regioes.forEach(function(st){
    if(!st.visivel) return;
    var w=st.R.clientWidth, h=st.R.clientHeight;
    var r=st.heroi?Math.max(90,Math.min(190,w*.16)):Math.max(90,Math.min(170,w*.2));
    var pronto=!st.heroi||agora-inicioRx>3000;
    if(st.auto&&pronto){
      if(st.heroi){ st.x=w*(.66+.2*Math.sin(tRx*.45)); st.y=h*(.48+.3*Math.sin(tRx*.7)); if(w<700){st.x=w*(.5+.32*Math.sin(tRx*.45)); st.y=h*(.78+.14*Math.sin(tRx*.7));} }
      else { st.x=w*(.5+.32*Math.sin(tRx*.5)); st.y=h*(.45+.3*Math.sin(tRx*.8)); }
    }
    var alvo=(tudo||st.dentro||(st.auto&&pronto))?r:0;
    st.cr+=(alvo-st.cr)*(RM?1:.18);
    st.L.style.clipPath=tudo?'inset(0)':'circle('+st.cr.toFixed(1)+'px at '+st.x.toFixed(1)+'px '+st.y.toFixed(1)+'px)';
    st.lente.style.setProperty('--r',st.cr.toFixed(1)+'px');
    st.lente.style.transform='translate('+st.x.toFixed(1)+'px,'+st.y.toFixed(1)+'px)';
    st.lente.classList.toggle('vis',st.cr>6&&!tudo);
  });
  requestAnimationFrame(loopRx);
}
requestAnimationFrame(loopRx);

if(!window.gsap||!window.ScrollTrigger){ return; }
gsap.registerPlugin(ScrollTrigger);

/* a moldura mostra as três telas uma vez quando aparece, depois para */
ScrollTrigger.create({trigger:resp,start:'top 70%',once:true,onEnter:function(){
  if(RM||pausado) return;
  var seq=['tab','cel','desk'], k=0;
  auto=gsap.to({}, {duration:3,repeat:2,onRepeat:function(){ver(seq[k++])},onStart:function(){ver(seq[k++])},delay:2.2});
  autos.push(auto);
}});

if(RM){ return; }

/* ---------- processo: a rolagem passa pelos quadros ---------- */
var quadros=$$('.board li'), linha=$('.linha-proc i');
function marcar(k){ quadros.forEach(function(q,j){q.classList.toggle('ao-vivo',j===k)}) }
ScrollTrigger.matchMedia({
  '(min-width: 1001px)':function(){
    ScrollTrigger.create({trigger:'.proc-in',start:'top top',end:'+=140%',pin:true,scrub:true,onUpdate:function(s){
      marcar(Math.min(5,Math.floor(s.progress*6))); linha.style.transform='scaleX('+s.progress+')';
    }});
  },
  '(max-width: 1000px)':function(){
    quadros.forEach(function(q,k){ ScrollTrigger.create({trigger:q,start:'top 60%',end:'bottom 40%',onToggle:function(s){ if(s.isActive) marcar(k) }}) });
  }
});

/* ---------- foco guiado pela rolagem ---------- */
function desfoque(){ return CEL.matches?5:10; }
$$('.foco').forEach(function(el){
  var heroi=el.closest('.heroi');
  var fora={filter:'blur('+desfoque()+'px)',opacity:.3,scale:.97};
  var dentro={filter:'blur(0px)',opacity:1,scale:1,y:0};
  if(heroi){
    gsap.timeline({scrollTrigger:{trigger:heroi,start:'top top',end:'bottom top',scrub:true}})
      .to(el,{filter:'blur('+desfoque()+'px)',opacity:.25,scale:.95,ease:'none'});
    gsap.timeline({scrollTrigger:{trigger:heroi,start:'top top',end:'bottom top',scrub:true}})
      .to(['.grid-esq','.log'],{opacity:0,ease:'none'});
    return;
  }
  var tl=gsap.timeline({scrollTrigger:{trigger:el,start:'top bottom',end:'bottom top',scrub:true}});
  tl.fromTo(el,Object.assign({y:60},fora),Object.assign({duration:.28,ease:'none'},dentro))
    .to(el,{duration:.44})
    .to(el,Object.assign({duration:.28,ease:'none'},fora));
});

/* ---------- produtos: a demonstração roda quando a cena chega ---------- */
function digitar(el,txt,dur){ var o={n:0}; return gsap.fromTo(o,{n:0},{n:txt.length,duration:dur,ease:'none',onStart:function(){el.textContent=''},onUpdate:function(){el.textContent=txt.slice(0,Math.round(o.n))}}); }
var DEMO={
  briefly:function(a){
    var txt=$('.bf-txt',a), frase=txt.dataset.f||(txt.dataset.f=txt.textContent);
    return gsap.timeline()
      .fromTo($('.bf-msg',a),{y:30,opacity:0,filter:'blur(10px)'},{y:0,opacity:1,filter:'blur(0px)',duration:.6,ease:'expo.out'})
      .add(digitar(txt,frase,1.4))
      .fromTo($('.bf-meio',a),{opacity:0,x:-10},{opacity:1,x:0,duration:.35})
      .fromTo($$('.bf-meio li',a),{scale:.6,opacity:0},{scale:1,opacity:1,stagger:.07,duration:.35,ease:'back.out(2)'})
      .fromTo($('.bf-prop',a),{y:40,opacity:0,filter:'blur(12px)'},{y:0,opacity:1,filter:'blur(0px)',duration:.7,ease:'expo.out'},'-=.1')
      .fromTo($$('.bf-prop dl div',a),{opacity:0,y:10},{opacity:1,y:0,stagger:.14,duration:.4},'-=.35');
  },
  criou:function(a){
    return gsap.timeline()
      .fromTo($('.cr-in',a),{y:30,opacity:0,filter:'blur(10px)'},{y:0,opacity:1,filter:'blur(0px)',duration:.6,ease:'expo.out'})
      .add(digitar($('.cr-txt',a),'Pão quentinho às 7h',1))
      .fromTo($$('.post',a),{y:60,opacity:0,filter:'blur(14px)',rotate:function(j){return [-6,4,-3,7][j]}},{y:0,opacity:1,filter:'blur(0px)',rotate:0,stagger:.13,duration:.9,ease:'expo.out'},'+=.15')
      .fromTo($('.cr-pe',a),{opacity:0},{opacity:1,duration:.4});
  },
  gestor:function(a){
    var tl=gsap.timeline();
    tl.fromTo($('.ge-card',a),{y:50,opacity:0,filter:'blur(12px)'},{y:0,opacity:1,filter:'blur(0px)',duration:.9,ease:'expo.out'})
      .fromTo($('.ge-cel',a),{y:140,opacity:0},{y:0,opacity:1,duration:1,ease:'expo.out'},'<.2');
    $$('.ge-nums b',a).forEach(function(b,k){ var o={v:0}, alvo=+b.dataset.v, kk=b.dataset.k||'';
      tl.fromTo(o,{v:0},{v:alvo,duration:1.1,ease:'power3.out',onUpdate:function(){b.textContent='R$ '+Math.round(o.v)+kk}},.4+k*.12); });
    tl.fromTo($$('.bar i',a),{'--p':0},{'--p':1,duration:.9,stagger:.12,ease:'expo.out'},.8);
    var li=$$('.ge-check li',a);
    tl.add(function(){li.forEach(function(l,k){l.classList.toggle('ok',false)})},0);
    [0,1,2].forEach(function(k){ tl.add(function(){li[k].classList.add('ok')},1.3+k*.4) });
    return tl;
  }
};
$$('.prod').forEach(function(p){
  var f=DEMO[p.dataset.demo], tl=null;
  function roda(){ if(tl) tl.kill(); tl=f(p); autos.push(tl); if(pausado) tl.paused(true); }
  ScrollTrigger.create({trigger:p,start:'top 65%',once:true,onEnter:roda});
  $('.rever',p).addEventListener('click',function(){ var era=pausado; roda(); if(era) tl.paused(false); });
});

/* ---------- créditos sobem com a rolagem ---------- */
/* (créditos agora passam em loop pelo CSS) */

/* foto do sobre entra em foco */
gsap.fromTo('.foto img',{scale:1.15},{scale:1,ease:'none',scrollTrigger:{trigger:'.foto',start:'top bottom',end:'bottom top',scrub:true}});

addEventListener('load',function(){ScrollTrigger.refresh()});
aplicarPausa();
})();
