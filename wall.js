/* Jupiter wall: chapter mosaics, case grouping on hover, full-screen viewer with a View Transition morph. */
(function () {
  'use strict';
  var D = window.JUPITER;
  var reduced = function () { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; };
  var $ = function (id) { return document.getElementById(id); };

  var wall = $('wall'), rail = $('rail'), railbar = $('railbar');
  var lb = $('lb'), lbMedia = $('lbMedia'), lbInfo = $('lbInfo'), lbThumbs = $('lbThumbs'), lbCount = $('lbCount'), lbClose = $('lbClose');

  function ratio(r) { var p = r.split('/'); return parseFloat(p[0]) / parseFloat(p[1]); }

  /* viewer: true builds the full-size image and, for tall pages, a scrolling frame */
  function media(a, dark, viewer) {
    var d = document.createElement('div');
    d.className = 'media media--' + a.t + (dark ? ' media--dark' : '') + (viewer && a.scroll ? ' media--scroll' : '');
    d.style.setProperty('--r', a.r);
    d.style.setProperty('--rn', ratio(a.r));
    if (a.src && a.t === 'video') {
      var vid = document.createElement('video');
      vid.src = a.src; vid.muted = true; vid.loop = true; vid.playsInline = true; vid.preload = 'none';
      if (a.poster) vid.poster = a.poster;
      d.appendChild(vid);
    } else if (a.src) {
      var img = document.createElement('img');
      img.src = viewer && a.full ? a.full : (a.tile || a.src);
      img.alt = a.l; img.loading = 'lazy'; img.decoding = 'async';
      d.appendChild(img);
    }
    var halves = a.halves || (a.t === 'ba' ? ['Before', 'After'] : null);
    if (halves) {
      halves.forEach(function (h, k) {
        var s = document.createElement('span');
        s.className = 'media__badge media__half media__half--' + (k ? 'after' : 'before');
        s.textContent = h;
        d.appendChild(s);
      });
      var lbl = document.createElement('span');
      lbl.className = 'media__label';
      lbl.textContent = a.l;
      d.appendChild(lbl);
      return d;
    }
    var badge = document.createElement('span');
    badge.className = 'media__badge';
    badge.textContent = a.t === 'video' ? 'Video' : 'Image';
    var label = document.createElement('span');
    label.className = 'media__label';
    label.textContent = a.l;
    d.appendChild(badge); d.appendChild(label);
    return d;
  }

  /* a tile can lead a group: its adapts are the other viewer members */
  function membersOf(a) { return [a].concat(a.more || []); }

  /* ---------- rail ---------- */
  var railLinks = D.CH.map(function (c) {
    var a = document.createElement('a');
    a.href = '#ch-' + c.n;
    a.dataset.ch = c.n;
    a.innerHTML = '<span>0' + c.n + '</span>';
    a.appendChild(document.createTextNode(c.short));
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var el = chapterEls[c.n];
      if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - railbar.offsetHeight + 1, behavior: reduced() ? 'auto' : 'smooth' });
      history.replaceState(null, '', '#ch=' + c.n);
    });
    rail.appendChild(a);
    return a;
  });
  function setChapter(n) {
    railLinks.forEach(function (a) {
      var on = parseInt(a.dataset.ch, 10) === n;
      if (on) {
        a.setAttribute('aria-current', 'true');
        if (rail.scrollWidth > rail.clientWidth) rail.scrollTo({ left: a.offsetLeft - rail.offsetLeft - 4, behavior: reduced() ? 'auto' : 'smooth' });
      } else a.removeAttribute('aria-current');
    });
  }

  /* ---------- wall ---------- */
  var chapterEls = {}, flat = [], grids = [];
  D.CH.forEach(function (ch) {
    var cases = D.CASES.filter(function (c) { return c.ch === ch.n; });
    var sec = document.createElement('section');
    sec.className = 'chapter';
    sec.id = 'ch-' + ch.n;
    sec.setAttribute('aria-labelledby', 'ch-title-' + ch.n);
    sec.innerHTML = '<header class="chapter__head"><h2 class="chapter__title" id="ch-title-' + ch.n + '"><span class="chapter__num">0' + ch.n + '</span></h2></header>';
    sec.querySelector('.chapter__title').appendChild(document.createTextNode(ch.title));

    cases.forEach(function (c) {
      var box = document.createElement('div');
      box.className = 'case';
      box.innerHTML = '<div class="case__head"><span class="case__id"></span><h3 class="case__title"></h3><p class="case__line"></p></div><div class="grid"></div>';
      box.querySelector('.case__id').textContent = c.id;
      box.querySelector('.case__title').textContent = c.title;
      box.querySelector('.case__line').textContent = c.line;
      var grid = box.querySelector('.grid');
      var g = { el: grid, c: c, recs: [] };

      c.assets.forEach(function (a, j) {
        var members = membersOf(a);
        var t = document.createElement('button');
        t.type = 'button';
        t.className = 'tile' + (j === 0 ? ' tile--lead' : '');
        t.setAttribute('aria-label', c.id + ' ' + c.title + ', ' + a.l + (members.length > 1 ? ', ' + (a.pill || '+' + (members.length - 1) + ' adapts') : '') + '. Open full screen');
        t.appendChild(media(a));
        if (members.length > 1) {
          var pill = document.createElement('span');
          pill.className = 'tile__pill';
          pill.setAttribute('aria-hidden', 'true');
          pill.innerHTML = '<i class="tile__stack"></i><span></span>';
          pill.lastChild.textContent = a.pill || '+' + (members.length - 1) + ' adapts';
          t.appendChild(pill);
        }
        var rec = { tile: t, c: c, a: a, members: members, idx: flat.length };
        t.addEventListener('click', function () { open(rec.idx, t); });
        t.addEventListener('pointerenter', function () { group(c.id); hoverVideo(t, true); });
        t.addEventListener('pointerleave', function () { group(null); hoverVideo(t, false); });
        t.addEventListener('focus', function () { if (t.matches(':focus-visible')) group(c.id); });
        t.addEventListener('blur', function () { group(null); });
        grid.appendChild(t);
        flat.push(rec);
        g.recs.push(rec);
      });
      sec.appendChild(box);
      grids.push(g);
    });
    wall.appendChild(sec);
    chapterEls[ch.n] = sec;
  });

  /* Justified rows: every tile in a row shares one height and takes the width its own aspect ratio needs,
     so no asset is ever cropped or letterboxed. Desktop honours the case's `rows`; narrower screens pack
     rows automatically toward a target height. */
  function layout() {
    grids.forEach(function (g) {
      var W = g.el.clientWidth;
      if (!W) return;
      var cs = getComputedStyle(g.el);
      var gap = parseFloat(cs.columnGap) || 0;
      var T = W >= 1000 ? 480 : W >= 700 ? 400 : 340;
      var rs = g.recs.map(function (r) { return ratio(r.a.r); });
      var rowH = function (from, n) {
        var sum = 0;
        for (var k = from; k < from + n; k++) sum += rs[k];
        return (W - gap * (n - 1)) / sum;
      };
      var rows = [], i = 0, explicit = !!(g.c.rows && W >= 900);
      if (explicit) {
        g.c.rows.forEach(function (n) { rows.push([i, n]); i += n; });
      } else {
        while (i < rs.length) {
          var best = 1, bestErr = Infinity;
          for (var n = 1; i + n <= rs.length; n++) {
            var h = rowH(i, n), shown = n === 1 ? Math.min(h, T * 1.6) : h;
            /* a lone tile is capped and centred, which leaves the row unfilled, so it pays a small penalty */
            var err = Math.abs(Math.log(shown / T)) + (shown < h ? 0.1 : 0);
            if (err < bestErr) { bestErr = err; best = n; }
            if (h < T * 0.5) break;
          }
          rows.push([i, best]);
          i += best;
        }
      }
      rows.forEach(function (row, ri) {
        var h = rowH(row[0], row[1]);
        if (row[1] === 1 && !explicit) h = Math.min(h, T * 1.6);
        else if (ri === rows.length - 1 && h > T * 1.25) h = T * 1.25;
        for (var k = row[0]; k < row[0] + row[1]; k++) {
          var tile = g.recs[k].tile;
          tile.style.height = h + 'px';
          tile.style.width = Math.floor(rs[k] * h * 100) / 100 + 'px';
        }
      });
    });
  }
  layout();
  if ('ResizeObserver' in window) new ResizeObserver(layout).observe(wall);
  else window.addEventListener('resize', layout);

  function group(id) {
    wall.classList.toggle('is-hover', !!id);
    flat.forEach(function (r) { r.tile.classList.toggle('is-same', !!id && r.c.id === id); });
  }
  function hoverVideo(t, on) {
    var v = t.querySelector('video');
    if (!v || reduced()) return;
    if (on) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause();
  }

  /* ---------- scroll state ---------- */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) setChapter(parseInt(e.target.id.slice(3), 10)); });
    }, { rootMargin: '-30% 0px -65% 0px' });
    Object.keys(chapterEls).forEach(function (k) { io.observe(chapterEls[k]); });
  }
  var stuck = false;
  function onScroll() {
    var s = railbar.getBoundingClientRect().top <= 0;
    if (s !== stuck) { stuck = s; railbar.classList.toggle('is-stuck', s); }
    if (wall.classList.contains('is-hover') && !wall.querySelector('.tile:hover, .tile:focus-visible')) group(null);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  setChapter(1);

  /* ---------- mobile menu ---------- */
  var head = $('siteHead'), menuBtn = $('menuBtn');
  menuBtn.addEventListener('click', function () {
    var open = head.classList.toggle('is-open');
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  document.addEventListener('click', function (e) {
    if (head.classList.contains('is-open') && !head.contains(e.target)) { head.classList.remove('is-open'); menuBtn.setAttribute('aria-expanded', 'false'); }
  });

  /* ---------- viewer ---------- */
  var cur = 0, mi = 0;

  /* the strip lists the current tile's members at one height, each at its own proportion */
  function buildStrip(rec) {
    lbThumbs.dataset.tile = String(rec.idx);
    lbThumbs.replaceChildren.apply(lbThumbs, rec.members.map(function (m, k) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'lb__member';
      b.setAttribute('aria-label', 'Show ' + m.l + ' (' + (k + 1) + ' of ' + rec.members.length + ')');
      var th = document.createElement('span');
      th.className = 'lb__mthumb';
      var im = document.createElement('img');
      im.src = m.thumb || m.poster || m.tile || m.src;
      im.alt = '';
      im.decoding = 'async';
      th.appendChild(im);
      var nm = document.createElement('span');
      nm.className = 'lb__mname';
      nm.textContent = m.cap || m.l;
      b.appendChild(th); b.appendChild(nm);
      b.addEventListener('click', function () { mi = k; render(); });
      return b;
    }));
  }

  function render() {
    var rec = flat[cur];
    var a = rec.members[mi];
    var m = media(a, false, true);
    lbMedia.replaceChildren(m);
    var v = m.querySelector('video');
    if (v) { v.controls = true; v.preload = 'auto'; if (!reduced()) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } }
    lbCount.textContent = (cur + 1) + ' / ' + flat.length;

    var multi = rec.members.length > 1;
    lbThumbs.hidden = !multi;
    lb.classList.toggle('lb--strip', multi);
    if (multi) {
      if (lbThumbs.dataset.tile !== String(rec.idx)) buildStrip(rec);
      Array.prototype.forEach.call(lbThumbs.children, function (b, k) {
        if (k === mi) { b.setAttribute('aria-current', 'true'); b.scrollIntoView({ inline: 'nearest', block: 'nearest', behavior: reduced() ? 'auto' : 'smooth' }); }
        else b.removeAttribute('aria-current');
      });
    } else lbThumbs.replaceChildren();

    if (lbInfo.dataset.case !== rec.c.id) {
      lbInfo.dataset.case = rec.c.id;
      lbInfo.style.animation = 'none';
      void lbInfo.offsetWidth;
      lbInfo.style.animation = '';
      lbInfo.innerHTML = '<h2 class="lb__title"><span class="lb__id"></span></h2>';
      lbInfo.querySelector('.lb__id').textContent = rec.c.id;
      lbInfo.querySelector('.lb__title').appendChild(document.createTextNode(rec.c.title));
    }
    setChapter(rec.c.ch);
    history.replaceState(history.state, '', '#open=' + cur + (mi ? '&m=' + mi : ''));
  }

  function open(idx, tile, member) {
    cur = idx;
    mi = member || 0;
    if (tile) history.pushState({ viewer: true }, '', '#open=' + idx);
    var go = function () {
      render();
      lb.hidden = false;
      document.body.classList.add('lock');
      if (tile) tile.style.viewTransitionName = '';
      lbMedia.style.viewTransitionName = 'asset';
      lbClose.focus();
    };
    if (tile && document.startViewTransition && !reduced()) {
      tile.style.viewTransitionName = 'asset';
      document.startViewTransition(go);
    } else go();
  }

  function close() {
    var tile = flat[cur].tile;
    var go = function () {
      lb.hidden = true;
      lbMedia.replaceChildren();
      document.body.classList.remove('lock');
      lbMedia.style.viewTransitionName = '';
      tile.style.viewTransitionName = 'asset';
      tile.focus({ preventScroll: true });
      if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    };
    var t0 = tile.getBoundingClientRect();
    if (t0.bottom < 0 || t0.top > innerHeight) tile.scrollIntoView({ block: 'center' });
    if (document.startViewTransition && !reduced()) {
      var t = document.startViewTransition(go);
      t.finished.then(function () { tile.style.viewTransitionName = ''; });
    } else { go(); tile.style.viewTransitionName = ''; }
  }

  /* Close goes through history when the viewer pushed an entry, so the phone Back gesture and the Close button agree */
  function requestClose() {
    if (history.state && history.state.viewer) history.back();
    else close();
  }
  window.addEventListener('popstate', function () { if (!lb.hidden) close(); });

  function step(d) { cur = (cur + d + flat.length) % flat.length; mi = 0; render(); }
  function stepCase(d) {
    var id = flat[cur].c.id, i = cur;
    do { i = (i + d + flat.length) % flat.length; } while (flat[i].c.id === id);
    var target = flat[i].c;
    cur = flat.findIndex(function (r) { return r.c === target; });
    mi = 0;
    render();
  }
  /* inside the strip the arrow keys move between members */
  function stepMember(d) {
    var n = flat[cur].members.length;
    mi = Math.max(0, Math.min(n - 1, mi + d));
    render();
    var b = lbThumbs.children[mi];
    if (b) b.focus({ preventScroll: true });
  }

  lbClose.addEventListener('click', requestClose);
  $('lbPrev').addEventListener('click', function () { step(-1); });
  $('lbNext').addEventListener('click', function () { step(1); });
  document.addEventListener('keydown', function (e) {
    if (lb.hidden) {
      if (e.key === 'Escape' && head.classList.contains('is-open')) { head.classList.remove('is-open'); menuBtn.setAttribute('aria-expanded', 'false'); menuBtn.focus(); }
      return;
    }
    if (e.key === 'Escape') requestClose();
    else if (e.key === 'ArrowRight') { if (document.activeElement.closest('.lb__strip')) stepMember(1); else step(1); }
    else if (e.key === 'ArrowLeft') { if (document.activeElement.closest('.lb__strip')) stepMember(-1); else step(-1); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); stepCase(1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); stepCase(-1); }
    else if (e.key === 'Tab') {
      var f = lb.querySelectorAll('button, video[controls]');
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  lb.addEventListener('click', function (e) { if (e.target === lb || e.target.classList.contains('lb__stage')) requestClose(); });

  /* deep links: #open=7 opens the viewer on that tile (&m=2 picks its member), #ch=4 scrolls to a chapter */
  var dm = /open=(\d+)/.exec(location.hash), dmm = /[&?]m=(\d+)/.exec(location.hash);
  if (dm) {
    var di = Math.min(flat.length - 1, parseInt(dm[1], 10));
    open(di, null, dmm ? Math.min(flat[di].members.length - 1, parseInt(dmm[1], 10)) : 0);
  }
  var cm = /ch=(\d)/.exec(location.hash);
  if (cm && chapterEls[cm[1]]) requestAnimationFrame(function () {
    window.scrollTo(0, chapterEls[cm[1]].getBoundingClientRect().top + window.scrollY - railbar.offsetHeight + 1);
  });
})();
