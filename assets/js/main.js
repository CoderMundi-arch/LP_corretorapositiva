/* Positiva Corretora — interações e animações (sem build) */
(function () {
  'use strict';

  var WA = '557141410026';
  var doc = document.documentElement;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasGsap = !!(window.gsap && window.ScrollTrigger);
  var animate = hasGsap && !reduce;
  var finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  if (!animate) doc.classList.remove('anim');

  /* ---------- Lenis ---------- */
  var lenis = null;
  if (animate && finePointer && window.Lenis) {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    gsap.registerPlugin(ScrollTrigger);
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  } else if (hasGsap) {
    gsap.registerPlugin(ScrollTrigger);
  }

  var header = $('.hdr');
  function hdrH() { return header ? header.offsetHeight : 0; }

  function scrollToEl(el) {
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset: el.id === 'inicio' ? 0 : -hdrH() + 1, duration: 1.2 });
    else el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }

  /* ---------- Menu mobile ---------- */
  var burger = $('.burger');
  function setMenu(open) {
    doc.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    if (lenis) open ? lenis.stop() : lenis.start();
    document.body.style.overflow = open ? 'hidden' : '';
  }
  if (burger) {
    burger.addEventListener('click', function () { setMenu(!doc.classList.contains('menu-open')); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && doc.classList.contains('menu-open')) { setMenu(false); burger.focus(); }
    });
  }

  /* ---------- Âncoras ---------- */
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      if (id.length < 2) return;
      var el = document.getElementById(id.slice(1));
      if (!el) return;
      e.preventDefault();
      if (doc.classList.contains('menu-open')) setMenu(false);
      var dlg = a.closest('dialog');
      if (dlg && dlg.open) { dlg.close(); if (lenis) lenis.start(); }
      var q = a.getAttribute('data-quote');
      if (q) preselect(q);
      scrollToEl(el);
      history.replaceState(null, '', id);
    });
  });

  /* ---------- Header: estado ao rolar ---------- */
  var lastY = window.scrollY;
  function onScroll() {
    var y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 24);
    var hide = y > 600 && y > lastY + 4 && !doc.classList.contains('menu-open');
    if (y < lastY - 4 || y < 600) header.classList.remove('is-hidden');
    else if (hide) header.classList.add('is-hidden');
    lastY = y;
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  header.addEventListener('focusin', function () { header.classList.remove('is-hidden'); });

  /* Link ativo no menu */
  var navLinks = $$('.nav ul a');
  if ('IntersectionObserver' in window) {
    var secIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        navLinks.forEach(function (l) {
          l.classList.toggle('is-current', l.getAttribute('href') === '#' + en.target.id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['inicio', 'solucoes', 'sobre', 'seguradoras', 'contato'].forEach(function (id) {
      var s = document.getElementById(id); if (s) secIO.observe(s);
    });
  }

  /* ---------- Faixa de seguradoras ---------- */
  var track = $('.marquee-track');
  if (track && !reduce) {
    $$('li', track).forEach(function (li) {
      var c = li.cloneNode(true);
      c.setAttribute('aria-hidden', 'true');
      $('img', c).alt = '';
      track.appendChild(c);
    });
  }
  var mToggle = $('.marquee-toggle');
  if (mToggle) mToggle.addEventListener('click', function () {
    var p = mToggle.getAttribute('aria-pressed') !== 'true';
    mToggle.setAttribute('aria-pressed', String(p));
    mToggle.setAttribute('aria-label', p ? 'Retomar a faixa de logotipos' : 'Pausar a faixa de logotipos');
    $('.marquee').classList.toggle('is-paused', p);
  });

  /* ---------- Soluções ---------- */
  var items = $$('.sol-item');
  var panels = $$('.sol-panel');
  var desk = matchMedia('(min-width: 1024px)');
  function activate(id) {
    items.forEach(function (b) {
      var on = b.getAttribute('data-target') === id;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', String(on));
    });
    panels.forEach(function (p) {
      var on = p.id === id;
      p.classList.toggle('is-active', on);
      if (desk.matches) p.setAttribute('aria-hidden', String(!on)); else p.removeAttribute('aria-hidden');
      $$('a', p).forEach(function (a) { if (desk.matches && !on) a.setAttribute('tabindex', '-1'); else a.removeAttribute('tabindex'); });
    });
  }
  items.forEach(function (b) {
    var id = b.getAttribute('data-target');
    b.addEventListener('click', function () { activate(id); });
    if (finePointer) b.addEventListener('mouseenter', function () { activate(id); });
    b.addEventListener('focus', function () { activate(id); });
  });
  function syncPanels() { var a = $('.sol-item.is-active'); activate(a ? a.getAttribute('data-target') : 'sol-auto'); }
  desk.addEventListener ? desk.addEventListener('change', syncPanels) : desk.addListener(syncPanels);
  syncPanels();

  /* Trilho mobile */
  var stage = $('.sol-stage');
  var railBtns = $$('.sol-rail-nav button');
  function railState() {
    if (!railBtns.length) return;
    railBtns[0].disabled = stage.scrollLeft < 8;
    railBtns[1].disabled = stage.scrollLeft + stage.clientWidth > stage.scrollWidth - 8;
  }
  railBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      var w = panels[0].getBoundingClientRect().width + 14;
      stage.scrollBy({ left: w * Number(b.getAttribute('data-dir')), behavior: reduce ? 'auto' : 'smooth' });
    });
  });
  if (stage) { stage.addEventListener('scroll', railState, { passive: true }); railState(); }

  /* ---------- Assistente de cotação ---------- */
  var form = $('#wiz');
  var steps = $$('.wiz-step', form);
  var cur = 0;
  var back = $('#wiz-back');
  var bar = $('#wiz-bar');
  var stepN = $('#wiz-step-n');
  var tel = $('#f-tel');
  var nome = $('#f-nome');
  var det = $('#f-det');
  var send = $('#wiz-send');
  var hints = {
    'Seguro Automóvel': 'Ex.: modelo e ano do veículo, CEP de pernoite, se já tem seguro.',
    'Plano de Saúde': 'Ex.: quantas pessoas e idades, se é plano individual, familiar ou empresarial.',
    'Seguro Residencial': 'Ex.: casa ou apartamento, própria ou alugada, bairro.',
    'Seguro de Vida': 'Ex.: sua idade, profissão e quem você quer proteger.',
    'Seguro Empresarial': 'Ex.: ramo da empresa, tamanho do espaço, número de colaboradores.',
    'Seguro de Embarcações': 'Ex.: tipo e tamanho da embarcação, ano e onde fica guardada.',
    'Consórcio': 'Ex.: imóvel, veículo ou serviço, valor de crédito e parcela que cabe no bolso.',
    'Financiamento': 'Ex.: o que deseja financiar e o valor aproximado.',
    'Outra solução': 'Conte o que você quer proteger ou planejar.'
  };

  function maskPhone(v) {
    var d = v.replace(/\D/g, '').slice(0, 11);
    if (d.length <= 2) return d.length ? '(' + d : '';
    if (d.length <= 6) return '(' + d.slice(0, 2) + ') ' + d.slice(2);
    if (d.length <= 10) return '(' + d.slice(0, 2) + ') ' + d.slice(2, 6) + '-' + d.slice(6);
    return '(' + d.slice(0, 2) + ') ' + d.slice(2, 7) + '-' + d.slice(7);
  }
  tel.addEventListener('input', function () { tel.value = maskPhone(tel.value); clearErr(tel, 'err-tel'); });
  nome.addEventListener('input', function () { clearErr(nome, 'err-nome'); });

  function setErr(input, id, msg) { $('#' + id).textContent = msg; if (input) { input.setAttribute('aria-invalid', 'true'); input.focus(); } }
  function clearErr(input, id) { $('#' + id).textContent = ''; if (input) input.removeAttribute('aria-invalid'); }

  function tipo() { var r = $('input[name="tipo"]:checked', form); return r ? r.value : ''; }

  function validate(i) {
    if (i === 0 && !tipo()) { setErr(null, 'err-tipo', 'Escolha uma opção para continuar.'); $('input[name="tipo"]', form).focus(); return false; }
    if (i === 1) {
      var n = nome.value.trim();
      if (n.length < 2) { setErr(nome, 'err-nome', 'Informe seu nome para continuarmos.'); return false; }
    }
    if (i === 2) {
      var d = tel.value.replace(/\D/g, '');
      if (d.length < 10 || d.length > 11 || /^(\d)\1+$/.test(d)) { setErr(tel, 'err-tel', 'Informe um telefone válido com DDD, por exemplo (71) 98765-4321.'); return false; }
    }
    return true;
  }

  function message() {
    var lines = ['Olá, Positiva! Meu nome é ' + nome.value.trim() + ' e gostaria de uma cotação de ' + tipo() + '.', '', 'WhatsApp: ' + tel.value];
    var c = $('#f-cidade').value.trim();
    if (c) lines.push('Cidade: ' + c);
    var x = det.value.trim();
    if (x) lines.push('Detalhes: ' + x);
    lines.push('', '(Mensagem enviada pelo site)');
    return lines.join('\n');
  }

  function show(i, dir) {
    var from = steps[cur], to = steps[i];
    cur = i;
    var fin = function () {
      steps.forEach(function (s, k) { s.hidden = k !== i; s.classList.toggle('is-active', k === i); });
      if (i === 4) {
        var m = message();
        $('#wiz-preview').textContent = m;
        send.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(m);
      }
      if (i === 3) det.placeholder = hints[tipo()] || det.placeholder;
      back.hidden = i === 0;
      form.classList.toggle('is-last', i === 4);
      bar.style.width = ((i + 1) / steps.length * 100) + '%';
      stepN.textContent = 'Etapa ' + (i + 1);
      var focusEl = i === 1 ? nome : i === 2 ? tel : $('.wiz-q', to);
      if (focusEl) focusEl.focus({ preventScroll: true });
      if (animate) gsap.fromTo(to, { autoAlpha: 0, x: 28 * dir }, { autoAlpha: 1, x: 0, duration: .5, ease: 'power3.out', clearProps: 'all' });
    };
    if (animate && from !== to) gsap.to(from, { autoAlpha: 0, x: -20 * dir, duration: .22, ease: 'power2.in', onComplete: function () { gsap.set(from, { clearProps: 'all' }); fin(); } });
    else fin();
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!validate(cur)) return;
    if (cur < steps.length - 1) show(cur + 1, 1);
  });
  back.addEventListener('click', function () { if (cur > 0) show(cur - 1, -1); });
  $$('input[name="tipo"]', form).forEach(function (r) {
    r.addEventListener('change', function () {
      clearErr(null, 'err-tipo');
      if (cur === 0) setTimeout(function () { if (cur === 0) show(1, 1); }, 280);
    });
  });
  /* Enter no campo de detalhes não envia; Ctrl+Enter avança */
  det.addEventListener('keydown', function (e) { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); form.requestSubmit ? form.requestSubmit() : form.submit(); } });

  function preselect(v) {
    var r = $$('input[name="tipo"]', form).filter(function (x) { return x.value === v; })[0];
    if (!r) return;
    r.checked = true;
    clearErr(null, 'err-tipo');
    if (cur === 0) setTimeout(function () { show(1, 1); }, 650);
  }

  /* ---------- FAQ: um aberto por vez ---------- */
  var qas = $$('.qa');
  qas.forEach(function (d) {
    d.addEventListener('toggle', function () {
      if (d.open) qas.forEach(function (o) { if (o !== d) o.open = false; });
    });
  });

  /* ---------- WhatsApp flutuante ---------- */
  var wa = $('.wa-float');
  var hero = $('.hero');
  var finalSec = $('.final');
  if ('IntersectionObserver' in window && wa) {
    var heroIn = true, finalIn = false;
    var upd = function () { wa.classList.toggle('is-on', !heroIn && !finalIn); };
    new IntersectionObserver(function (e) { heroIn = e[0].isIntersecting; upd(); }, { threshold: 0.15 }).observe(hero);
    new IntersectionObserver(function (e) { finalIn = e[0].isIntersecting; upd(); }, { threshold: 0.2 }).observe(finalSec);
  }

  /* ---------- Vídeos (reels): prévia muda só quando visível ---------- */
  var reelVids = $$('.reel__media video');
  var reelOn = [];
  var playReel = function (v) {
    if (reduce || document.hidden) return;
    var dlg = document.getElementById('vshort');
    if (dlg && dlg.open) return;
    if (!v.src) v.src = v.getAttribute('data-src');
    var pr = v.play();
    if (pr && pr.then) pr.then(function () { v.classList.add('is-playing'); }).catch(function () {});
  };
  var pauseReels = function () { reelVids.forEach(function (v) { if (!v.paused) v.pause(); }); };
  var playReels = function () { reelOn.forEach(playReel); };
  if (reelVids.length && 'IntersectionObserver' in window && !reduce) {
    var rio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var v = en.target;
        if (en.isIntersecting) { if (reelOn.indexOf(v) < 0) reelOn.push(v); playReel(v); }
        else { reelOn = reelOn.filter(function (x) { return x !== v; }); if (!v.paused) v.pause(); }
      });
    }, { threshold: .35 });
    reelVids.forEach(function (v) { rio.observe(v); });
    document.addEventListener('visibilitychange', function () { document.hidden ? pauseReels() : playReels(); });
  }

  /* ---------- Vídeo flutuante (estilo Stories) ---------- */
  var bubble = document.getElementById('vbubble');
  var vs = document.getElementById('vshort');
  if (bubble && vs) {
    var pv = $('video', bubble);
    var vid = $('video', vs);
    var vbar = $('.vshort__bar', vs);
    var vfill = $('span', vbar);
    var muteBtn = $('.vshort__mute', vs);
    var vtoggle = $('.vshort__toggle', vs);
    var toast = $('.vshort__toast', vs);
    try { if (sessionStorage.getItem('positiva-vbubble') === '0') bubble.classList.add('is-dismissed'); } catch (err) {}

    /* aparece depois da primeira dobra, para não cobrir o hero */
    /* o nome "Visite a Positiva Corretora" surge quando a bolha aparece e sai em 5 s */
    var labelTimer = null, wasVis = false;
    var showLabel = function () {
      bubble.classList.add('is-label');
      clearTimeout(labelTimer);
      labelTimer = setTimeout(function () { bubble.classList.remove('is-label'); }, 5000);
    };
    var bubbleVis = function () {
      var v = window.scrollY > hero.offsetHeight * 0.55;
      bubble.classList.toggle('is-visible', v);
      if (v && !wasVis) setTimeout(showLabel, 450);
      if (!v) { clearTimeout(labelTimer); bubble.classList.remove('is-label'); }
      wasVis = v;
    };
    window.addEventListener('scroll', bubbleVis, { passive: true });
    bubbleVis();

    var startPreview = function () {
      if (reduce || document.hidden || bubble.classList.contains('is-dismissed') || vs.open) return;
      if (!pv.src) pv.src = pv.getAttribute('data-src');
      var pr = pv.play();
      if (pr && pr.then) pr.then(function () { pv.classList.add('is-playing'); }).catch(function () {});
    };
    var stopPreview = function () { if (!pv.paused) pv.pause(); };
    window.addEventListener('load', function () { setTimeout(startPreview, 1500); });
    document.addEventListener('visibilitychange', function () { document.hidden ? stopPreview() : startPreview(); });

    var setMuted = function (m) {
      vid.muted = m;
      muteBtn.setAttribute('aria-pressed', String(m));
      muteBtn.setAttribute('aria-label', m ? 'Ativar som' : 'Desativar som');
    };
    var setPaused = function (p) {
      vs.classList.toggle('is-paused', p);
      vtoggle.setAttribute('aria-label', p ? 'Reproduzir vídeo' : 'Pausar vídeo');
    };
    var playVid = function () {
      var pr = vid.play();
      if (pr && pr.catch) pr.catch(function () { setMuted(true); vid.play().catch(function () { setPaused(true); }); });
    };
    var defSrc = vid.getAttribute('data-src'), defPoster = vid.getAttribute('poster'), defLabel = vs.getAttribute('aria-label');
    var openShort = function (src, poster, label) {
      src = typeof src === 'string' ? src : defSrc;
      if (vid.getAttribute('src') !== src) {
        vid.setAttribute('poster', poster || defPoster);
        vid.src = src;
        vfill.style.width = '0%';
      }
      vs.setAttribute('aria-label', label || defLabel);
      stopPreview(); pauseReels();
      vs.showModal();
      if (lenis) lenis.stop();
      try { vid.currentTime = 0; } catch (err) {}
      setMuted(false); setPaused(false); playVid();
    };
    $('.vbubble__open', bubble).addEventListener('click', function () { openShort(); });
    $$('.reel__btn').forEach(function (b) {
      b.addEventListener('click', function () { openShort(b.getAttribute('data-video'), b.getAttribute('data-poster'), b.getAttribute('data-label')); });
    });
    $('.vbubble__dismiss', bubble).addEventListener('click', function () {
      bubble.classList.add('is-dismissed'); stopPreview();
      try { sessionStorage.setItem('positiva-vbubble', '0'); } catch (err) {}
    });

    vtoggle.addEventListener('click', function () { vid.paused ? playVid() : vid.pause(); });
    vid.addEventListener('play', function () { setPaused(false); });
    vid.addEventListener('pause', function () { setPaused(true); });
    vid.addEventListener('ended', function () { setPaused(true); });
    muteBtn.addEventListener('click', function () { setMuted(!vid.muted); if (vid.paused) playVid(); });

    var vtick = function () {
      if (vid.duration) {
        var pct = vid.currentTime / vid.duration * 100;
        vfill.style.width = pct + '%';
        vbar.setAttribute('aria-valuenow', String(Math.round(pct)));
      }
      if (vs.open && !vid.paused) requestAnimationFrame(vtick);
    };
    vid.addEventListener('playing', function () { requestAnimationFrame(vtick); });
    vid.addEventListener('timeupdate', vtick);
    vbar.addEventListener('click', function (e) {
      var r = vbar.getBoundingClientRect();
      if (vid.duration) vid.currentTime = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * vid.duration;
      vtick();
    });
    vbar.addEventListener('keydown', function (e) {
      if (!vid.duration) return;
      if (e.key === 'ArrowRight') { vid.currentTime = Math.min(vid.duration, vid.currentTime + 5); e.preventDefault(); }
      if (e.key === 'ArrowLeft') { vid.currentTime = Math.max(0, vid.currentTime - 5); e.preventDefault(); }
      vtick();
    });
    vs.addEventListener('keydown', function (e) {
      if (e.key === ' ' && e.target === vs) { e.preventDefault(); vid.paused ? playVid() : vid.pause(); }
      if (e.key === 'm' || e.key === 'M') setMuted(!vid.muted);
    });
    $$('button[data-close]', vs).forEach(function (b) { b.addEventListener('click', function () { vs.close(); }); });
    vs.addEventListener('click', function (e) { if (e.target === vs) vs.close(); });
    vs.addEventListener('close', function () { vid.pause(); if (lenis) lenis.start(); startPreview(); playReels(); });

    $('.vshort__share', vs).addEventListener('click', function () {
      var url = location.href.split('#')[0];
      var data = { title: 'Positiva Corretora de Seguros', text: 'Conheça a Positiva Corretora de Seguros: seguros, saúde, consórcios e financiamentos desde 2013.', url: url };
      var msg = function (t) { toast.textContent = t; toast.classList.add('is-on'); setTimeout(function () { toast.classList.remove('is-on'); }, 2200); };
      if (navigator.share) { navigator.share(data).catch(function () {}); return; }
      if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { msg('Link copiado!'); }, function () { msg(url); });
      else msg(url);
    });
  }

  /* ---------- Ano do rodapé ---------- */
  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---------- Botões magnéticos ---------- */
  if (animate && finePointer) {
    $$('[data-magnetic]').forEach(function (b) {
      var xTo = gsap.quickTo(b, 'x', { duration: .5, ease: 'power3' });
      var yTo = gsap.quickTo(b, 'y', { duration: .5, ease: 'power3' });
      b.addEventListener('mousemove', function (e) {
        var r = b.getBoundingClientRect();
        xTo((e.clientX - r.left - r.width / 2) * 0.18);
        yTo((e.clientY - r.top - r.height / 2) * 0.28);
      });
      b.addEventListener('mouseleave', function () { xTo(0); yTo(0); });
    });
  }

  if (!animate) return;

  /* =================== Animações =================== */

  /* Divide títulos em palavras, preservando <em> */
  function split(el) {
    var out = [];
    var walk = function (node, wrapEm) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            var w = document.createElement('span'); w.className = 'w';
            var wi = document.createElement('span'); wi.className = 'wi'; wi.textContent = part;
            w.appendChild(wi); frag.appendChild(w); out.push(wi);
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') {
          walk(n);
        }
      });
    };
    el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
    walk(el);
    $$('.w', el).forEach(function (w) { w.setAttribute('aria-hidden', 'true'); });
    /* pontuação colada à palavra anterior (ex.: <em>seu</em>.) não quebra sozinha */
    $$('.w', el).forEach(function (w) {
      var prev = w.previousSibling;
      if (!/^[.,!?;:]/.test(w.textContent) || !prev || prev.nodeType !== 1) return;
      var glue = document.createElement('span');
      glue.style.whiteSpace = 'nowrap';
      prev.parentNode.insertBefore(glue, prev);
      glue.appendChild(prev); glue.appendChild(w);
    });
    return out;
  }

  var splits = $$('[data-split]').map(function (el) { return { el: el, words: split(el) }; });

  /* Hero */
  var heroTitle = splits[0];
  var tl = gsap.timeline({ defaults: { ease: 'power4.out' }, delay: .1 });
  tl.fromTo('.q', { scale: .86, autoAlpha: 0 }, {
    scale: 1, autoAlpha: 1, duration: 1.3, stagger: { each: .09, from: 'random' }, ease: 'expo.out',
    onComplete: function () { $$('.q').forEach(function (q) { q.classList.add('is-in'); }); gsap.set('.q', { clearProps: 'transform,opacity,visibility' }); }
  }, 0)
    .fromTo('.hero .eyebrow', { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: .8, onComplete: markIn }, .15)
    .fromTo(heroTitle.words, { yPercent: 115 }, { yPercent: 0, duration: 1.1, stagger: .045 }, .2)
    .fromTo('.hero-in:not(.eyebrow)', { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: .9, stagger: .1, onComplete: markIn }, .6)
    .fromTo('.chip', { autoAlpha: 0, y: 16, scale: .96 }, { autoAlpha: 1, y: 0, scale: 1, duration: .8, stagger: .15, ease: 'back.out(1.6)', onComplete: markIn }, .95);

  function markIn() {
    this.targets().forEach(function (t) { t.classList.add('is-in'); });
    gsap.set(this.targets(), { clearProps: 'transform,opacity,visibility' });
  }

  /* Contador do hero */
  $$('[data-count]').forEach(function (el) {
    var end = Number(el.getAttribute('data-count'));
    var plain = el.hasAttribute('data-plain');
    var o = { v: plain ? end - 13 : 0 };
    gsap.to(o, { v: end, duration: 1.6, ease: 'power2.out', delay: .9, onUpdate: function () { el.textContent = plain ? Math.round(o.v) : Math.round(o.v).toLocaleString('pt-BR'); } });
  });

  /* Parallax leve na saída do hero */
  gsap.to('.quad', { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  /* Títulos das seções */
  splits.slice(1).forEach(function (s) {
    gsap.fromTo(s.words, { yPercent: 115 }, {
      yPercent: 0, duration: 1, stagger: .04, ease: 'power4.out',
      scrollTrigger: { trigger: s.el, start: 'top 86%', once: true }
    });
  });

  /* Reveals */
  ScrollTrigger.batch('.reveal', {
    start: 'top 88%', once: true,
    onEnter: function (els) {
      gsap.fromTo(els, { autoAlpha: 0, y: 32, filter: 'blur(6px)' }, {
        autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: .9, stagger: .08, ease: 'power3.out',
        onComplete: function () { els.forEach(function (e) { e.classList.add('is-in'); }); gsap.set(els, { clearProps: 'all' }); }
      });
    }
  });

  /* Imagens que crescem */
  $$('.img-grow img').forEach(function (img) {
    gsap.fromTo(img, { scale: 1.14 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: img.parentNode, start: 'top bottom', end: 'bottom 40%', scrub: true } });
  });

  /* Sobre: 2013 desliza */
  gsap.fromTo('.about-num', { xPercent: 12 }, { xPercent: -4, ease: 'none', scrollTrigger: { trigger: '.about', start: 'top bottom', end: 'bottom top', scrub: true } });

  /* Como funciona: linha se desenha e pontos acendem */
  var mm = gsap.matchMedia();
  mm.add('(min-width: 1024px)', function () {
    var list = $('.steps-list');
    var stepsEls = $$('.step');
    ScrollTrigger.create({
      trigger: list, start: 'top 75%', end: 'bottom 55%', scrub: .6,
      onUpdate: function (self) {
        list.style.setProperty('--p', self.progress.toFixed(3));
        stepsEls.forEach(function (s, i) { s.classList.toggle('is-on', self.progress >= i / stepsEls.length + .02 || (i === 0 && self.progress > .01)); });
      }
    });
  });
  gsap.fromTo('.step', { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: .9, stagger: .12, ease: 'power3.out', scrollTrigger: { trigger: '.steps-list', start: 'top 85%', once: true }, clearProps: 'all' });

  /* Seções escuras abrindo como cortina */
  mm.add('(min-width: 768px)', function () {
    ['.quote', '.final'].forEach(function (sel) {
      gsap.fromTo(sel, { clipPath: 'inset(4% 3% 0% 3% round 40px)' }, {
        clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none',
        scrollTrigger: { trigger: sel, start: 'top bottom', end: 'top 30%', scrub: true }
      });
    });
    gsap.fromTo('.final-bg img', { scale: 1.12 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.final', start: 'top bottom', end: 'bottom bottom', scrub: true } });
  });


  /* =================== Camada premium de rolagem =================== */

  /* Barra de progresso da página */
  gsap.to('.scroll-prog span', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: .3 } });

  /* Faixa de seguradoras acelera e inverte com a rolagem */
  var mAnim = track && track.getAnimations ? track.getAnimations()[0] : null;
  if (mAnim) {
    var mRate = { v: 1 };
    var applyRate = function () { mAnim.playbackRate = mRate.v; };
    ScrollTrigger.create({
      start: 0, end: 'max',
      onUpdate: function (self) {
        var boost = Math.min(Math.abs(self.getVelocity()) / 450, 4);
        gsap.to(mRate, { v: self.direction * (1 + boost), duration: .25, overwrite: true, onUpdate: applyRate,
          onComplete: function () { gsap.to(mRate, { v: 1, duration: 1.4, ease: 'power2.out', onUpdate: applyRate }); } });
      }
    });
  }

  /* Manifesto: palavras acendem conforme a rolagem */
  $$('[data-mani]').forEach(function (el) {
    var words = [];
    var walk = function (node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            var w = document.createElement('span'); w.className = 'mw'; w.textContent = part;
            frag.appendChild(w); words.push(w);
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1) walk(n);
      });
    };
    walk(el);
    gsap.to(words, { opacity: 1, ease: 'none', stagger: .12,
      scrollTrigger: { trigger: el, start: 'top 82%', end: 'bottom 48%', scrub: .6 } });
  });

  /* Diferenciais: o item em foco acende */
  $$('.diffs-list li').forEach(function (li) {
    ScrollTrigger.create({
      trigger: li, start: 'top 62%', end: 'bottom 62%',
      onToggle: function (self) { li.classList.toggle('is-active', self.isActive); },
      onLeave: function () { li.classList.add('is-done'); },
      onEnterBack: function () { li.classList.remove('is-done'); }
    });
  });

  /* Sobre: a foto se revela como cortina */
  gsap.fromTo('.about-fig', { clipPath: 'inset(100% 0% 0% 0% round 32px)' }, {
    clipPath: 'inset(0% 0% 0% 0% round 32px)', duration: 1.5, ease: 'expo.inOut',
    scrollTrigger: { trigger: '.about-fig', start: 'top 82%', once: true }
  });

  /* Hero: os quadrantes se afastam e os selos sobem em velocidades diferentes */
  mm.add('(min-width: 1024px)', function () {
    var ht = gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: .5 } });
    ht.to('.q1', { x: -22, y: -22, rotate: -1.5, ease: 'none' }, 0)
      .to('.q2', { x: 22, y: -22, rotate: 1.5, ease: 'none' }, 0)
      .to('.q3', { x: -22, y: 22, rotate: 1.5, ease: 'none' }, 0)
      .to('.q4', { x: 22, y: 22, rotate: -1.5, ease: 'none' }, 0)
      .to('.chip-a', { y: -90, ease: 'none' }, 0)
      .to('.chip-b', { y: -170, ease: 'none' }, 0)
      .to('.hero-copy', { y: -70, autoAlpha: .15, ease: 'none' }, 0);
  });


  /* Manifesto: pílulas de foto crescem e o símbolo gira */
  gsap.fromTo('.mani-pic', { scale: .3 }, { scale: 1, ease: 'none', stagger: .2,
    scrollTrigger: { trigger: '.mani-text', start: 'top 85%', end: 'bottom 50%', scrub: .6 } });
  mm.add('(min-width: 1100px)', function () {
    var mt = gsap.timeline({ scrollTrigger: { trigger: '.manifesto', start: 'top bottom', end: 'bottom top', scrub: .6 } });
    mt.fromTo('.mani-mark', { rotate: -24, y: 80 }, { rotate: 12, y: -40, ease: 'none' }, 0)
      .fromTo('.mani-mark i:nth-child(1)', { x: 14, y: 14 }, { x: -10, y: -10, ease: 'none' }, 0)
      .fromTo('.mani-mark i:nth-child(2)', { x: -14, y: 14 }, { x: 10, y: -10, ease: 'none' }, 0)
      .fromTo('.mani-mark i:nth-child(3)', { x: 14, y: -14 }, { x: -10, y: 10, ease: 'none' }, 0)
      .fromTo('.mani-mark i:nth-child(4)', { x: -14, y: -14 }, { x: 10, y: 10, ease: 'none' }, 0);
  });

  /* Como funciona: a foto abre como cortina e a imagem desliza por dentro */
  gsap.fromTo('.steps-banner', { clipPath: 'inset(0% 7% 0% 7% round 32px)' }, {
    clipPath: 'inset(0% 0% 0% 0% round 32px)', ease: 'none',
    scrollTrigger: { trigger: '.steps-banner', start: 'top bottom', end: 'top 35%', scrub: .5 }
  });
  gsap.fromTo('.steps-banner img', { yPercent: -8 }, { yPercent: 8, ease: 'none',
    scrollTrigger: { trigger: '.steps-banner', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.fromTo('.steps-chip', { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: .9, ease: 'back.out(1.5)',
    scrollTrigger: { trigger: '.steps-banner', start: 'top 60%', once: true } });

  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
