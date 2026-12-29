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
    if(!RM&&!pausado) setTimeout(function(){ var d=im.offsetHeight-ap.clientHeight; if(d>10) pan=gsap.to(im,{y:-Math.min(d,im.offsetHeight*.5),duration:4,ease:'sine.inOut',yoyo:true,repeat:1,delay:.4}); },950);
  }
}
$$('.resp-tabs button',resp).forEach(function(b){b.addEventListener('click',function(){ver(b.dataset.ver,true)})});

/* ---------- abertura: anel de luz em volta de um centro escuro, feito em código ---------- */
(function(){
  var cv=$('#espaco'); if(!cv||!cv.getContext) return;
  var cx=cv.getContext('2d'), W=0, H=0, dpr=Math.min(2,devicePixelRatio||1), visivel=true, t=0, ult=0;
  var CELULAR=innerWidth<700, NE=CELULAR?260:520, ND=CELULAR?900:1800;
  var estrelas=[], disco=[];
  function rnd(a,b){return a+Math.random()*(b-a)}
  function medir(){ var r=cv.getBoundingClientRect(); W=Math.max(1,r.width); H=Math.max(1,r.height); cv.width=W*dpr; cv.height=H*dpr; cx.setTransform(dpr,0,0,dpr,0,0); }
  function iniciar(){
    estrelas=[]; for(var i=0;i<NE;i++) estrelas.push({x:rnd(-1,1),y:rnd(-1,1),z:rnd(.05,1),b:rnd(.3,1)});
    disco=[]; for(var j=0;j<ND;j++){ var r=Math.pow(Math.random(),1.6); disco.push({r:1.35+r*2.4,a:rnd(0,Math.PI*2),s:rnd(.8,1.2),l:rnd(1,2.4)}); }
  }
  function cor(r,al){ // perto do centro: quase branco; longe: laranja
    var k=Math.min(1,(r-1.35)/2.4), g=Math.round(230-120*k), b=Math.round(200-170*k);
    return 'rgba(255,'+g+','+b+','+al+')';
  }
  function quadro(agora){
    if(!visivel&&W){ ult=agora; requestAnimationFrame(quadro); return; }
    if(visivel&&!raiz.classList.contains('pausado')&&!RM){ t+=Math.min(50,agora-(ult||agora))/1000; }
    ult=agora;
    var largo=W>H*1.15, R=Math.min(W,H)*(largo?.17:.2), ox=largo?W*.68:W*.5, oy=largo?H*.46:H*.27, inc=.26;
    cx.globalCompositeOperation='source-over'; cx.fillStyle='#020203'; cx.fillRect(0,0,W,H);
    // estrelas vindo devagar, desviadas pela gravidade perto do centro
    cx.globalCompositeOperation='lighter';
    for(var i=0;i<estrelas.length;i++){
      var e=estrelas[i]; e.z-=.012*(visivel?1:0)*((RM||raiz.classList.contains('pausado'))?0:1)*0.6; if(e.z<.05){e.z=1;e.x=rnd(-1,1);e.y=rnd(-1,1)}
      var px=e.x/e.z*W*.35+(W/2-ox)*0, py=e.y/e.z*H*.35, d=Math.sqrt(px*px+py*py)+.001, lente=R*R*1.6/d;
      px+=px/d*lente; py+=py/d*lente;
      if(d<R*1.05) continue;
      var a=(1-e.z)*e.b; cx.fillStyle='rgba(235,232,255,'+a.toFixed(3)+')';
      var sz=(1-e.z)*1.6+.3; cx.fillRect(ox+px,oy+py,sz,sz);
    }
    // halo que passa por cima (a luz do disco dobrada pela gravidade)
    var gH=cx.createRadialGradient(ox,oy,R*1.05,ox,oy,R*1.9);
    gH.addColorStop(0,'rgba(255,214,170,.55)'); gH.addColorStop(.18,'rgba(255,150,80,.28)'); gH.addColorStop(1,'rgba(255,90,31,0)');
    cx.fillStyle=gH; cx.beginPath(); cx.arc(ox,oy,R*1.9,0,Math.PI*2); cx.fill();
    // disco: metade de trás
    function disco_(frente){
      for(var j=0;j<disco.length;j++){
        var p=disco[j], ang=p.a+t*.55*p.s/Math.pow(p.r,1.5), sn=Math.sin(ang);
        if((sn>0)!==frente) continue;
        var x=Math.cos(ang)*p.r*R, y=sn*p.r*R*inc;
        var al=Math.min(1,.3+.7/(p.r-.9))*(frente?1:.75)*(.55+.45*Math.cos(ang+.6));
        cx.fillStyle=cor(p.r,al.toFixed(3)); cx.fillRect(ox+x,oy+y,p.l,p.l*.8);
      }
    }
    disco_(false);
    // o centro escuro e o anel fino de fótons
    cx.globalCompositeOperation='source-over';
    cx.fillStyle='#000'; cx.beginPath(); cx.arc(ox,oy,R,0,Math.PI*2); cx.fill();
    cx.globalCompositeOperation='lighter';
    cx.strokeStyle='rgba(255,226,190,.9)'; cx.lineWidth=1.4; cx.beginPath(); cx.arc(ox,oy,R*1.03,0,Math.PI*2); cx.stroke();
    cx.strokeStyle='rgba(255,170,110,.35)'; cx.lineWidth=5; cx.beginPath(); cx.arc(ox,oy,R*1.08,0,Math.PI*2); cx.stroke();
    disco_(true);
    if(!RM) requestAnimationFrame(quadro);
  }
  medir(); iniciar();
  addEventListener('resize',function(){medir()});
  if('IntersectionObserver' in window) new IntersectionObserver(function(es){visivel=es[0].isIntersecting}).observe(cv);
  requestAnimationFrame(quadro);
})();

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
      .to(['.grid-esq','.log','.nota-fundo'],{opacity:0,ease:'none'});
    gsap.to('.espaco-fundo',{opacity:.6,ease:'none',scrollTrigger:{trigger:heroi,start:'top top',end:'bottom top',scrub:true}});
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
var box=$('.creditos'), rolo=$('.rolo');
gsap.to(rolo,{y:function(){return -(rolo.offsetHeight-box.clientHeight)},ease:'none',scrollTrigger:{trigger:'#contato',start:'top 80%',end:'bottom bottom',scrub:true,invalidateOnRefresh:true}});

/* foto do sobre entra em foco */
gsap.fromTo('.foto img',{scale:1.15},{scale:1,ease:'none',scrollTrigger:{trigger:'.foto',start:'top bottom',end:'bottom top',scrub:true}});

addEventListener('load',function(){ScrollTrigger.refresh()});
aplicarPausa();
})();
