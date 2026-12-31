(() => {
  const replay = byId('replay-build');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const names = {
    en: ['12g Silent Pod', 'Before the Meow', 'Bowl Scale', 'General Multimodal Model', 'Chestnut’s Mini Model', '12 Cat Voices', '+60s Check', 'Chestnut’s Dictionary'],
    'zh-CN': ['12克无声小豆', '叫前画面', '饭碗称重垫', '通用多模态大模型', '栗子的专属小模型', '12 种猫咪声线', '+60 秒核对', '栗子的词典']
  };
  const colors = ['#207961', '#3867bf', '#ba5125', '#8550b7', '#bf4066', '#077c97', '#996110', '#4c782c'];
  const question = byId('question');
  const layer = document.createElement('div');
  layer.className = 'om-layer';
  layer.setAttribute('aria-hidden', 'true');
  document.body.append(layer);
  function make(cls, parent = layer) {
    const el = document.createElement('div');
    el.className = cls;
    parent.append(el);
    return el;
  }
  function team(count = 8) {
    const hands = names[lang].slice(0, count).map((name, i) => {
      const hand = make('om-hand');
      hand.style.setProperty('--color', colors[i]);
      make('om-tag', hand).textContent = name;
      return hand;
    });
    hands.forEach(hand => { hand.tagWidth = hand.firstChild.offsetWidth; });
    return hands;
  }
  const rect = el => el.getBoundingClientRect();
  const clamp = x => Math.min(1, Math.max(0, x));
  const ease = x => 1 - (1 - clamp(x)) ** 3;
  const mix = (a, b, t) => a + (b - a) * t;
  function move(el, x, y) {
    el.style.transform = 'translate(' + x + 'px,' + y + 'px)';
  }
  function point(hand, x, y, tool = '') {
    move(hand, x, y);
    const left = x + 15 + hand.tagWidth > innerWidth || (x > hand.tagWidth + 6 && x < innerWidth / 3);
    hand.className = 'om-hand ' + tool + (left ? ' om-left' : '');
  }
  function selection() {
    const box = make('om-box');
    const corners = Array.from({length: 4}, () => make('om-corner', box));
    const size = make('om-size', box);
    return (bounds, fraction, hand, tool) => {
      const x = bounds.left - 4, y = bounds.top - 4;
      const w = Math.round((bounds.width + 8) * fraction);
      const h = Math.round((bounds.height + 8) * fraction);
      move(box, x, y);
      box.style.width = w + 'px';
      box.style.height = h + 'px';
      corners.forEach((el, i) => move(el, (i % 2 ? w : 0) - 5, (i > 1 ? h : 0) - 5));
      if (x > 96) move(size, -92, h / 2 - 10);
      else move(size, 0, h + 5);
      size.textContent = w + ' × ' + h;
      point(hand, x + w, y + h, tool);
    };
  }
  function type(el, hidden, hand, mistake = false) {
    const text = el.firstChild;
    const range = new Range();
    range.selectNodeContents(text);
    hidden.add(range);
    const typo = make('om-typo');
    typo.hidden = true;
    typo.textContent = lang === 'en' ? 'k' : '喵';
    const mid = Math.floor(text.length * 0.58);
    return fraction => {
      const count = Math.floor(clamp(fraction) * (text.length + (mistake ? 14 : 0)));
      const wrong = mistake && count >= mid && count < mid + 10;
      const index = mistake && count >= mid ? Math.max(mid, count - 14) : count;
      range.setStart(text, index);
      typo.hidden = !wrong;
      if (fraction >= 0 && fraction < 1) {
        const caret = range.cloneRange();
        caret.collapse(true);
        const b = rect(caret);
        if (wrong) {
          typo.style.font = getComputedStyle(el).font;
          move(typo, b.left, b.top);
        }
        point(hand, b.left + (wrong ? typo.offsetWidth : 0), b.top + b.height / 2, 'om-input');
      }
    };
  }

  let frame, timeout, observer, opening = false;
  const queue = [];
  function clearScene() {
    cancelAnimationFrame(frame);
    clearTimeout(timeout);
    CSS.highlights?.delete('om-untyped');
    question.style.transform = '';
    byId('cases').classList.remove('om-carry');
    layer.replaceChildren();
    if (opening) {
      opening = false;
      document.dispatchEvent(new Event('om-built'));
    }
  }
  function hurry() {
    queue.length = 0;
    observer?.disconnect();
    window.removeEventListener('pointermove', orbit);
    clearScene();
  }
  function nextSection() {
    clearScene();
    if (queue.length) section(queue.shift());
  }
  function animate(duration, draw, done = nextSection) {
    const start = performance.now();
    timeout = setTimeout(done, 3500);
    function tick(now) {
      if (now - start >= duration) { done(); return; }
      draw(now - start);
      frame = requestAnimationFrame(tick);
    }
    tick(start);
  }
  function orbit(event) {
    if (event.pointerType !== 'mouse' || !event.isTrusted || opening || layer.childElementCount) return;
    window.removeEventListener('pointermove', orbit);
    const hands = team();
    const x = event.clientX, y = event.clientY;
    animate(1450, ms => hands.forEach((hand, i) => {
      const angle = Math.PI * 2 * (i / 8 + clamp(ms / 1050));
      const radius = 115 + ease(ms / 220) * 16 + (1 - ease(ms / 300)) * 200 + clamp((ms - 1050) / 400) ** 2 * innerWidth * 1.6;
      hand.style.opacity = Math.min(clamp(ms / 180), clamp((1450 - ms) / 350));
      point(hand, x + Math.cos(angle) * radius, y + Math.sin(angle) * radius);
    }));
  }

  function section(target) {
    const hands = team(target.id === 'cases' ? 4 : 2);
    if (target.id === 'cases') {
      target.classList.add('om-carry');
      const ghosts = cases.map(el => {
        const ghost = el.cloneNode(true);
        ghost.tabIndex = -1;
        const nav = document.createElement('nav');
        nav.append(ghost);
        layer.append(nav);
        return nav;
      });
      animate(1050, ms => cases.forEach((el, i) => {
        const t = ease((ms - i * 105) / 690);
        const b = rect(el);
        const x = b.left + (i % 2 ? 1 : -1) * 55 * (1 - t);
        const y = b.top - 90 * (1 - t);
        const ghost = ghosts[i];
        ghost.style.width = b.width + 'px';
        ghost.style.counterReset = 'scene ' + i;
        ghost.style.opacity = t;
        move(ghost, x, y);
        point(hands[i], x + b.width / 2, y, 'om-grab');
        hands[i].style.opacity = Math.min(t, clamp((1050 - ms) / 200));
      }));
    } else {
      const box = selection();
      const hidden = new Highlight();
      const write = type(byId('context'), hidden, hands[1]);
      CSS.highlights.set('om-untyped', hidden);
      animate(1250, ms => {
        box(rect(target), ease(ms / 520), hands[0], 'om-cross');
        write(ms / 1100);
      });
    }
  }
  function build() {
    hurry();
    if (!CSS.highlights || !window.Highlight || motion.matches) return;
    opening = true;
    document.dispatchEvent(new Event('om-building'));
    const hands = team();
    const hidden = new Highlight();
    const headline = type(question, hidden, hands[0]);
    hands[1].firstChild.classList.add('om-above');
    const subtitle = type(document.querySelector('.intro p'), hidden, hands[1]);
    const description = type(byId('overview-description'), hidden, hands[2], true);
    const scope = type(document.querySelector('.intro p:last-child'), hidden, hands[3]);
    CSS.highlights.set('om-untyped', hidden);
    const guides = [make('om-guide'), make('om-guide om-horizontal')];
    const select = selection();
    const brand = document.querySelector('.brand img');
    const overview = document.querySelector('.overview');
    const starts = [[-150, 160], [innerWidth, 180], [innerWidth / 2, -60], [100, innerHeight],
      [innerWidth, 400], [innerWidth / 3, -60], [-150, 400], [innerWidth * .7, innerHeight]];
    animate(3190, ms => {
      const logo = rect(brand), card = rect(overview);
      const wide = innerWidth > 760;
      const scale = 0.55 + 0.45 * ease((ms - 2100) / 550);
      question.style.transform = 'scale(' + scale + ')';
      const title = rect(question);
      const align = ease((ms - 650) / 470);
      const spread = ease((ms - 550) / 560);
      move(guides[0], card.left, 0);
      move(guides[1], 0, title.top - 4);
      guides[0].style.height = align * 100 + '%';
      guides[1].style.width = align * 100 + '%';
      guides.forEach(el => el.style.opacity = clamp((1770 - ms) / 420));
      hands.forEach((hand, i) => {
        const angle = Math.PI * 2 * (i / 8 + clamp((ms - 170) / 530));
        const cx = logo.left + logo.width / 2 + 68 * Math.cos(angle);
        const cy = logo.top + logo.height / 2 + 42 * Math.sin(angle);
        const enter = ease(ms / 390);
        const margin = wide ? -8 : 14;
        const x = i % 2 ? card.right - margin : card.left + margin;
        const y = wide
          ? [title.top, title.top + 28, card.top + 15, card.top + 52,
            card.top + 110, card.top + 155, card.bottom - 54, card.bottom - 48][i]
          : card.top + 6 + Math.floor(i / 2) * 42 + (i % 2) * 12;
        point(hand, mix(mix(starts[i][0], cx, enter), x, spread), mix(mix(starts[i][1], cy, enter), y, spread));
        hand.style.opacity = clamp((3190 - ms) / 320);
        hand.firstChild.style.opacity = clamp((ms - 640) / 310);
      });
      if (ms > 900) {
        select(title, ease((ms - 900) / 430), hands[0], ms < 2100 ? 'om-cross' : 'om-resize');
        layer.querySelector('.om-box').style.opacity = clamp((2900 - ms) / 240);
      } else layer.querySelector('.om-box').style.opacity = 0;
      headline((ms - 1310) / 770);
      subtitle((ms - 1040) / 940);
      description((ms - 1590) / 1400);
      scope((ms - 1810) / 1000);
    }, () => {
      clearScene();
      window.addEventListener('pointermove', orbit);
      if (!window.IntersectionObserver) return;
      observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          observer.unobserve(entry.target);
          queue.push(entry.target);
        }
        if (!layer.childElementCount && queue.length) section(queue.shift());
      });
      observer.observe(byId('cases'));
      observer.observe(document.querySelector('article'));
    });
  }
  for (const event of ['pointerdown', 'click', 'focusin']) document.addEventListener(event, e => {
    if (!e.target.closest('button, a, video, audio, summary') || replay.contains(e.target)) return;
    // The play button must act on the state the visitor saw before skipping.
    if (e.target.closest('[data-toggle]')) opening = false;
    hurry();
  }, true);
  for (const el of [video, audio]) el.addEventListener('play', hurry);
  motion.addEventListener('change', hurry);
  replay.onclick = build;
  build();
})();
