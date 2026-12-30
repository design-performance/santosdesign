/* Monte seu projeto · pop-up central em etapas, com estimativa e envio pelo WhatsApp */
(function () {
  var ZAP = '5534999078347';

  var TIPOS = [
    { id: 'pagina', nome: 'Uma página para divulgar ou vender', ex: 'Landing page de um produto, serviço, evento ou campanha.', min: 1800, max: 3000, sem: [2, 3] },
    { id: 'site', nome: 'Site da empresa', ex: 'Várias páginas: quem somos, serviços, equipe, contato.', min: 3500, max: 5500, sem: [3, 5],
      tam: { rot: 'Quantas páginas, mais ou menos?', base: 5, opcoes: [5, 8, 12, 20], rotulos: ['Até 5', '6 a 8', '9 a 12', 'Mais de 12'], exMin: 400, exMax: 600, un: 'páginas' } },
    { id: 'portfolio', nome: 'Portfólio ou site pessoal', ex: 'Para mostrar seu trabalho e ser encontrado por clientes.', min: 2800, max: 5000, sem: [3, 4] },
    { id: 'sistema', nome: 'Sistema ou ferramenta online', ex: 'Com login, painel, cadastro, agenda ou relatórios.', min: 7000, max: 11000, sem: [6, 10],
      tam: { rot: 'Quantas telas, mais ou menos?', base: 6, opcoes: [6, 10, 15, 25], rotulos: ['Até 6', '7 a 10', '11 a 15', 'Mais de 15'], exMin: 500, exMax: 800, un: 'telas' } },
    { id: 'design', nome: 'Só o design (eu tenho quem programe)', ex: 'Layout pronto no Figma, com protótipo clicável para aprovar.', min: 1200, max: 2000, sem: [2, 3],
      tam: { rot: 'Quantas páginas ou telas?', base: 3, opcoes: [3, 6, 10, 15], rotulos: ['Até 3', '4 a 6', '7 a 10', 'Mais de 10'], exMin: 350, exMax: 550, un: 'páginas ou telas' } },
    { id: 'melhorar', nome: 'Melhorar algo que já existe', ex: 'Analiso seu site ou sistema e mostro o que trava o cliente, em ordem de prioridade.', min: 900, max: 1800, sem: [1, 2], simples: true }
  ];

  var EXTRAS = [
    { id: 'painel', nome: 'Você mesmo atualizar textos e fotos', ex: 'Um painel simples para mudar o conteúdo sem precisar me chamar.', min: 1200, max: 2000, sem: 1, nao: ['design'] },
    { id: 'integra', nome: 'Agendamento, pagamento ou integração', ex: 'Ligar o site a agenda, pagamento online, planilha ou outro sistema.', min: 1500, max: 3500, sem: 2, nao: ['design'] },
    { id: 'blog', nome: 'Blog ou área de notícias', ex: 'Publicar artigos e novidades com frequência.', min: 1000, max: 2000, sem: 1 },
    { id: 'idioma', nome: 'Versão em outro idioma', ex: 'Inglês, espanhol ou outro, com troca de idioma no site.', min: 1000, max: 2000, sem: 1 },
    { id: 'textos', nome: 'Ajuda para escrever os textos', ex: 'Eu organizo e escrevo os textos com você, a partir de uma conversa.', min: 600, max: 1200, sem: 1 },
    { id: 'anima', nome: 'Animações e interações especiais', ex: 'Uma experiência que surpreende, como a deste portfólio.', min: 800, max: 2000, sem: 1 }
  ];

  var JATEM = [
    { id: 'logo', nome: 'Logo e cores da marca' },
    { id: 'txt', nome: 'Textos prontos' },
    { id: 'fotos', nome: 'Fotos e imagens' },
    { id: 'dominio', nome: 'Domínio (www.seunome.com.br)' }
  ];

  var st = { tipo: null, tam: 0, extras: {}, tem: {}, urgente: false, cuidado: false, passo: 0 };

  function brl(n) { return 'R$ ' + Math.round(n).toLocaleString('pt-BR'); }
  function arred(n) { return Math.round(n / 100) * 100; }
  function tipo() { return TIPOS.filter(function (t) { return t.id === st.tipo; })[0]; }
  function extrasValidos() { var t = tipo(); return t ? EXTRAS.filter(function (e) { return !(e.nao || []).includes(t.id); }) : []; }

  function calc() {
    var t = tipo(); if (!t) return null;
    var min = t.min, max = t.max, s0 = t.sem[0], s1 = t.sem[1];
    if (t.tam) {
      var qtd = t.tam.opcoes[st.tam], a_mais = Math.max(0, qtd - t.tam.base);
      min += a_mais * t.tam.exMin; max += a_mais * t.tam.exMax;
      var sx = Math.ceil(a_mais / (t.id === 'sistema' ? 3 : 4)); s0 += sx; s1 += sx;
    }
    if (!t.simples) extrasValidos().forEach(function (e) { if (st.extras[e.id]) { min += e.min; max += e.max; s0 += e.sem; s1 += e.sem; } });
    if (st.urgente) { min *= 1.3; max *= 1.3; s0 = Math.max(1, Math.ceil(s0 * 0.6)); s1 = Math.max(s0, Math.ceil(s1 * 0.6)); }
    return { min: arred(min), max: arred(max), s0: s0, s1: s1 };
  }

  function passos() {
    var t = tipo();
    var p = ['tipo'];
    if (t && t.tam) p.push('tam');
    if (!t || !t.simples) p.push('extras', 'tem');
    p.push('prazo', 'voce');
    return p;
  }

  var ROT = { tipo: 'O que você precisa?', tam: 'Qual o tamanho?', extras: 'Precisa de algo a mais?', tem: 'O que você já tem?', prazo: 'Prazo e cuidado depois', voce: 'Quase lá: quem é você?' };
  var AJ = {
    tipo: 'Escolha o que mais parece com o seu projeto. Dá para ajustar na conversa.',
    tam: 'Não precisa ser exato. É só para eu ter uma ideia do tamanho.',
    extras: 'Marque só o que for necessário. Se não souber, pode pular.',
    tem: 'Isso me ajuda a saber por onde começar. Não muda o valor.',
    prazo: 'O prazo normal já é o mais seguro para o seu projeto.',
    voce: 'A mensagem vai pronta para o meu WhatsApp. Você só confere e envia.'
  };

  /* ---------- montar o pop-up ---------- */
  var dlg = document.createElement('dialog');
  dlg.className = 'monte';
  dlg.setAttribute('aria-labelledby', 'm-tit');
  dlg.innerHTML =
    '<form method="dialog" class="m-caixa" novalidate>' +
      '<header class="m-topo"><p class="m-rot">Monte seu projeto · <span id="m-n">1</span> de <span id="m-tot">5</span></p>' +
      '<button type="button" class="m-fechar" aria-label="Fechar">✕</button>' +
      '<div class="m-barra" aria-hidden="true"><i id="m-prog"></i></div></header>' +
      '<div class="m-corpo"><h2 id="m-tit" tabindex="-1"></h2><p class="m-aj" id="m-aj"></p><div id="m-passo"></div></div>' +
      '<footer class="m-pe">' +
        '<div class="m-est" aria-live="polite"><span class="m-est-rot">Estimativa</span><strong id="m-valor">Escolha uma opção</strong><span id="m-prazo"></span></div>' +
        '<div class="m-acoes"><button type="button" class="m-voltar">Voltar</button><button type="button" class="m-seguir btn p">Continuar</button></div>' +
      '</footer>' +
    '</form>';
  document.body.appendChild(dlg);

  var $ = function (s) { return dlg.querySelector(s); };
  var corpo = $('#m-passo'), seguir = $('.m-seguir'), voltar = $('.m-voltar');

  function opcao(tipoInput, nome, valor, marcado, titulo, ex, preco) {
    return '<label class="m-op"><input type="' + tipoInput + '" name="' + nome + '" value="' + valor + '"' + (marcado ? ' checked' : '') + '>' +
      '<span class="m-op-in"><b>' + titulo + '</b>' + (ex ? '<small>' + ex + '</small>' : '') + '</span>' +
      (preco ? '<span class="m-op-preco">' + preco + '</span>' : '') + '</label>';
  }

  function render() {
    var ps = passos(), id = ps[st.passo], t = tipo();
    $('#m-n').textContent = st.passo + 1; $('#m-tot').textContent = ps.length;
    $('#m-prog').style.width = ((st.passo + 1) / ps.length * 100) + '%';
    $('#m-tit').textContent = ROT[id]; $('#m-aj').textContent = AJ[id];
    var h = '';
    if (id === 'tipo') {
      h = '<div class="m-grade">' + TIPOS.map(function (x) {
        return opcao('radio', 'tipo', x.id, st.tipo === x.id, x.nome, x.ex, 'a partir de ' + brl(x.min));
      }).join('') + '</div>';
    } else if (id === 'tam') {
      h = '<p class="m-perg">' + t.tam.rot + '</p><div class="m-linha">' + t.tam.opcoes.map(function (q, i) {
        return opcao('radio', 'tam', i, st.tam === i, t.tam.rotulos[i] + ' ' + t.tam.un);
      }).join('') + '</div>';
    } else if (id === 'extras') {
      h = '<div class="m-grade">' + extrasValidos().map(function (e) {
        return opcao('checkbox', 'extra', e.id, st.extras[e.id], e.nome, e.ex, '+ ' + brl(e.min) + ' a ' + brl(e.max));
      }).join('') + '</div>';
    } else if (id === 'tem') {
      h = '<div class="m-linha m-chips">' + JATEM.map(function (j) { return opcao('checkbox', 'tem', j.id, st.tem[j.id], j.nome); }).join('') + '</div>';
    } else if (id === 'prazo') {
      h = '<p class="m-perg">Prazo</p><div class="m-linha">' +
        opcao('radio', 'prazo', 'n', !st.urgente, 'Normal', 'O tempo certo para fazer bem feito.') +
        opcao('radio', 'prazo', 'u', st.urgente, 'Urgente', 'Entrego em menos tempo, com acréscimo de 30%.') + '</div>' +
        '<p class="m-perg">Depois do site no ar</p><div class="m-linha">' +
        opcao('checkbox', 'cuidado', '1', st.cuidado, 'Quero cuidado mensal', 'Ajustes, atualizações e melhorias todo mês: de R$ 350 a R$ 900 por mês, conforme o volume.') + '</div>';
    } else if (id === 'voce') {
      h = '<div class="m-campos">' +
        '<label class="m-campo"><span>Seu nome</span><input id="m-nome" autocomplete="name" required></label>' +
        '<label class="m-campo"><span>Empresa ou projeto <i>(opcional)</i></span><input id="m-emp" autocomplete="organization"></label>' +
        '<label class="m-campo m-largo"><span>Conte em poucas palavras o que você quer resolver</span><textarea id="m-desc" rows="3" placeholder="Ex.: quero que meus clientes agendem horário pelo site"></textarea></label>' +
        '</div><div class="m-resumo" id="m-resumo"></div>';
    }
    corpo.innerHTML = h;
    if (id === 'voce') { ['m-nome', 'm-emp', 'm-desc'].forEach(function (k) { var el = $('#' + k); el.value = st[k] || ''; el.addEventListener('input', function () { st[k] = el.value; botoes(); }); }); resumoFinal(); }
    voltar.hidden = st.passo === 0;
    seguir.textContent = id === 'voce' ? 'Enviar pelo WhatsApp →' : 'Continuar';
    atualiza(); botoes();
  }

  function botoes() {
    var id = passos()[st.passo];
    var ok = id === 'tipo' ? !!st.tipo : id === 'voce' ? !!(st['m-nome'] || '').trim() : true;
    seguir.disabled = !ok;
  }

  function atualiza() {
    var c = calc();
    $('#m-valor').textContent = c ? brl(c.min) + ' a ' + brl(c.max) : 'Escolha uma opção';
    $('#m-prazo').textContent = c ? 'prazo estimado: ' + (c.s0 === c.s1 ? c.s0 : c.s0 + ' a ' + c.s1) + ' semanas' + (st.cuidado ? ' · + cuidado mensal' : '') : '';
  }

  function linhas() {
    var t = tipo(), c = calc(), L = [];
    L.push(['O que precisa', t.nome + (t.tam ? ' · ' + t.tam.rotulos[st.tam].toLowerCase() + ' ' + t.tam.un : '')]);
    if (!t.simples) {
      var ex = extrasValidos().filter(function (e) { return st.extras[e.id]; }).map(function (e) { return e.nome; });
      L.push(['A mais', ex.length ? ex.join('; ') : 'nada']);
      var tem = JATEM.filter(function (j) { return st.tem[j.id]; }).map(function (j) { return j.nome; });
      var falta = JATEM.filter(function (j) { return !st.tem[j.id]; }).map(function (j) { return j.nome; });
      L.push(['Já tem', tem.length ? tem.join('; ') : 'nada ainda']);
      if (falta.length) L.push(['Ainda não tem', falta.join('; ')]);
    }
    L.push(['Prazo', st.urgente ? 'urgente' : 'normal']);
    L.push(['Cuidado mensal', st.cuidado ? 'sim, tem interesse' : 'não por enquanto']);
    L.push(['Estimativa no site', brl(c.min) + ' a ' + brl(c.max) + ' · ' + c.s0 + ' a ' + c.s1 + ' semanas']);
    return L;
  }

  function resumoFinal() {
    var el = $('#m-resumo'); if (!el) return;
    el.innerHTML = '<p class="m-perg">Resumo do seu pedido</p><dl>' + linhas().map(function (l) { return '<dt>' + l[0] + '</dt><dd>' + l[1] + '</dd>'; }).join('') + '</dl>' +
      '<p class="m-nota">É uma estimativa. O valor final é fechado depois de uma conversa rápida, quando eu entendo os detalhes.</p>';
  }

  function enviar() {
    var nome = (st['m-nome'] || '').trim(), emp = (st['m-emp'] || '').trim(), desc = (st['m-desc'] || '').trim();
    var msg = 'Olá, Joander! Montei meu projeto pelo site.\n\n*Nome:* ' + nome + (emp ? '\n*Empresa/projeto:* ' + emp : '') +
      (desc ? '\n\n*O que quero resolver:*\n' + desc : '') + '\n\n' +
      linhas().map(function (l) { return '*' + l[0] + ':* ' + l[1]; }).join('\n');
    window.open('https://wa.me/' + ZAP + '?text=' + encodeURIComponent(msg), '_blank', 'noopener');
  }

  dlg.addEventListener('change', function (e) {
    var i = e.target;
    if (i.name === 'tipo') { st.tipo = i.value; st.tam = 0; }
    else if (i.name === 'tam') st.tam = +i.value;
    else if (i.name === 'extra') st.extras[i.value] = i.checked;
    else if (i.name === 'tem') st.tem[i.value] = i.checked;
    else if (i.name === 'prazo') st.urgente = i.value === 'u';
    else if (i.name === 'cuidado') st.cuidado = i.checked;
    atualiza(); botoes();
  });
  dlg.addEventListener('dblclick', function (e) { if (e.target.closest('.m-op') && passos()[st.passo] === 'tipo') ir(1); });
  function ir(d) {
    var ps = passos();
    if (d > 0 && st.passo === ps.length - 1) { enviar(); return; }
    st.passo = Math.max(0, Math.min(ps.length - 1, st.passo + d));
    render(); corpo.parentNode.scrollTop = 0; $('#m-tit').focus({ preventScroll: true });
  }
  seguir.addEventListener('click', function () { if (!seguir.disabled) ir(1); });
  voltar.addEventListener('click', function () { ir(-1); });
  $('.m-fechar').addEventListener('click', function () { dlg.close(); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('close', function () { document.documentElement.classList.remove('monte-aberto'); if (window.MONTE_SAIR) location.href = '/'; });

  function abrir(e) {
    if (e) e.preventDefault();
    if (dlg.open) return;
    render();
    document.documentElement.classList.add('monte-aberto');
    dlg.showModal();
    $('#m-tit').focus({ preventScroll: true });
  }
  window.abrirMonte = abrir;
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href="/proposta/"],a[href="#monte"],[data-monte]');
    if (a) abrir(e);
  });
  if (location.hash === '#monte' || window.MONTE_AUTO) abrir();
})();
