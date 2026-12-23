'use strict';
/* CRUSH, BABY! — présentation. Le contenu vit dans /content. */
(() => {
  const { site, essai, chapitres, fragments, confessions, experiences, archives, sc } = CB;
  const T = CB.ui, EN = CB.lang === 'en';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const main = $('#main'), mast = $('#mast'), nav = $('#nav'), progress = $('#progress');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- utilitaires ---------- */
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // typographie française : espaces fines insécables avant ; : ! ? et dans les guillemets
  const fr = s => { let o = esc(s).replace(/&lt;(\/?)i&gt;/g, '<$1i>').replace(/\n/g, '<br>'); return EN ? o : o.replace(/ ([;:!?»])/g, ' $1').replace(/« /g, '« '); };
  const words = arr => arr.join(' ').replace(/<[^>]+>/g, '').split(/\s+/).length;
  const minutes = arr => Math.max(1, Math.round(words(arr) / 200));
  const chap = slug => chapitres.find(c => c.slug === slug);
  const R = (cls = '', d = 0) => `class="reveal${d ? ' reveal-d' + d : ''}${cls ? ' ' + cls : ''}"`;

  /* blocs d'un essai : "> " citation, "§ " intertitre, sinon paragraphe */
  const blocks = arr => arr.map(p =>
    p.startsWith('> ') ? `<blockquote ${R('pull')}><p>${fr(p.slice(2))}</p></blockquote>` :
    p.startsWith('§ ') ? `<h2 ${R()}>${fr(p.slice(2))}</h2>` :
    `<p ${R()}>${fr(p)}</p>`).join('');

  const row = (margin, body, mod = '') => `<div class="row ${mod}"><div class="margin">${margin}</div><div class="body">${body}</div></div>`;
  const sectionHead = (label, title, sub) => row(`<p class="anno">${label}</p>`, `<h2 class="section__title">${fr(title)}</h2>${sub ? `<p class="section__sub">${fr(sub)}</p>` : ''}`);

  const tocList = () => `<ol class="toc">${chapitres.map((c, i) => `
    <li ${R('', i % 3)}><a href="#/chapitre/${c.slug}">
      <span class="toc__n">${c.n}.</span>
      <span class="toc__t">${fr(c.titre)}</span>
      <span class="toc__go anno">${T.read} →</span>
      <span class="toc__e">${fr(c.exergue)}</span>
    </a></li>`).join('')}</ol>`;

  const scUrl = e => `${sc}/${e.slug}`;
  const epRow = (e, i) => `
    <li class="ep" data-ep="${e.slug}" ${R('', i % 3).replace('class="', 'data-r="')}>
      <span class="ep__n">${e.n}</span>
      <h3 class="ep__t">${fr(e.titre)}</h3>
      <span class="ep__dur anno">${e.duree}</span>
      <button class="ep__play anno" data-play="${e.slug}" aria-label="${esc(T.listenTo(e.titre))}"><span class="glyph" aria-hidden="true">▷</span><span class="lbl">${T.listen}</span></button>
      ${e.description ? `<p class="ep__d">${fr(e.description)}</p>` : ''}
      <p class="ep__ext anno"><a href="${scUrl(e)}" target="_blank" rel="noopener">SoundCloud ↗</a></p>
    </li>`;

  /* ---------- vues ---------- */
  const views = {
    index() {
      document.title = T.tagTitle;
      return `
      <section class="opening" aria-label="${T.opening}">
        <p class="opening__label anno">${fr(site.label)}</p>
        <div class="opening__main">
          <h1 class="opening__title">CRUSH,<br><em>BABY!</em></h1>
          <p class="opening__sub">${fr(site.sousTitre)}</p>
          <p class="opening__sign">${fr(site.signature)}</p>
        </div>
        <div class="opening__foot">
          <a class="invite" href="#manifeste" data-scroll>${T.start} <span aria-hidden="true">↓</span></a>
          <span class="anno">${T.formatsLine}</span>
        </div>
      </section>

      <div class="sheet">
        <section class="manifesto" id="manifeste" aria-label="${T.manifesto}">
          ${row(`<p class="anno">${T.foreword}</p>`, site.manifeste.map((p, i) => `<p ${R('', i ? 1 : 0)}>${fr(p)}</p>`).join(''), 'row--shift')}
        </section>

        <section class="section" aria-labelledby="tdm">
          ${row(`<p class="anno">${T.toc}</p><p class="anno" style="margin-top:.6rem">${T.chapters(chapitres.length)} · ${minutes(chapitres.flatMap(c => c.essai))} min</p>`,
            `<h2 class="section__title" id="tdm">${fr(essai.titre)}</h2><p class="section__sub">${fr(essai.sousTitre)}</p><p style="margin:-1.2rem 0 2.6rem"><a class="invite invite--line" href="#/essai">${T.readAll} <span aria-hidden="true">→</span></a></p>`)}
          <div class="row"><div class="margin"></div><div class="body" style="max-width:none">${tocList()}</div></div>
        </section>

        <section class="section" aria-labelledby="fmt">
          ${row(`<p class="anno">${T.formats}</p>`, `<h2 class="section__title" id="fmt">${T.fourWays}</h2>`)}
          <div class="row"><div class="margin"></div><div class="body" style="max-width:none">
            <ul class="list">${site.formats.map(f => `<li ${R()}><h3><a href="#/${f.k}">${fr(f.titre)}</a></h3><a class="anno invite--line invite" href="#/${f.k}">${T.inviteFor(f.k)}</a><p>${fr(f.ligne)}</p></li>`).join('')}</ul>
          </div></div>
        </section>

        <section class="section" aria-labelledby="frg">
          ${row(`<p class="anno">${T.fragmentN(fragments[0].n)}</p>`, `<blockquote ${R('pull')} style="margin-left:0"><p>${fr(fragments[0].texte)}</p></blockquote><a class="invite invite--line" href="#/fragments">${T.allFragments} <span aria-hidden="true">→</span></a>`, 'row--shift')}
        </section>

        <section class="section" aria-labelledby="arc">
          ${sectionHead(T.archives, T.archives, T.archivesSub)}
          <div class="row"><div class="margin"></div><div class="body" style="max-width:none">
            <ol class="eps">${archives.slice(-3).reverse().map(epRow).join('')}</ol>
            <p class="anno credit" style="margin-top:1.4rem">${T.credit}</p>
            <p style="margin-top:1.6rem"><a class="invite invite--line" href="#/archives">${T.allArchives} <span aria-hidden="true">→</span></a></p>
          </div></div>
        </section>

        <section class="section" aria-labelledby="apr">
          ${row(`<p class="anno">${T.about}</p>`, `<h2 class="section__title" id="apr">Madama Bitterfly</h2><p ${R()}>${fr(site.apropos.texte[0])}</p><a class="invite invite--line" href="#/apropos">${T.more} <span aria-hidden="true">→</span></a>`)}
        </section>
      </div>`;
    },

    essais() {
      document.title = `${T.essaysT} — CRUSH, BABY!`;
      return `<div class="sheet">
        <header class="chapter-head">${row(`<p class="anno">${T.format}</p>`, `<h1 class="chapter-head__t">${T.essaysT}</h1><p class="chapter-head__e">${fr(site.formats[0].ligne)}</p>`)}</header>
        ${row(`<p class="anno">${T.essayN}</p>`, `<h2 class="section__title">${fr(essai.titre)}</h2><p class="section__sub">${fr(essai.sousTitre)}</p><p style="margin:-1rem 0 2.4rem"><a class="invite invite--line" href="#/essai">${T.readAll} <span aria-hidden="true">→</span></a></p>`)}
        <div class="row" style="padding-bottom:6rem"><div class="margin"><p class="anno">Vol. 01</p></div><div class="body" style="max-width:none">${tocList()}</div></div>
      </div>`;
    },

    chapitre(slug) {
      const c = chap(slug);
      if (!c) return views.introuvable();
      document.title = `${c.n}. ${c.titre} — CRUSH, BABY!`;
      const i = chapitres.indexOf(c), prev = chapitres[i - 1], next = chapitres[i + 1];
      const rel = fragments.filter(f => f.ch === c.slug);
      return `<article class="sheet" data-essay>
        <header class="chapter-head">
          ${row(`<div class="meta meta--stack"><span>${T.chapterN(c.n)}</span><span>${T.minRead(minutes(c.essai))}</span></div>`,
            `<p class="chapter-head__n">${c.n}.</p><h1 class="chapter-head__t">${fr(c.titre)}</h1><p class="chapter-head__e">${fr(c.exergue)}</p>`)}
        </header>
        <div class="essay">
          ${row(`<p class="anno"><a href="#/essai">${fr(essai.titre)}</a><br>${T.chapterOf(i + 1, chapitres.length)}</p>`, blocks(c.essai) +
            (rel.length ? `<aside class="related"><p class="anno">${T.related}</p>${rel.map(f => `<p class="frag-inline">${EN ? `“${fr(f.texte)}”` : `« ${fr(f.texte)} »`}</p>`).join('')}</aside>` : '') +
            `<p class="anno" style="margin-top:3rem">— Madama Bitterfly</p>`)}
        </div>
        <nav class="pager" aria-label="${T.chaptersNav}">
          ${prev ? `<a href="#/chapitre/${prev.slug}"><span class="anno">${T.prevCh}</span><span class="pager__t">${prev.n}. ${fr(prev.titre)}</span></a>` : `<a href="#/"><span class="anno">${T.index}</span><span class="pager__t">${T.tocT}</span></a>`}
          ${next ? `<a class="pager__next" href="#/chapitre/${next.slug}"><span class="anno">${T.next}</span><span class="pager__t">${next.n}. ${fr(next.titre)}</span></a>` : `<a class="pager__next" href="#/fragments"><span class="anno">${T.next}</span><span class="pager__t">Fragments</span></a>`}
        </nav>
      </article>`;
    },

    essai() {
      document.title = `${essai.titre} — CRUSH, BABY!`;
      const all = chapitres.flatMap(c => c.essai);
      return `<article class="sheet" data-essay>
        <header class="chapter-head">
          ${row(`<div class="meta meta--stack"><span>${T.essayWord}</span><span>${T.chapters(chapitres.length)}</span><span>${T.minRead(minutes(all))}</span></div>`,
            `<p class="chapter-head__n">CRUSH, BABY!</p><h1 class="chapter-head__t">${fr(essai.titre)}</h1><p class="chapter-head__e">${fr(essai.sousTitre)}</p>`)}
        </header>
        <div class="essay">${chapitres.map(c => row(``, `<h2 class="essay__ch" id="${c.slug}">${c.n}. ${fr(c.titre)}</h2>` + blocks(c.essai))).join('')}
          ${row('', `<p class="anno" style="margin-top:3rem">${fr(essai.signature)}</p>`)}
        </div>
        <nav class="pager" aria-label="${T.nextNav}">
          <a href="#/"><span class="anno">${T.index}</span><span class="pager__t">${T.tocT}</span></a>
          <a class="pager__next" href="#/fragments"><span class="anno">${T.next}</span><span class="pager__t">Fragments</span></a>
        </nav>
      </article>`;
    },

    fragments() {
      document.title = 'Fragments — CRUSH, BABY!';
      return `<div class="sheet">
        <header class="chapter-head">${row(`<p class="anno">${T.format}</p>`, `<h1 class="chapter-head__t">Fragments</h1><p class="chapter-head__e">${fr(site.formats[1].ligne)}</p>`)}</header>
        <div class="row" style="padding-bottom:6rem"><div class="margin"><p class="anno">${T.fragsCount(fragments.length)}</p></div><div class="body" style="max-width:none">
          <ol class="frags">${fragments.map((f, i) => { const c = chap(f.ch); return `<li ${R('', i % 3)}><span class="anno">${T.no} ${f.n}</span><blockquote>${fr(f.texte)}</blockquote>${c ? `<a class="anno invite--line invite" href="#/chapitre/${c.slug}">${c.n}. ${fr(c.titre)}</a>` : ''}</li>`; }).join('')}</ol>
        </div></div>
      </div>`;
    },

    confessions() {
      document.title = 'Confessions — CRUSH, BABY!';
      const list = confessions.length
        ? `<ol class="list">${confessions.map(c => `<li ${R()}><div><span class="anno">${T.confessN(c.n)}</span><h3>${fr(c.titre)}</h3>${c.texte.map(p => `<p>${fr(p)}</p>`).join('')}</div></li>`).join('')}</ol>`
        : `<p ${R()} class="section__sub">${T.noConfess}</p>`;
      return `<div class="sheet">
        <header class="chapter-head">${row(`<p class="anno">${T.format}</p>`, `<h1 class="chapter-head__t">Confessions</h1><p class="chapter-head__e">${fr(site.formats[2].ligne)}</p>`)}</header>
        ${row(`<p class="anno">${T.confessArch}</p>`, list)}
        <section class="section" style="margin-top:4rem">
          ${row(`<p class="anno">${T.confessLabel}</p>`, `
            <h2 class="section__title">${T.confessTitle}</h2>
            <p ${R()}>${T.confessText}</p>
            <div class="confess-box">
              <label class="anno" for="confess">${T.confessYours}</label>
              <textarea id="confess" placeholder="${T.confessPh}"></textarea>
              <p class="note">${T.confessNote}</p>
            </div>`)}
        </section>
      </div>`;
    },

    experiences() {
      document.title = `${T.experiencesT} — CRUSH, BABY!`;
      return `<div class="sheet">
        <header class="chapter-head">${row(`<p class="anno">${T.format}</p>`, `<h1 class="chapter-head__t">${T.experiencesT}</h1><p class="chapter-head__e">${fr(site.formats[3].ligne)}</p>`)}</header>
        <div style="padding-bottom:6rem">${experiences.map(x => `
          <section class="section">${row(`<div class="meta meta--stack"><span>${T.experienceN(x.n)}</span><span>${fr(x.statut)}</span></div>`, `
            <h2 class="section__title">${fr(x.titre)}</h2>
            <p class="section__sub" style="margin-bottom:1.4rem">${fr(x.ligne)}</p>
            <p ${R()}>${fr(x.texte)}</p>
            ${x.url ? `<a class="invite invite--line" href="${esc(x.url)}" target="_blank" rel="noopener">${T.explore} <span aria-hidden="true">↗</span></a>` : `<p class="anno">${T.soon}</p>`}`)}
          </section>`).join('')}</div>
      </div>`;
    },

    archives() {
      document.title = `${T.archives} — CRUSH, BABY!`;
      return `<div class="sheet">
        <header class="chapter-head">${row(`<p class="anno">${T.podcast}</p>`, `<h1 class="chapter-head__t">${T.archives}</h1><p class="chapter-head__e">${T.archivesSub}</p>`)}</header>
        <div class="row" style="padding-bottom:6rem"><div class="margin"><p class="anno">${T.episodes(archives.length)}<br>${T.version}</p><p class="anno credit">${T.credit}</p></div><div class="body" style="max-width:none">
          <ol class="eps">${archives.map(epRow).join('')}</ol>
          <p style="margin-top:2rem"><a class="invite invite--line" href="${sc}" target="_blank" rel="noopener">${T.allVoices} <span aria-hidden="true">↗</span></a></p>
        </div></div>
      </div>`;
    },

    apropos() {
      document.title = `${T.about} — CRUSH, BABY!`;
      const a = site.apropos;
      return `<div class="sheet">
        <header class="chapter-head">${row(`<p class="anno">${T.about}</p>`, `<h1 class="chapter-head__t">Madama Bitterfly</h1><p class="chapter-head__e">${T.aboutSub}</p>`)}</header>
        <div class="essay">${row(`<p class="anno">${T.aboutTags}</p>`,
          a.texte.map(p => `<p ${R()}>${fr(p)}</p>`).join('') + `<blockquote ${R('pull')}><p>${fr(T.aboutQuote)}</p></blockquote><p ${R()} style="color:var(--ink-2)">${fr(a.note)}</p>`)}
        </div>
      </div>`;
    },

    introuvable() {
      document.title = `${T.nfT} — CRUSH, BABY!`;
      return `<div class="sheet"><header class="chapter-head">${row(`<p class="anno">${T.nfLabel}</p>`, `<h1 class="chapter-head__t">${T.nfH}</h1><p class="chapter-head__e">${fr(T.nfE)}</p><p style="margin-top:2rem"><a class="invite invite--line" href="#/">${T.back}</a></p>`)}</header></div>`;
    },
  };

  /* ---------- navigation ---------- */
  nav.innerHTML = site.nav.map(([k, l]) => `<a href="#/${k}" data-k="${k}">${l}</a>`).join('') + `<a class="nav__expo" href="${T.expo.href}"${T.expo.lang ? ` hreflang="${T.expo.lang}"` : ''}>${T.expo.label}</a>` + `<a class="nav__lang" id="lang" href="${T.other.base}" hreflang="${T.other.code}" lang="${T.other.code}" aria-label="${T.other.name}">${T.other.label}</a>`;
  $('#mast .mast__brand').setAttribute('href', '#/');
  document.querySelector('.skip').textContent = T.skip; nav.setAttribute('aria-label', T.mainNav);
  $('#playerClose').setAttribute('aria-label', T.closePlayer);
  const toggle = $('#navToggle');
  const closeNav = () => { nav.classList.remove('is-open'); toggle.setAttribute('aria-expanded', 'false'); toggle.textContent = T.menu; };
  toggle.addEventListener('click', () => { const o = !nav.classList.contains('is-open'); nav.classList.toggle('is-open', o); toggle.setAttribute('aria-expanded', o); toggle.textContent = o ? T.close : T.menu; });
  toggle.textContent = T.menu;

  const parse = () => {
    const h = location.hash.replace(/^#\/?/, '');
    if (!h || h === 'manifeste') return { name: 'index', key: '' };
    let [a, b] = h.split('/');
    if (a === 'chapitre') { if (b && b[0] === '@') { const c = chapitres[+b.slice(1)]; if (c) { history.replaceState(null, '', `#/chapitre/${c.slug}`); b = c.slug; } } return { name: 'chapitre', arg: b, key: 'essais' }; }
    if (a === 'essai') return { name: 'essai', key: 'essais' };
    return views[a] && a !== 'introuvable' ? { name: a, key: a } : { name: 'introuvable', key: null };
  };

  let io, current = null;
  function render(first) {
    const r = parse();
    if (location.hash === '#manifeste') return;   // ancre interne
    const draw = () => {
      main.innerHTML = `<div class="view">${views[r.name](r.arg)}</div>`;
      $$('a', nav).forEach(a => a.dataset.k === r.key ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
      closeNav();
      window.scrollTo(0, 0);
      if (!first) main.focus({ preventScroll: true });
      progress.hidden = r.name !== 'chapitre' && r.name !== 'essai';
      document.body.dataset.view = r.name;
      // lien de langue : même page dans l'autre langue (chapitres par position)
      const ci = r.name === 'chapitre' ? chapitres.indexOf(chap(r.arg)) : -1;
      $('#lang').href = T.other.base + (r.name === 'index' ? '' : '#/' + (ci >= 0 ? 'chapitre/@' + ci : (r.key === 'essais' && r.name === 'essai' ? 'essai' : r.name === 'introuvable' ? '' : r.name)));
      observe(); syncPlayButtons(); onScroll();
    };
    if (first || reduce.matches || !current) { draw(); current = r; return; }
    const v = $('.view', main); v && v.classList.add('is-leaving');
    current = r;
    setTimeout(draw, 320);
  }

  function observe() {
    io && io.disconnect();
    $$('[data-r]').forEach(el => { el.classList.add('reveal'); const d = el.getAttribute('data-r').match(/reveal-d(\d)/); if (d) el.classList.add('reveal-d' + d[1]); });
    if (reduce.matches || !('IntersectionObserver' in window)) { $$('.reveal').forEach(e => e.classList.add('is-in')); return; }
    io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: .08 });
    $$('.reveal').forEach(e => io.observe(e));
  }

  /* défilement : barre de progression, en-tête discret */
  let lastY = 0;
  function onScroll() {
    const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
    if (!progress.hidden) {
      const art = $('[data-essay] .essay');
      const top = art ? art.offsetTop - innerHeight * .3 : 0, end = art ? art.offsetTop + art.offsetHeight - innerHeight : h;
      $('span', progress).style.transform = `scaleX(${Math.min(1, Math.max(0, (y - top) / Math.max(1, end - top)))})`;
    }
    mast.classList.toggle('is-scrolled', y > 40);
    mast.classList.toggle('is-home-top', document.body.dataset.view === 'index' && y < innerHeight * .6);
    mast.classList.toggle('is-hidden', y > 240 && y > lastY + 4 && !nav.classList.contains('is-open'));
    if (y < lastY - 4 || y < 240) mast.classList.remove('is-hidden');
    lastY = y;
  }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('hashchange', () => render(false));
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-scroll]');
    if (a) { e.preventDefault(); $(a.getAttribute('href')).scrollIntoView({ behavior: reduce.matches ? 'auto' : 'smooth' }); }
  });

  /* ---------- lecteur SoundCloud discret ---------- */
  const P = { el: $('#player'), widget: null, frame: null, slug: null, playing: false, ready: false };
  const fmt = ms => { const s = Math.floor(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
  const loadApi = () => new Promise((ok, ko) => {
    if (window.SC && SC.Widget) return ok();
    const s = document.createElement('script'); s.src = 'https://w.soundcloud.com/player/api.js'; s.onload = ok; s.onerror = ko; document.head.appendChild(s);
  });
  function syncPlayButtons() {
    $$('[data-play]').forEach(b => {
      const on = b.dataset.play === P.slug && P.playing;
      b.querySelector('.glyph').textContent = on ? '❙❙' : '▷';
      b.querySelector('.lbl').textContent = on ? T.pause : T.listen;
      b.closest('.ep')?.classList.toggle('is-playing', b.dataset.play === P.slug);
    });
    $('#playerToggle').textContent = P.playing ? T.pause : T.play;
  }
  async function play(slug) {
    const ep = archives.find(e => e.slug === slug); if (!ep) return;
    if (P.slug === slug && P.widget) { P.widget.toggle(); return; }
    try { await loadApi(); } catch { window.open(scUrl(ep), '_blank', 'noopener'); return; }
    P.slug = slug; P.el.hidden = false; document.body.classList.add('has-player');
    $('#playerTitle').textContent = `${ep.n}. ${ep.titre}`; $('#playerTime').textContent = '…'; $('#playerBar').style.width = '0';
    const src = `https://w.soundcloud.com/player/?url=${encodeURIComponent(scUrl(ep))}&auto_play=true&visual=false&show_comments=false&show_user=false&sharing=false&buying=false&download=false&show_teaser=false`;
    if (!P.frame) {
      P.frame = document.createElement('iframe');
      Object.assign(P.frame, { title: T.audioPlayer, allow: 'autoplay', width: '1', height: '1' });
      P.frame.style.cssText = 'position:fixed;width:1px;height:1px;left:-10px;bottom:0;border:0;opacity:0;pointer-events:none';
      P.frame.src = src; document.body.appendChild(P.frame);
      P.widget = SC.Widget(P.frame);
      const E = SC.Widget.Events;
      P.widget.bind(E.PLAY, () => { P.playing = true; syncPlayButtons(); });
      P.widget.bind(E.PAUSE, () => { P.playing = false; syncPlayButtons(); });
      P.widget.bind(E.FINISH, () => { P.playing = false; syncPlayButtons(); });
      P.widget.bind(E.PLAY_PROGRESS, d => { $('#playerTime').textContent = fmt(d.currentPosition); $('#playerBar').style.width = (d.relativePosition * 100).toFixed(2) + '%'; });
      P.widget.bind(E.ERROR, () => { window.open(scUrl(ep), '_blank', 'noopener'); });
    } else {
      P.widget.load(scUrl(ep), { auto_play: true, visual: false, show_comments: false, show_user: false, sharing: false, buying: false, download: false, show_teaser: false });
    }
    syncPlayButtons();
  }
  document.addEventListener('click', e => { const b = e.target.closest('[data-play]'); if (b) play(b.dataset.play); });
  $('#playerToggle').addEventListener('click', () => P.widget && P.widget.toggle());
  $('#playerClose').addEventListener('click', () => { P.widget && P.widget.pause(); P.el.hidden = true; document.body.classList.remove('has-player'); P.slug = null; P.playing = false; syncPlayButtons(); });

  render(true);
})();
