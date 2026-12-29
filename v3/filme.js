/* Joander Santos · portfólio v3 "filme" */
(function(){
'use strict';
var g=window.gsap;
var RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
var TOQUE=matchMedia('(hover: none), (pointer: coarse)').matches;
var V=RM?0.01:1;
var $=function(s,c){return (c||document).querySelector(s)};
var $$=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};
var pad=function(n){return (n<10?'0':'')+n};

if(!g){ // sem GSAP: mostra a primeira cena e pronto
  $('#intro').remove(); $('#abertura').classList.add('ativa'); return;
}
g.registerPlugin(SplitText,ScrambleTextPlugin,CustomEase);
CustomEase.create('corte','0.7,0,0.2,1');

/* ---------- granulação ---------- */
(function(){
  var c=document.createElement('canvas'); c.width=c.height=180;
  var x=c.getContext('2d'), im=x.createImageData(180,180);
  for(var i=0;i<im.data.length;i+=4){var v=Math.random()*255|0;im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255}
  x.putImageData(im,0,0);
  $('#grao').style.backgroundImage='url('+c.toDataURL()+')';
})();

/* ---------- timecode ---------- */
var t0=performance.now(), tcEl=$('#tc'), ctEl=$('#contagem');
function tc(){
  var f=Math.floor((performance.now()-t0)/1000*24), ff=f%24, s=Math.floor(f/24);
  var txt='00:'+pad(Math.floor(s/60)%60)+':'+pad(s%60)+':'+pad(ff);
  tcEl.textContent=txt; if(ctEl) ctEl.textContent=txt;
}
g.ticker.add(tc);

/* ---------- dados ---------- */
var TRAB=[
 ["Unimed Uberlândia","https://www.unimed.coop.br/site/web/uberlandia","Site institucional","Navegação por perfil, serviços e atendimento em poucos cliques.","/unimed/","#00995d","/assets/img/casos/unimed-home.webp"],
 ["PopVita","https://popvitainformacoes.framer.website/","Plataforma","Informações da PopVita organizadas e acessíveis para o time.","","#ff5a1f",""],
 ["Criacamis","https://criacamis.github.io/criacamis/","Portfólio + CMS","Projetos fáceis de atualizar sem mexer no layout.","","#2a2723",""],
 ["Raquel Frias","https://raquelfrias.com.br/","Portfólio + CMS","Portfólio profissional com CMS, focado em posicionamento.","","#b8380c",""],
 ["Gestor de Eventos","https://design-performance.github.io/gestordeeventos/","Sistema","Agenda, orçamento e gastos de cada evento num lugar só.","/gestor-de-eventos/","#12a594","/assets/img/casos/gestor-home.webp"],
 ["Relatório Unimed","https://design-performance.github.io/plataforma-unimed/","Relatório digital","Dados e resultados do setor numa navegação fluida.","","#00995d",""],
 ["Dashboard Unimed","https://extraordinary-semolina-5bce6a.netlify.app/","Dashboard","Painel administrativo com indicadores numa visão única.","","#3b5bff",""],
 ["Serviços Próprios","https://servicospropriosunimeduberlandia.framer.website/","Plataforma","Os serviços próprios da Unimed Uberlândia num só lugar.","","#0b7a4b",""]
];
function host(u){try{return new URL(u,location.href).hostname.replace(/^www\./,'')}catch(e){return u}}

/* ---------- elementos ---------- */
var cenas=$$('.cena'), lb=[$('#lbT'),$('#lbB')];
var atual=-1, passo=0, travado=true;
var nPassos=function(i){return +(cenas[i].dataset.passos||1)};

// trilho, fita, capítulos
var trilho=$('#trilho'), caps=$('#capitulos');
cenas.forEach(function(c,i){
  var b=document.createElement('button'); b.type='button'; b.setAttribute('aria-label',c.dataset.nome); b.dataset.ir=i;
  b.innerHTML='<span><i></i></span>'; trilho.appendChild(b);
  var k=document.createElement('button'); k.type='button'; k.dataset.ir=i;
  k.innerHTML='<span class="mono">'+pad(i+1)+'</span><strong>'+c.dataset.nome+'</strong>'; caps.appendChild(k);
});
var fita=$('#fita');
TRAB.forEach(function(t,i){
  var b=document.createElement('button'); b.type='button'; b.dataset.trab=i;
  b.innerHTML='<span class="mono">'+pad(i+1)+'</span><b>'+t[0]+'</b>'; fita.appendChild(b);
});

/* ---------- textos em pedaços ---------- */
var splits=new Map();
$$('[data-split]').forEach(function(el){
  splits.set(el,SplitText.create(el,{type:'words',mask:'words'}));
});
function animarSplit(el,atraso,dir){
  var s=splits.get(el); if(!s) return;
  g.fromTo(s.words,{yPercent:110*(dir||1)},{yPercent:0,duration:1*V,ease:'expo.out',stagger:.045*V,delay:atraso||0,overwrite:true});
}

/* ---------- HUD ---------- */
var CORES={};
function hud(){
  var c=cenas[atual];
  $('#cena-nome').innerHTML='<i>Cena '+pad(atual+1)+'</i> · '+c.dataset.nome;
  $$('#menu-d button').forEach(function(b){b.classList.toggle('on',+b.dataset.ir===atual)});
  $$('#trilho i').forEach(function(i,k){
    var v=k<atual?1:(k===atual?(passo+1)/nPassos(k):0);
    i.style.transform='scaleX('+v+')';
  });
  var n=nPassos(atual);
  $('#passo').textContent=pad(atual+1)+'/'+pad(cenas.length)+(n>1?' · '+pad(passo+1)+'/'+pad(n):'');
  var m=$('meta[name=theme-color]'); if(m) m.content='#050505';
  try{history.replaceState(null,'','#'+c.id)}catch(e){}
}

/* ---------- navegação ---------- */
function barPx(){return getComputedStyle(document.documentElement).getPropertyValue('--bar').trim()||'58px'}
function ir(i,p,dir){
  if(travado||i<0||i>=cenas.length) return;
  p=p||0;
  if(i===atual){ if(p!==passo) mudarPasso(p,p>passo?1:-1); return; }
  dir=dir||(i>atual?1:-1);
  travado=true; fecharCaps();
  var c=cenas[i];
  $('#corte-n').textContent='Cena '+pad(i+1);
  var tl=g.timeline({onComplete:function(){travado=false}});
  tl.to(lb,{height:'50.5%',duration:.42*V,ease:'power3.in'})
    .add(function(){
      sair(atual); if(atual>=0) cenas[atual].classList.remove('ativa');
      atual=i; passo=p; c.classList.add('ativa'); hud();
    })
    .fromTo('#corte',{opacity:0,scale:1.04},{opacity:1,scale:1,duration:.14*V})
    .to('#corte-t',{duration:.42*V,scrambleText:{text:c.dataset.nome,chars:'ABCDEFGHIJKLMNOPQRSTUVWXYZ#/',speed:.7}},'<')
    .to('#corte',{opacity:0,duration:.16*V},'+='+(.16*V))
    .to(lb,{height:barPx(),duration:.8*V,ease:'expo.out',clearProps:'height'},'<')
    .add(function(){entrar(i,p,dir)},'<');
}
function prox(){ if(atual<0) return; if(passo<nPassos(atual)-1) mudarPasso(passo+1,1); else ir(atual+1,0,1); }
function ant(){ if(atual<0) return; if(passo>0) mudarPasso(passo-1,-1); else if(atual>0) ir(atual-1,nPassos(atual-1)-1,-1); }
function mudarPasso(p,dir){
  if(travado) return; travado=true; passo=p; hud();
  var id=cenas[atual].id;
  if(id==='trabalho') mostrarTrab(p,dir);
  if(id==='produtos') mostrarProd(p,dir);
  g.delayedCall(.75*V+.05,function(){travado=false});
}

// roda do mouse
var acc=0, ultimaRoda=0;
addEventListener('wheel',function(e){
  if(caps.classList.contains('aberto')) return;
  e.preventDefault();
  var now=performance.now(); if(now-ultimaRoda>220) acc=0; ultimaRoda=now;
  acc+=Math.abs(e.deltaY)>Math.abs(e.deltaX)?e.deltaY:e.deltaX;
  if(travado) return;
  if(acc>40){acc=0;prox()} else if(acc<-40){acc=0;ant()}
},{passive:false});
// toque
var tx=0,ty=0,tt=0;
addEventListener('touchstart',function(e){var t=e.touches[0];tx=t.clientX;ty=t.clientY;tt=Date.now()},{passive:true});
addEventListener('touchend',function(e){
  if(caps.classList.contains('aberto')) return;
  var t=e.changedTouches[0], dx=t.clientX-tx, dy=t.clientY-ty;
  if(Math.max(Math.abs(dx),Math.abs(dy))<45||Date.now()-tt>900) return;
  var d=Math.abs(dy)>=Math.abs(dx)?dy:dx;
  if(d<0) prox(); else ant();
},{passive:true});
// teclado
addEventListener('keydown',function(e){
  if(e.target.closest&&e.target.closest('input,textarea')) return;
  var k=e.key;
  if(k==='Escape'){fecharCaps();return}
  if(['ArrowDown','ArrowRight','PageDown',' '].indexOf(k)>-1){e.preventDefault();prox()}
  else if(['ArrowUp','ArrowLeft','PageUp'].indexOf(k)>-1){e.preventDefault();ant()}
  else if(k==='Home'){e.preventDefault();ir(0)}
  else if(k==='End'){e.preventDefault();ir(cenas.length-1)}
});
// cliques
document.addEventListener('click',function(e){
  var a=e.target.closest('[data-ir]');
  if(a){e.preventDefault();ir(+a.dataset.ir,0);return}
  var f=e.target.closest('[data-trab]');
  if(f&&!travado){var p=+f.dataset.trab; if(p!==passo) mudarPasso(p,p>passo?1:-1)}
});
// menu de capítulos (celular)
var menuBtn=$('#menu-btn');
function abrirCaps(){
  caps.classList.add('aberto'); menuBtn.setAttribute('aria-expanded','true');
  g.fromTo(caps,{clipPath:'inset(0 0 100% 0)'},{clipPath:'inset(0 0 0% 0)',duration:.6*V,ease:'corte'});
  g.from($$('button[data-ir]',caps),{yPercent:60,opacity:0,stagger:.05,duration:.6*V,ease:'expo.out',delay:.2*V});
}
function fecharCaps(){
  if(!caps.classList.contains('aberto')) return;
  menuBtn.setAttribute('aria-expanded','false');
  g.to(caps,{clipPath:'inset(100% 0 0% 0)',duration:.5*V,ease:'corte',onComplete:function(){caps.classList.remove('aberto')}});
}
menuBtn.addEventListener('click',abrirCaps);
$('#fechar').addEventListener('click',fecharCaps);

/* ---------- entrada e saída de cena ---------- */
var loops=[];
function sair(i){
  loops.forEach(function(l){l.kill()}); loops=[];
}
function entrar(i,p,dir){
  var c=cenas[i];
  $$('[data-split]',c).forEach(function(el){ if(!el.closest('.prod')) animarSplit(el,.08,1) });
  g.fromTo($$('[data-e]',c),{y:34,opacity:0},{y:0,opacity:1,duration:.9*V,ease:'expo.out',stagger:.07*V,delay:.18*V,overwrite:true});
  var id=c.id;
  if(id==='abertura') abertura();
  if(id==='trabalho') mostrarTrab(p,dir,true);
  if(id==='produtos') mostrarProd(p,dir,true);
  if(id==='processo') processo();
  if(id==='sobre') sobre();
  if(id==='contato') creditos();
}

/* 01 abertura: rolo de imagens + luz do cursor */
var reel=$$('#abertura .reel img'), nomesReel=['Unimed Uberlândia','Briefly','Criou Design','Gestor de Eventos'];
function abertura(){
  var k=0;
  function mostra(){
    var im=reel[k];
    g.set(reel,{zIndex:0}); g.set(im,{zIndex:1});
    g.fromTo(im,{opacity:0,scale:1.12},{opacity:1,scale:1,duration:1.2*V,ease:'power2.out'});
    g.fromTo(im,{xPercent:0},{xPercent:-2,duration:4.2,ease:'none'});
    reel.forEach(function(o){ if(o!==im) g.to(o,{opacity:0,duration:1.2*V,delay:.3}) });
    g.to('#reel-leg b',{duration:.6,scrambleText:{text:nomesReel[k],chars:'lowerCase',speed:.6}});
    k=(k+1)%reel.length;
  }
  mostra();
  loops.push(g.to({}, {duration:3.6,repeat:-1,onRepeat:mostra}));
  if(TOQUE){
    var luz=$('#abertura .luz'), o={t:0};
    loops.push(g.to(o,{t:Math.PI*2,duration:9,repeat:-1,ease:'none',onUpdate:function(){
      luz.style.setProperty('--mx',(62+26*Math.sin(o.t))+'%');
      luz.style.setProperty('--my',(42+22*Math.sin(o.t*2))+'%');
    }}));
  }
}
$('#abertura').addEventListener('pointermove',function(e){
  if(e.pointerType!=='mouse') return;
  var r=this.getBoundingClientRect(), luz=$('.luz',this);
  luz.style.setProperty('--mx',(e.clientX-r.left)+'px');
  luz.style.setProperty('--my',(e.clientY-r.top)+'px');
});

/* 02 trabalho */
var nomeSplit=null, shot=$('#shot');
function quadro(t,i){
  var q=document.createElement('div'); q.className='quadro';
  if(t[6]){ q.innerHTML='<img src="'+t[6]+'" alt="'+t[0]+'">'; }
  else { q.innerHTML='<div class="cartaz" style="--c:'+t[5]+'"><span class="mono topo-c">Take '+pad(i+1)+' · '+t[2]+'</span><strong>'+t[0]+'</strong><span class="mono">'+host(t[1])+' ↗</span></div>'; }
  return q;
}
function mostrarTrab(i,dir,primeira){
  dir=dir||1; var t=TRAB[i];
  $$('#fita button').forEach(function(b,k){b.classList.toggle('on',k===i)});
  g.to('#trab-take',{duration:.5*V,scrambleText:{text:'Take '+pad(i+1)+'/'+pad(TRAB.length),chars:'0123456789',speed:.8}});
  g.to('#trab-tipo',{duration:.5*V,scrambleText:{text:t[2],chars:'lowerCase',speed:.8}});
  $('#shot-n').textContent=pad(i+1); $('#shot-url').textContent=host(t[1]);
  // nome
  var nome=$('#trab-nome');
  var trocaNome=function(){
    if(nomeSplit) nomeSplit.revert();
    nome.textContent=t[0];
    nomeSplit=SplitText.create(nome,{type:'words,chars',mask:'words'});
    g.fromTo(nomeSplit.chars,{yPercent:110*dir},{yPercent:0,duration:.8*V,ease:'expo.out',stagger:.018*V});
  };
  if(primeira||!nomeSplit) trocaNome();
  else g.to(nomeSplit.chars,{yPercent:-110*dir,duration:.28*V,ease:'power3.in',stagger:.008*V,onComplete:trocaNome});
  // texto e links
  var desc=$('#trab-desc');
  g.to(desc,{opacity:0,y:-10*dir,duration:.2*V,onComplete:function(){desc.textContent=t[3];g.fromTo(desc,{opacity:0,y:12*dir},{opacity:1,y:0,duration:.6*V,ease:'expo.out'})}});
  var ab=$('#trab-abrir'); ab.href=t[1];
  var cs=$('#trab-caso'); cs.href=t[4]||'#'; cs.style.display=t[4]?'':'none';
  // quadro
  var velhos=$$('.quadro',shot), q=quadro(t,i);
  shot.appendChild(q);
  g.fromTo(q,{clipPath:dir>0?'inset(0 0 0 100%)':'inset(0 100% 0 0)'},{clipPath:'inset(0 0 0 0%)',duration:(primeira?.01:.85)*V,ease:'corte',onComplete:function(){velhos.forEach(function(v){v.remove()})}});
  var alvo=q.querySelector('img')||q.querySelector('.cartaz strong');
  g.fromTo(alvo,{scale:1.25},{scale:1.02,duration:6,ease:'power1.out'});
  velhos.forEach(function(v){g.to(v,{xPercent:-18*dir,filter:'brightness(.35)',duration:.85*V,ease:'corte'})});
}
shot.addEventListener('pointermove',function(e){
  if(e.pointerType!=='mouse') return;
  var r=shot.getBoundingClientRect(), x=(e.clientX-r.left)/r.width-.5, y=(e.clientY-r.top)/r.height-.5;
  g.to(shot,{rotateY:x*7,rotateX:-y*7,transformPerspective:1200,duration:.6,ease:'power2.out'});
});
shot.addEventListener('pointerleave',function(){g.to(shot,{rotateY:0,rotateX:0,duration:.8,ease:'power2.out'})});
shot.addEventListener('click',function(){window.open(TRAB[passo][1],'_blank','noopener')});
shot.dataset.cursor='Abrir'; shot.style.cursor='pointer';

/* 03 produtos */
var prods=$$('.prod'), prodAtual=-1;
function mostrarProd(i,dir,primeira){
  dir=dir||1;
  var novo=prods[i], velho=prodAtual>=0&&prodAtual!==i?prods[prodAtual]:null;
  prods.forEach(function(p){p.style.zIndex=p===novo?3:(p===velho?2:1)});
  if(!velho) prods.forEach(function(p){if(p!==novo) g.set(p,{clipPath:'inset(0 0 100% 0)'})});
  g.fromTo(novo,{clipPath:dir>0?'inset(100% 0 0% 0)':'inset(0% 0 100% 0)'},{clipPath:'inset(0% 0 0% 0)',duration:(primeira?.01:.9)*V,ease:'corte',onComplete:function(){ if(velho) g.set(velho,{clipPath:'inset(0 0 100% 0)'}) }});
  if(velho) g.to($('.palco',velho),{yPercent:-12*dir,opacity:.4,duration:.9*V,ease:'corte',clearProps:'all'});
  var h=$('h3',novo);
  animarSplit(h,primeira?.1:.25,dir);
  g.fromTo([$('.marca-p',novo),$('p',novo),$('.acoes',novo),$('.selo',novo)],{y:30*dir,opacity:0},{y:0,opacity:1,duration:.8*V,ease:'expo.out',stagger:.06*V,delay:.35*V});
  g.fromTo($('.tela',novo),{y:120*dir,rotateX:22*dir,rotateY:-12,opacity:0},{y:0,rotateX:0,rotateY:0,opacity:1,duration:1.3*V,ease:'expo.out',delay:.3*V});
  var cel=$('.cel',novo); if(cel) g.fromTo(cel,{y:160*dir,rotate:8,opacity:0},{y:0,rotate:0,opacity:1,duration:1.3*V,ease:'expo.out',delay:.5*V});
  g.fromTo($('.gigante',novo),{xPercent:30,opacity:0},{xPercent:0,opacity:.09,duration:1.6*V,ease:'expo.out',delay:.2*V});
  prodAtual=i;
}
$('#produtos').addEventListener('pointermove',function(e){
  if(e.pointerType!=='mouse'||prodAtual<0) return;
  var x=e.clientX/innerWidth-.5, y=e.clientY/innerHeight-.5, tela=$('.tela',prods[prodAtual]);
  g.to(tela,{rotateY:x*-10,rotateX:y*8,duration:.8,ease:'power2.out'});
});

/* 04 processo: cabeça de leitura passando pelos quadros */
function processo(){
  var ps=$$('.painel'), cab=$('#cabeca'), board=$('#board');
  g.fromTo(ps,{y:50,opacity:0,rotate:function(k){return k%2?1.5:-1.5}},{y:0,opacity:1,rotate:0,duration:.9*V,ease:'expo.out',stagger:.07*V,delay:.25*V});
  ps.forEach(function(p){p.classList.remove('ao-vivo')});
  if(getComputedStyle(cab).display==='none'){
    var k=0; ps[0].classList.add('ao-vivo');
    loops.push(g.to({}, {duration:1.1,repeat:-1,onRepeat:function(){ps.forEach(function(p){p.classList.remove('ao-vivo')});k=(k+1)%ps.length;ps[k].classList.add('ao-vivo')}}));
    return;
  }
  var tl=g.timeline({repeat:-1,delay:.9*V});
  var w=board.getBoundingClientRect().left;
  ps.forEach(function(p,k){
    var r=p.getBoundingClientRect();
    tl.to(cab,{x:r.left-w+r.width/2,duration:k?.5:.01,ease:'power2.inOut'})
      .add(function(){ps.forEach(function(o){o.classList.remove('ao-vivo')});p.classList.add('ao-vivo')})
      .to({}, {duration:.75});
  });
  loops.push(tl);
}

/* 05 sobre */
function sobre(){
  g.fromTo('#foto',{clipPath:'inset(100% 0 0 0)'},{clipPath:'inset(0% 0 0 0)',duration:1.2*V,ease:'corte',delay:.1*V});
  g.fromTo('#foto img',{scale:1.35},{scale:1,duration:2*V,ease:'expo.out',delay:.1*V});
  $$('#nums strong').forEach(function(el,k){
    var o={v:0}, alvo=+el.dataset.n, suf=el.dataset.s||'';
    g.to(o,{v:alvo,duration:1.6*V,ease:'power3.out',delay:.5*V+k*.1,onUpdate:function(){el.textContent=Math.round(o.v)+suf}});
  });
}

/* 06 créditos */
function creditos(){
  var box=$('#creditos'), rolo=$('#creditos .rolo');
  var h=box.clientHeight, H=rolo.offsetHeight;
  loops.push(g.fromTo(rolo,{y:h},{y:-H,duration:(h+H)/38,ease:'none',repeat:-1}));
}

/* ---------- cursor e botões magnéticos ---------- */
if(!TOQUE){
  var cur=$('#cursor'), lab=$('span',cur);
  var xs=g.quickTo(cur,'x',{duration:.35,ease:'power3'}), ys=g.quickTo(cur,'y',{duration:.35,ease:'power3'});
  addEventListener('pointermove',function(e){xs(e.clientX);ys(e.clientY)});
  document.addEventListener('pointerover',function(e){
    var a=e.target.closest('[data-cursor]');
    if(a){cur.classList.add('grande');lab.textContent=a.dataset.cursor}
    else cur.classList.remove('grande');
  });
  $$('.btn').forEach(function(b){
    b.addEventListener('pointermove',function(e){
      var r=b.getBoundingClientRect();
      g.to(b,{x:(e.clientX-r.left-r.width/2)*.22,y:(e.clientY-r.top-r.height/2)*.3,duration:.4,ease:'power3'});
    });
    b.addEventListener('pointerleave',function(){g.to(b,{x:0,y:0,duration:.7,ease:'elastic.out(1,.4)'})});
  });
}

/* ---------- abertura tipo trailer ---------- */
var introEl=$('#intro');
var inicio=0;
var h=location.hash.slice(1);
cenas.forEach(function(c,i){if(c.id===h) inicio=i});
var visto=false; try{visto=sessionStorage.getItem('js-intro')==='1'}catch(e){}
var curta=visto||RM||inicio>0;

function fimIntro(){
  try{sessionStorage.setItem('js-intro','1')}catch(e){}
  g.set(lb,{height:'50.5%'});
  atual=-1; travado=false;
  var c=cenas[inicio]; c.classList.add('ativa'); atual=inicio; passo=0; hud();
  g.to(introEl,{opacity:0,duration:.35*V,onComplete:function(){introEl.remove()}});
  g.to(lb,{height:barPx(),duration:1.1*V,ease:'expo.inOut',clearProps:'height',delay:.2*V});
  travado=true; g.delayedCall(.55*V,function(){entrar(inicio,0,1)});
  g.delayedCall(1.2*V,function(){travado=false});
}
var tlIntro=g.timeline({onComplete:fimIntro});
(function(){
  var fl=$$('#intro [data-f]'), d=curta?.06:.2, t=.4;
  var h1s=SplitText.create('#intro h1',{type:'words,chars',mask:'words'});
  tlIntro.from('#intro .slate',{opacity:0,y:-10,duration:.4});
  if(!curta){
    fl.forEach(function(f){
      tlIntro.set(f,{opacity:1},t).set(f,{opacity:0},t+d);
      var im=$('img',f), st=$('strong',f);
      if(im) tlIntro.fromTo(im,{scale:1.18},{scale:1.04,duration:d,ease:'none'},t);
      if(st) tlIntro.fromTo(st,{scale:1.25,letterSpacing:'.04em'},{scale:1,letterSpacing:'-.04em',duration:d,ease:'none'},t);
      t+=d;
    });
  }
  tlIntro.set('#intro .titulo',{opacity:1},t)
    .from(h1s.chars,{yPercent:110,duration:.9,ease:'expo.out',stagger:.035},t)
    .from('#intro .titulo .mono',{opacity:0,y:8,duration:.5,stagger:.1},t+.25)
    .to({}, {duration:curta?.35:.9});
})();
$('#pular').addEventListener('click',function(){tlIntro.progress(1)});
if(RM) tlIntro.progress(1);

})();
