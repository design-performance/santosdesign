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

/* ---------- imagens sob demanda ---------- */
function carregar(escopo){
  $$('img[data-src]',escopo).forEach(function(im){ im.src=im.dataset.src; im.removeAttribute('data-src'); });
}
function pre(url){ var i=new Image(); i.decoding='async'; i.src=url; return i; }

if(!g||!window.SplitText){ $('#intro').remove(); $$('.cena').forEach(function(c){c.classList.add('ativa')}); carregar(document); return; }
g.registerPlugin(SplitText,ScrambleTextPlugin,CustomEase);
CustomEase.create('corte','0.7,0,0.2,1');

/* ---------- granulação ---------- */
(function(){
  var c=document.createElement('canvas'); c.width=c.height=160;
  var x=c.getContext('2d'), im=x.createImageData(160,160);
  for(var i=0;i<im.data.length;i+=4){var v=Math.random()*255|0;im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255}
  x.putImageData(im,0,0);
  $('#grao').style.backgroundImage='url('+c.toDataURL()+')';
})();

/* ---------- timecode ---------- */
var t0=performance.now(), tcEl=$('#tc'), ctEl=$('#contagem'), ultimoTc='';
g.ticker.add(function(){
  var f=Math.floor((performance.now()-t0)/1000*24), s=Math.floor(f/24);
  var txt='00:'+pad(Math.floor(s/60)%60)+':'+pad(s%60)+':'+pad(f%24);
  if(txt!==ultimoTc){ ultimoTc=txt; tcEl.textContent=txt; if(ctEl&&ctEl.isConnected) ctEl.textContent=txt; }
});

/* ---------- projetos ---------- */
var I='/assets/img/v3/', C='/assets/img/casos/';
var TRAB=[
 {n:'Unimed Uberlândia',u:'https://www.unimed.coop.br/site/web/uberlandia',t:'Site institucional',d:'O site novo da cooperativa, da estrutura à publicação no portal.',a:'A mesma página se reorganiza em cada tela: computador, tablet e celular, sem perder nada.',tags:['Liferay','Blocos HTML','Responsivo','Equipe atualiza sem código'],caso:'/unimed/',m:'resp',img:{desk:I+'unimed-longa.webp',tab:I+'unimed-tablet.webp',cel:I+'unimed-cel-longa.webp'}},
 {n:'PopVita',u:'https://popvitainformacoes.framer.website/',t:'Informativo digital',d:'Informações da PopVita organizadas e acessíveis para o time.',a:'Uma matéria de capa por mês, feita para ser lida no celular em dois minutos.',tags:['Framer','Editorial','Mobile first'],m:'duo',img:{desk:I+'popvita-desk.webp',cel:I+'popvita-cel.webp'}},
 {n:'Criacamis',u:'https://criacamis.github.io/criacamis/',t:'Portfólio + CMS',d:'Portfólio de design de posts e identidade com painel próprio.',a:'A cliente publica trabalhos novos sozinha, sem mexer no layout e sem pagar plataforma.',tags:['GitHub Pages','CMS próprio','Zero mensalidade'],m:'solo',img:{desk:I+'criacamis-desk.webp'}},
 {n:'Raquel Frias',u:'https://raquelfrias.com.br/',t:'Portfólio + CMS',d:'Portfólio profissional com CMS, focado em posicionamento.',a:'Tipografia editorial que posiciona uma profissional de comunicação antes da primeira linha.',tags:['Direção de arte','CMS','Domínio próprio'],m:'duo',img:{desk:I+'raquel-desk.webp',cel:I+'raquel-cel.webp'}},
 {n:'Gestor de Eventos',u:'https://design-performance.github.io/gestordeeventos/',t:'Sistema',d:'Agenda, orçamento e gastos de cada evento num lugar só.',a:'O painel responde a pergunta que ninguém consegue responder: quanto sobrou no fim do mês?',tags:['PWA','Funciona offline','Grátis'],caso:'/gestor-de-eventos/',m:'duo',img:{desk:C+'gestor-home.webp',cel:I+'gestor-cel.webp'}},
 {n:'Plataforma de Produtividade',u:'https://design-performance.github.io/plataforma-unimed/',t:'Relatório digital',d:'Os dados do Marketing e Comunicação viram relatório navegável.',a:'Cards × tarefas: o fluxo do time medido em dias, com o relatório pronto para a diretoria.',tags:['Importa planilha','Indicadores','Relatório automático'],m:'duo',img:{desk:I+'relatorio-desk.webp',cel:I+'relatorio-cel.webp'}},
 {n:'Dashboard Unimed',u:'https://extraordinary-semolina-5bce6a.netlify.app/',t:'Dashboard',d:'Painel de inteligência e gestão de demandas do time.',a:'Importa a planilha e devolve painel com diagnóstico por IA para a diretoria.',tags:['Excel/CSV','Gráficos','Diagnóstico IA'],m:'duo',img:{desk:I+'dash-desk.webp',cel:I+'dash-cel.webp'}},
 {n:'Serviços Próprios',u:'https://servicospropriosunimeduberlandia.framer.website/',t:'Plataforma',d:'Os serviços próprios da Unimed Uberlândia num só lugar.',a:'Unidades e linhas de cuidado apresentadas como uma rede só, não como endereços soltos.',tags:['Framer','Saúde','Navegação por unidade'],m:'solo',img:{desk:I+'servicos-desk.webp'}}
];
function host(u){try{return new URL(u,location.href).hostname.replace(/^www\./,'')}catch(e){return u}}

/* ---------- elementos ---------- */
var cenas=$$('.cena'), lb=[$('#lbT'),$('#lbB')];
var atual=-1, passo=0, travado=true;
var nPassos=function(i){return +(cenas[i].dataset.passos||1)};
var trilho=$('#trilho'), caps=$('#capitulos'), anuncio=$('#anuncio');
cenas.forEach(function(c,i){
  var b=document.createElement('button'); b.type='button'; b.setAttribute('aria-label','Cena '+(i+1)+': '+c.dataset.nome); b.dataset.ir=i;
  b.innerHTML='<span><i></i></span>'; trilho.appendChild(b);
  var k=document.createElement('button'); k.type='button'; k.dataset.ir=i;
  k.innerHTML='<span class="mono">'+pad(i+1)+'</span><strong>'+c.dataset.nome+'</strong>'; caps.appendChild(k);
});
var fita=$('#fita');
TRAB.forEach(function(t,i){
  var b=document.createElement('button'); b.type='button'; b.dataset.trab=i; b.setAttribute('aria-label','Projeto '+(i+1)+': '+t.n);
  b.innerHTML='<span class="mono">'+pad(i+1)+'</span><b>'+t.n+'</b>'; fita.appendChild(b);
});

/* ---------- texto em pedaços ---------- */
var splits=new Map();
$$('[data-split]').forEach(function(el){ splits.set(el,SplitText.create(el,{type:'words',mask:'words'})); });
function animarSplit(el,atraso,dir){
  var s=splits.get(el); if(!s) return;
  g.fromTo(s.words,{yPercent:110*(dir||1)},{yPercent:0,duration:1*V,ease:'expo.out',stagger:.045*V,delay:atraso||0,overwrite:true});
}

/* ---------- HUD ---------- */
function hud(){
  var c=cenas[atual], n=nPassos(atual);
  $('#cena-nome').innerHTML='<i>Cena '+pad(atual+1)+'</i> · '+c.dataset.nome;
  $$('#menu-d button').forEach(function(b){var on=+b.dataset.ir===atual;b.classList.toggle('on',on);if(on)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current')});
  $$('#trilho button').forEach(function(b,k){
    var v=k<atual?1:(k===atual?(passo+1)/nPassos(k):0);
    $('i',b).style.transform='scaleX('+v+')';
    if(k===atual) b.setAttribute('aria-current','step'); else b.removeAttribute('aria-current');
  });
  $('#passo').textContent=pad(atual+1)+'/'+pad(cenas.length)+(n>1?' · '+pad(passo+1)+'/'+pad(n):'');
  var extra=c.id==='trabalho'?', projeto '+(passo+1)+' de 8: '+TRAB[passo].n:(c.id==='produtos'?', '+$$('.prod')[passo].getAttribute('aria-label'):'');
  anuncio.textContent='Cena '+(atual+1)+' de '+cenas.length+': '+c.dataset.nome+extra;
  try{history.replaceState(null,'','#'+c.id)}catch(e){}
}

/* ---------- navegação ---------- */
function barPx(){return getComputedStyle(document.documentElement).getPropertyValue('--bar').trim()||'58px'}
function ir(i,p,dir){
  if(travado||i<0||i>=cenas.length) return;
  p=p||0;
  if(i===atual){ if(p!==passo) mudarPasso(p,p>passo?1:-1); fecharCaps(); return; }
  dir=dir||(i>atual?1:-1);
  travado=true; fecharCaps();
  var c=cenas[i];
  carregar(c); if(cenas[i+1]) carregar(cenas[i+1]);
  $('#corte-n').textContent='Cena '+pad(i+1);
  var tl=g.timeline({onComplete:function(){travado=false}});
  tl.to(lb,{height:'50.5%',duration:.42*V,ease:'power3.in'})
    .add(function(){
      sair(); if(atual>=0) cenas[atual].classList.remove('ativa');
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

// roda: ignora a inércia do trackpad depois de cada corte
var acc=0, ultimaRoda=0, esperaParar=false;
addEventListener('wheel',function(e){
  if(caps.classList.contains('aberto')) return;
  e.preventDefault();
  var now=performance.now(), gap=now-ultimaRoda; ultimaRoda=now;
  if(travado){ acc=0; esperaParar=true; return; }
  if(esperaParar){ if(gap<200) return; esperaParar=false; }
  if(gap>220) acc=0;
  acc+=Math.abs(e.deltaY)>=Math.abs(e.deltaX)?e.deltaY:e.deltaX;
  if(acc>40){acc=0;esperaParar=true;prox()} else if(acc<-40){acc=0;esperaParar=true;ant()}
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
  var k=e.key;
  if(k==='Escape'){fecharCaps();return}
  if(caps.classList.contains('aberto')){ if(k==='Tab') prenderFoco(e); return; }
  var foco=document.activeElement, emBotao=foco&&foco.matches&&foco.matches('button,a');
  if(k===' '&&emBotao) return;
  if(['ArrowDown','ArrowRight','PageDown',' '].indexOf(k)>-1){e.preventDefault();prox()}
  else if(['ArrowUp','ArrowLeft','PageUp'].indexOf(k)>-1){e.preventDefault();ant()}
  else if(k==='Home'){e.preventDefault();ir(0)}
  else if(k==='End'){e.preventDefault();ir(cenas.length-1)}
});
// cliques
document.addEventListener('click',function(e){
  var r=e.target.closest('[data-tela]');
  if(r){ respIr(r.dataset.tela,true); return }
  var a=e.target.closest('[data-ir]');
  if(a){e.preventDefault();ir(+a.dataset.ir,0);return}
  var f=e.target.closest('[data-trab]');
  if(f&&!travado){var p=+f.dataset.trab; if(p!==passo) mudarPasso(p,p>passo?1:-1); return}
  if(e.target.closest('#shot')&&atual===1) window.open(TRAB[passo].u,'_blank','noopener');
});
// menu de capítulos
var menuBtn=$('#menu-btn');
function abrirCaps(){
  caps.classList.add('aberto'); menuBtn.setAttribute('aria-expanded','true');
  g.fromTo(caps,{clipPath:'inset(0 0 100% 0)'},{clipPath:'inset(0 0 0% 0)',duration:.6*V,ease:'corte'});
  g.from($$('button[data-ir]',caps),{yPercent:60,opacity:0,stagger:.05,duration:.6*V,ease:'expo.out',delay:.2*V});
  var b=$$('button[data-ir]',caps)[Math.max(atual,0)]; if(b) b.focus();
}
function fecharCaps(){
  if(!caps.classList.contains('aberto')) return;
  menuBtn.setAttribute('aria-expanded','false');
  g.to(caps,{clipPath:'inset(100% 0 0% 0)',duration:.5*V,ease:'corte',onComplete:function(){caps.classList.remove('aberto')}});
  menuBtn.focus();
}
function prenderFoco(e){
  var f=$$('button',caps), a=f[0], z=f[f.length-1];
  if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}
  else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}
}
menuBtn.addEventListener('click',abrirCaps);
$('#fechar').addEventListener('click',fecharCaps);

/* ---------- entrada e saída ---------- */
var loops=[], cenaLoops=[];
function matarCena(){ cenaLoops.forEach(function(l){l.kill()}); cenaLoops=[]; }
function sair(){ loops.forEach(function(l){l.kill()}); loops=[]; matarCena(); }
function entrar(i,p,dir){
  var c=cenas[i];
  $$('[data-split]',c).forEach(function(el){ if(!el.closest('.prod')) animarSplit(el,.08,1) });
  g.fromTo($$('[data-e]',c),{y:34,opacity:0},{y:0,opacity:1,duration:.9*V,ease:'expo.out',stagger:.07*V,delay:.18*V,overwrite:'auto'});
  var id=c.id;
  if(id==='abertura') abertura();
  if(id==='trabalho') mostrarTrab(p,dir,true);
  if(id==='produtos') mostrarProd(p,dir,true);
  if(id==='processo') processo();
  if(id==='sobre') sobre();
  if(id==='contato') creditos();
}

/* 01 abertura */
var reel=$$('#abertura .reel img'), kReel=0;
function abertura(){
  function mostra(){
    var im=reel[kReel];
    if(!im.complete||!im.naturalWidth){ if(im.dataset.src){im.src=im.dataset.src;im.removeAttribute('data-src')} return; }
    kReel=(kReel+1)%reel.length;
    g.set(reel,{zIndex:0}); g.set(im,{zIndex:1});
    g.fromTo(im,{opacity:0,scale:1.12},{opacity:1,scale:1,duration:1.2*V,ease:'power2.out'});
    g.fromTo(im,{xPercent:0},{xPercent:-2,duration:4.2,ease:'none'});
    reel.forEach(function(o){ if(o!==im) g.to(o,{opacity:0,duration:1.2*V,delay:.3}) });
    g.to('#reel-leg b',{duration:.6,scrambleText:{text:im.dataset.nome,chars:'lowerCase',speed:.6}});
  }
  function proxima(){ var nx=reel[kReel]; if(nx&&nx.dataset.src){ nx.src=nx.dataset.src; nx.removeAttribute('data-src'); } }
  mostra(); proxima();
  loops.push(g.to({}, {duration:3.6,repeat:-1,onRepeat:proxima,delay:1.8}));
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
function img(src,cls){ return '<img src="'+src+'" alt="" decoding="async"'+(cls?' class="'+cls+'"':'')+'>'; }
function quadro(t){
  var q=document.createElement('div'); q.className='quadro '+t.m;
  if(t.m==='resp'){
    q.innerHTML='<div class="aparelho">'+img(t.img.desk,'i-desk on')+img(t.img.tab,'i-tab')+img(t.img.cel,'i-cel')+'</div>'+
      '<div class="resp-tabs" role="group" aria-label="Ver o site em"><button type="button" data-tela="desk" class="on" aria-pressed="true">Computador</button><button type="button" data-tela="tab" aria-pressed="false">Tablet</button><button type="button" data-tela="cel" aria-pressed="false">Celular</button></div>'+
      '<span class="largura">1440 px</span>';
  } else {
    q.innerHTML='<div class="nav"><div class="bar-n"><i></i><i></i><i></i><span>'+host(t.u)+'</span></div><div class="vis">'+img(t.img.desk)+'</div></div>'+
      (t.img.cel?'<div class="cel-m">'+img(t.img.cel)+'</div>':'');
  }
  return q;
}
// rola um print alto dentro da moldura, devagar, como alguém navegando
function panar(im,caixa,dur){
  function vai(){
    var d=im.offsetHeight-caixa.clientHeight;
    if(d<0){ // print mais baixo que a moldura: a moldura encolhe para o tamanho do print
      var nav=caixa.closest('.nav'); if(nav&&!nav.parentNode.classList.contains('resp')){
        var alt=im.offsetHeight+26, tot=nav.parentNode.clientHeight;
        nav.style.bottom='auto'; nav.style.height=alt+'px'; nav.style.top=Math.max(0,(tot-alt)/2)+'px';
      }
      return;
    }
    if(d<8) return;
    cenaLoops.push(g.fromTo(im,{y:0},{y:-d,duration:dur||Math.max(6,d/60),ease:'sine.inOut',repeat:-1,yoyo:true,repeatDelay:1.2,delay:1.4}));
  }
  if(im.complete&&im.naturalHeight) vai(); else im.addEventListener('load',vai,{once:true});
}
// Unimed: o mesmo site se adaptando a cada tela
var respAuto=null, respTela='desk', respPan=null;
var TELAS={desk:{ar:0,r:8,px:'1440 px'},tab:{ar:834/1112,r:18,px:'834 px'},cel:{ar:390/780,r:28,px:'390 px'}};
function respIr(tela,manual){
  var qs=$$('.quadro.resp',shot), q=qs[qs.length-1]; if(!q) return;
  if(manual&&respAuto){respAuto.kill();respAuto=null}
  respTela=tela;
  var ap=$('.aparelho',q), cw=q.clientWidth-28, ch=ap.clientHeight;
  var w=tela==='desk'?cw:Math.min(cw,ch*TELAS[tela].ar);
  g.to(ap,{width:w,borderRadius:TELAS[tela].r,duration:.9*V,ease:'expo.inOut'});
  $$('.resp-tabs button',q).forEach(function(b){var on=b.dataset.tela===tela;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
  g.to($('.largura',q),{duration:.6,scrambleText:{text:TELAS[tela].px,chars:'0123456789',speed:.8}});
  var alvo=$('.i-'+tela,ap);
  if(respPan){respPan.kill();respPan=null}
  $$('img',ap).forEach(function(im){ if(im!==alvo){ g.killTweensOf(im); g.to(im,{opacity:0,duration:.35*V}); } });
  g.set(alvo,{y:0}); g.to(alvo,{opacity:1,duration:.5*V,delay:.35*V});
  g.delayedCall(1*V,function(){
    if(respTela!==tela) return;
    var d=alvo.offsetHeight-ap.clientHeight;
    if(d>8){ respPan=g.to(alvo,{y:-Math.min(d,alvo.offsetHeight*.55),duration:5,ease:'sine.inOut',yoyo:true,repeat:-1,repeatDelay:.6}); cenaLoops.push(respPan); }
  });
}
function mostrarTrab(i,dir,primeira){
  dir=dir||1; var t=TRAB[i];
  matarCena(); respAuto=null;
  $$('#fita button').forEach(function(b,k){b.classList.toggle('on',k===i);b.setAttribute('aria-pressed',k===i)});
  g.to('#trab-take',{duration:.5*V,scrambleText:{text:'Take '+pad(i+1)+'/'+pad(TRAB.length),chars:'0123456789',speed:.8}});
  g.to('#trab-tipo',{duration:.5*V,scrambleText:{text:t.t,chars:'lowerCase',speed:.8}});
  $('#shot-n').textContent=pad(i+1); $('#shot-url').textContent=host(t.u);
  var nome=$('#trab-nome');
  var trocaNome=function(){
    if(nomeSplit) nomeSplit.revert();
    nome.textContent=t.n;
    nomeSplit=SplitText.create(nome,{type:'words,chars',mask:'words'});
    g.fromTo(nomeSplit.chars,{yPercent:110*dir},{yPercent:0,duration:.8*V,ease:'expo.out',stagger:.018*V});
  };
  if(primeira||!nomeSplit) trocaNome();
  else g.to(nomeSplit.chars,{yPercent:-110*dir,duration:.28*V,ease:'power3.in',stagger:.008*V,onComplete:trocaNome});
  var troca=function(el,txt){
    if(primeira){el.textContent=txt;return}
    g.to(el,{opacity:0,y:-10*dir,duration:.2*V,onComplete:function(){el.textContent=txt;g.fromTo(el,{opacity:0,y:12*dir},{opacity:1,y:0,duration:.6*V,ease:'expo.out'})}});
  };
  troca($('#trab-desc'),t.d); troca($('#apice-txt'),t.a);
  var tags=$('#tags'); tags.innerHTML=t.tags.map(function(x){return '<li>'+x+'</li>'}).join('');
  g.fromTo($$('li',tags),{opacity:0,y:8},{opacity:1,y:0,stagger:.05,duration:.5*V,delay:.25*V});
  $('#trab-abrir').href=t.u;
  var cs=$('#trab-caso'); cs.href=t.caso||'#'; cs.hidden=!t.caso;
  // quadro novo entra com corte lateral
  var velhos=$$('.quadro',shot), q=quadro(t);
  shot.appendChild(q);
  g.fromTo(q,{clipPath:dir>0?'inset(0 0 0 100%)':'inset(0 100% 0 0)'},{clipPath:'inset(0 0 0 0%)',duration:(primeira?.01:.85)*V,ease:'corte',onComplete:function(){velhos.forEach(function(v){v.remove()})}});
  velhos.forEach(function(v){g.to(v,{xPercent:-18*dir,filter:'brightness(.35)',duration:.85*V,ease:'corte'})});
  if(t.m==='resp'){
    g.delayedCall(.05,function(){ respIr('desk'); });
    var ordem=['tab','cel','desk'], k=0;
    respAuto=g.to({}, {duration:4.4,repeat:-1,delay:3.6,onStart:function(){respIr(ordem[k++%3])},onRepeat:function(){respIr(ordem[k++%3])}});
    cenaLoops.push(respAuto);
  } else {
    var nav=$('.nav',q), vis=$('.vis',q);
    g.fromTo(nav,{scale:1.06},{scale:1,duration:1.4*V,ease:'expo.out'});
    panar($('img',vis),vis);
    var cel=$('.cel-m',q);
    if(cel){
      g.fromTo(cel,{y:120,rotate:6,opacity:0},{y:0,rotate:0,opacity:1,duration:1.2*V,ease:'expo.out',delay:.35*V});
      panar($('img',cel),cel,9);
    }
  }
  var nx=TRAB[i+1]; if(nx) Object.keys(nx.img).forEach(function(k){pre(nx.img[k])});
}
shot.addEventListener('pointermove',function(e){
  if(e.pointerType!=='mouse') return;
  var r=shot.getBoundingClientRect(), x=(e.clientX-r.left)/r.width-.5, y=(e.clientY-r.top)/r.height-.5;
  g.to(shot,{rotateY:x*5,rotateX:-y*5,transformPerspective:1400,duration:.6,ease:'power2.out'});
});
shot.addEventListener('pointerleave',function(){g.to(shot,{rotateY:0,rotateX:0,duration:.8,ease:'power2.out'})});
var rz; addEventListener('resize',function(){ clearTimeout(rz); rz=setTimeout(function(){ if(atual===1&&TRAB[passo].m==='resp') respIr(respTela); },150); });

/* 03 produtos: cada um mostra o próprio "momento uau" */
var prods=$$('.prod'), prodAtual=-1;
function digitar(el,txt,dur){
  var o={n:0};
  return g.fromTo(o,{n:0},{n:txt.length,duration:dur,ease:'none',onStart:function(){el.textContent=''},onUpdate:function(){el.textContent=txt.slice(0,Math.round(o.n))}});
}
var DEMOS={
  'p-briefly':function(a){
    var tl=g.timeline({delay:.35*V});
    var txt=$('.bf-txt',a), frase=txt.dataset.frase||(txt.dataset.frase=txt.textContent);
    tl.fromTo($('.bf-msg',a),{y:30,opacity:0},{y:0,opacity:1,duration:.6*V,ease:'expo.out'})
      .add(digitar(txt,frase,RM?.01:1.5))
      .fromTo($('.bf-meio',a),{opacity:0,x:-10},{opacity:1,x:0,duration:.4*V})
      .fromTo($$('.bf-chips li',a),{scale:.6,opacity:0},{scale:1,opacity:1,stagger:.07*V,duration:.35*V,ease:'back.out(2)'})
      .fromTo($('.bf-prop',a),{y:40,opacity:0},{y:0,opacity:1,duration:.7*V,ease:'expo.out'},'-=.1')
      .fromTo($$('.bf-prop dl div',a),{opacity:0,y:10},{opacity:1,y:0,stagger:.15*V,duration:.4*V},'-=.4')
      .add(function(){ var el=$('.bf-valor',a), o={a:0,b:0}, f=function(v){return 'R$ '+Math.round(v/100*100).toLocaleString('pt-BR')};
        cenaLoops.push(g.to(o,{a:2800,b:3500,duration:.9*V,ease:'power3.out',onUpdate:function(){el.textContent=f(o.a)+' a '+f(o.b)}})); },'-=.2')
      .fromTo($('.bf-btn',a),{scale:.8,opacity:0},{scale:1,opacity:1,duration:.5*V,ease:'back.out(2)'});
    return tl;
  },
  'p-criou':function(a){
    var tl=g.timeline({delay:.5*V}), txt=$('.cr-txt',a), k=0;
    tl.fromTo($('.cr-in',a),{y:30,opacity:0},{y:0,opacity:1,duration:.6*V,ease:'expo.out'})
      .add(digitar(txt,'Pão quentinho às 7h',RM?.01:1.1))
      .fromTo($$('.post',a),{y:60,rotate:function(j){return [-6,4,-3,7][j]},opacity:0,scale:.85},{y:0,rotate:0,opacity:1,scale:1,stagger:.13*V,duration:.9*V,ease:'expo.out'},'+=.2')
      .fromTo($$('.post strong',a),{yPercent:40,opacity:0},{yPercent:0,opacity:1,stagger:.13*V,duration:.6*V,ease:'expo.out'},'<.2')
      .fromTo($('.cr-pe',a),{opacity:0},{opacity:1,duration:.5*V})
      .add(function(){
        if(RM) return;
        cenaLoops.push(g.to({}, {duration:1.4,repeat:-1,onRepeat:function(){
          var ps=$$('.post',a); g.to(ps,{scale:1,y:0,duration:.4}); g.to(ps[k%4],{scale:1.06,y:-6,duration:.5,ease:'back.out(2)'}); k++;
        }}));
      });
    return tl;
  },
  'p-gestor':function(a){
    var tl=g.timeline({delay:.45*V});
    tl.fromTo($('.ge-card',a),{y:50,opacity:0,rotateX:14},{y:0,opacity:1,rotateX:0,duration:1*V,ease:'expo.out',transformPerspective:1200})
      .fromTo($('.ge-cel',a),{y:140,rotate:8,opacity:0},{y:0,rotate:0,opacity:1,duration:1.1*V,ease:'expo.out'},'<.2');
    $$('.ge-nums b',a).forEach(function(b,k){
      var o={v:0}, alvo=+b.dataset.v, kk=b.dataset.f||'';
      tl.to(o,{v:alvo,duration:1.2*V,ease:'power3.out',onUpdate:function(){b.textContent='R$ '+Math.round(o.v)+kk}},.5+k*.12);
    });
    tl.fromTo($$('.bar i',a),{'--p':0},{'--p':1,duration:1*V,stagger:.12*V,ease:'expo.out'},.9);
    var li=$$('.ge-check li',a); li.forEach(function(l){l.classList.remove('ok')});
    [0,1,2].forEach(function(k){ tl.add(function(){li[k].classList.add('ok')},1.4+k*.45); });
    return tl;
  }
};
function mostrarProd(i,dir,primeira){
  dir=dir||1; matarCena();
  var novo=prods[i], velho=prodAtual>=0&&prodAtual!==i?prods[prodAtual]:null;
  carregar(novo);
  prods.forEach(function(p){p.style.zIndex=p===novo?3:(p===velho?2:1); if(p===novo) p.removeAttribute('inert'); else p.setAttribute('inert','')});
  if(!velho) prods.forEach(function(p){if(p!==novo) g.set(p,{clipPath:'inset(0 0 100% 0)'})});
  g.fromTo(novo,{clipPath:dir>0?'inset(100% 0 0% 0)':'inset(0% 0 100% 0)'},{clipPath:'inset(0% 0 0% 0)',duration:(primeira?.01:.9)*V,ease:'corte',onComplete:function(){ if(velho) g.set(velho,{clipPath:'inset(0 0 100% 0)'}) }});
  if(velho) g.to($('.palco',velho),{yPercent:-10*dir,opacity:.4,duration:.9*V,ease:'corte',clearProps:'all'});
  animarSplit($('h3',novo),primeira?.1:.25,dir);
  g.fromTo([$('.marca-p',novo),$('.prod-txt p',novo),$('.acoes',novo),$('.selo',novo)],{y:30*dir,opacity:0},{y:0,opacity:1,duration:.8*V,ease:'expo.out',stagger:.06*V,delay:.35*V});
  g.fromTo($('.gigante',novo),{xPercent:30,opacity:0},{xPercent:0,opacity:.09,duration:1.6*V,ease:'expo.out',delay:.2*V});
  var d=DEMOS[novo.id]; if(d) cenaLoops.push(d(novo));
  prodAtual=i;
}

/* 04 processo */
function processo(){
  var ps=$$('.painel'), cab=$('#cabeca'), board=$('#board');
  g.fromTo(ps,{y:50,opacity:0,rotate:function(k){return k%2?1.5:-1.5}},{y:0,opacity:1,rotate:0,duration:.9*V,ease:'expo.out',stagger:.07*V,delay:.25*V});
  ps.forEach(function(p){p.classList.remove('ao-vivo')});
  if(getComputedStyle(cab).display==='none'){
    var k=0; ps[0].classList.add('ao-vivo');
    loops.push(g.to({}, {duration:1.1,repeat:-1,onRepeat:function(){ps.forEach(function(p){p.classList.remove('ao-vivo')});k=(k+1)%ps.length;ps[k].classList.add('ao-vivo')}}));
    return;
  }
  var tl=g.timeline({repeat:-1,delay:.9*V}), w=board.getBoundingClientRect().left;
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
  if(RM) return;
  var box=$('#creditos'), rolo=$('#creditos .rolo'), h=box.clientHeight, H=rolo.offsetHeight;
  loops.push(g.fromTo(rolo,{y:h},{y:-H,duration:(h+H)/38,ease:'none',repeat:-1}));
}

/* ---------- cursor e botões magnéticos ---------- */
if(!TOQUE){
  var cur=$('#cursor'), lab=$('span',cur);
  var xs=g.quickTo(cur,'x',{duration:.35,ease:'power3'}), ys=g.quickTo(cur,'y',{duration:.35,ease:'power3'});
  addEventListener('pointermove',function(e){xs(e.clientX);ys(e.clientY)});
  document.addEventListener('pointerover',function(e){
    var a=e.target.closest('[data-cursor],#shot');
    if(a&&!e.target.closest('.resp-tabs')){cur.classList.add('grande');lab.textContent=a.dataset.cursor||'Abrir'}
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
var introEl=$('#intro'), inicio=0, h=location.hash.slice(1);
cenas.forEach(function(c,i){if(c.id===h) inicio=i});
var visto=false; try{visto=sessionStorage.getItem('js-intro')==='1'}catch(e){}
var curta=visto||RM||inicio>0;
function fimIntro(){
  try{sessionStorage.setItem('js-intro','1')}catch(e){}
  g.set(lb,{height:'50.5%'});
  var c=cenas[inicio]; carregar(c); if(cenas[inicio+1]) carregar(cenas[inicio+1]);
  c.classList.add('ativa'); atual=inicio; passo=0; hud();
  g.to(introEl,{opacity:0,duration:.35*V,onComplete:function(){introEl.remove()}});
  g.to(lb,{height:barPx(),duration:1.1*V,ease:'expo.inOut',clearProps:'height',delay:.2*V});
  g.delayedCall(.55*V,function(){entrar(inicio,0,1)});
  g.delayedCall(1.2*V,function(){travado=false});
}
var tlIntro=g.timeline({onComplete:fimIntro});
(function(){
  var fl=$$('#intro [data-f]'), d=.2, t=.4;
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
addEventListener('keydown',function(e){ if(introEl.isConnected&&(e.key==='Escape'||e.key==='Enter')) tlIntro.progress(1) });
if(RM) tlIntro.progress(1);

})();
