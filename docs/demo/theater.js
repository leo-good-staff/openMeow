(() => {
  const stage = document.querySelector('[data-theater]');
  const part = name => stage.querySelector('[data-' + name + ']');
  const scene = stage.querySelector('canvas');
  const signal = stage.querySelector('.signals canvas').getContext('2d');
  const ctx = scene.getContext('2d');
  const steps = [...part('theater-bar').children];
  const toggle = part('toggle');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const media = [audio, video];
  const words = {
    en: {
      title: 'Chestnut’s meows', play: 'Play', pause: 'Pause',
      steps: ['Listen', 'Group', 'Check', 'Compare', 'Teach'],
      places: ['07:30  ·  Breakfast', '22:30  ·  Study door', '15:36  ·  Snack cupboard'],
      actions: ['Chestnut walks up to the empty bowl.', 'Chestnut looks up and meows.',
        'The bowl gets lighter after breakfast.', 'Chestnut sits by the door, meowing.',
        'Chestnut rubs against the cupboard.', 'Chestnut smiles.'],
      scale: 'Bowl scale', model: 'General Multimodal Model', cat: 'Chestnut’s Mini Model',
      groups: ['Audio + scene frames…', '2 short calls + bowl frames', '2 short calls + eating frames',
        'Same call + door frames', 'Soft trill + cupboard frames'],
      lines: ['What does she want?', '“It’s time to fill my bowl.”', '“It’s time to fill my bowl.”', '“Open up. I want to come in.”', '“I want that one up there.”', '“I want the freeze-dried treats.”'],
      lesson: 'Teach “Treats”', check: '+60s check',
      logs: ['Chestnut heads to the bowl', 'She looks up', 'She meows twice',
        'These two meows sound alike', 'This is how she asks for food', 'You put 42.0 g in her bowl',
        'We watch the bowl for 60 seconds', 'There’s 2.0 g left in the bowl', 'That night, she meows again',
        'She waits by the study door', 'This time she wants to come in', 'She trills by the cupboard',
        'She rubs the cupboard door', 'You point out the bag on top', 'We add it to Chestnut’s dictionary']
    },
    'zh-CN': {
      title: '栗子的喵声小剧场', play: '播放', pause: '暂停',
      steps: ['听叫声', '比声音', '看克重', '换场景', '教一句'],
      places: ['07:30  ·  早餐时间', '22:30  ·  书房门口', '15:36  ·  零食柜旁'],
      actions: ['栗子走近空碗', '栗子仰头喵喵叫', '早餐后碗里的粮变少了', '栗子蹲在书房门缝前叫', '栗子蹭着零食柜', '栗子开心地眯起眼睛'],
      scale: '饭碗称重垫', model: '通用多模态大模型', cat: '栗子的专属小模型',
      groups: ['听声音 + 看画面…', '两声短喵 + 空碗画面', '两声短喵 + 吃粮画面', '同样短喵 + 门缝画面', '短促颤音 + 蹭柜画面'],
      lines: ['它想说什么？', '“早饭时间到了，碗是空的。”', '“早饭时间到了，碗是空的。”', '“开门，我要进来待着。”', '“我想要上面那个。”', '“想要柜顶那袋冻干。”'],
      lesson: '教一句「想吃冻干」', check: '+60 秒核对',
      logs: ['栗子走向空碗', '它仰起了头', '栗子短短地叫了两声', '这两声和它以前催饭时很像', '它大概是在等早饭',
        '你给栗子添了 42.0 克粮', '看看接下来 60 秒发生了什么', '碗里还剩 2.0 克', '夜里，栗子又这样叫了一声',
        '栗子蹲在书房门缝前', '这回它可能想进书房', '零食柜旁传来一声短促的颤音', '栗子用脸蹭了蹭柜门', '你指了指柜顶那袋冻干', '这次的意思记进了栗子的词典']
    }
  };
  const times = [0, 1.4, 2, 3.2, 4.4, 6.4, 6.9, 9.1, 9.6, 10.4, 11.4, 12.8, 13.4, 14.5, 15];
  const clamp = value => Math.min(1, Math.max(0, value));
  const span = 16 / steps.length;
  function stateAt(at) {
    const step = Math.floor(at / span);
    const check = clamp((at - 6.9) / 2.2);
    const taught = at >= 14.5;
    return {
      at, step, check, taught, place: Math.max(0, step - 2),
      line: taught ? 5 : step, log: times.filter(time => time <= at).length - 1,
      walk: clamp(at / 1.5), call: (at > 1.6 && at < 4.5) || step === 3 || (step === 4 && !taught),
      weight: (42 - 40 * check).toFixed(1) + ' g',
      pointer: clamp((at - 13.5) / 0.95), press: Math.abs(at - 14.5) < 0.12
    };
  }

  const ink = '#532e28', ginger = '#e68a43', cream = '#fff1d5';
  function oval(x, y, rx, ry, fill, turn = 0) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, turn, 0, 2 * Math.PI);
    ctx.fillStyle = fill;
    ctx.fill();
  }
  function path(d, fill, stroke, width = 2) {
    const shape = new Path2D(d);
    if (fill) { ctx.fillStyle = fill; ctx.fill(shape); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(shape); }
  }
  function rect(x, y, w, h, r, fill) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fillStyle = fill;
    ctx.fill();
  }
  function room({place, check, step}) {
    const night = place === 1;
    const light = ctx.createLinearGradient(0, 0, 450, 300);
    light.addColorStop(0, night ? '#183558' : '#ffe4b7');
    light.addColorStop(1, night ? '#507b8c' : '#f2bc8b');
    rect(0, 0, 500, 300, 0, light);
    rect(0, 209, 500, 91, 0, night ? '#305367' : '#d89366');
    path('M0 214H500 M0 253H500 M80 214L8 300 M410 214L488 300', null, '#61392326');
    rect(36, 52, 124, 107, 9, cream);
    rect(42, 58, 112, 94, 6, night ? '#172a48' : '#9dd6d0');
    oval(122, 85, 17, 17, '#fff2ae');
    if (night) oval(129, 79, 16, 16, '#172a48');
    path('M42 135Q65 103 108 134Q134 110 154 122V152H42Z', night ? '#244360' : '#6dad91');
    path('M97 55V153 M40 107H155 M31 157H165', null, cream, 6);
    oval(267, 255, 193, 35, night ? '#213f51' : '#a5604f');
    oval(267, 252, 183, 31, night ? '#41697b' : '#edb881');
    if (night) {
      rect(332, 18, 145, 197, 3, '#142a40');
      path('M343 28H466V213H343Z M343 213L185 300H348L466 213Z', '#ffdc8d');
      path('M357 27L467 26V214L357 230Z', '#375467', '#1e394c', 4);
      path('M370 42H453V114L370 120Z M370 135L453 129V201L370 210Z', '#2c485e');
      oval(374, 125, 6, 6, '#edb871');
    } else if (place === 2) {
      rect(329, 92, 155, 145, 5, '#8a4935');
      rect(337, 99, 139, 122, 4, '#c67245');
      path('M407 99V220 M325 91H487', null, '#884631', 6);
      for (const x of [393, 421]) oval(x, 155, 5, 5, '#ffd585');
      rect(375, 39, 62, 49, 10, '#fff6d4');
      rect(376, 34, 60, 10, 4, '#26766a');
      for (let i = 0; i < 7; i++) rect(383 + i % 4 * 12, 72 - Math.floor(i / 4) * 12, 10, 10, 3, '#e9a34a');
    } else {
      path('M420 164Q377 151 386 108Q422 123 420 164 M421 162Q405 99 437 80Q453 124 421 162 M425 164Q441 112 468 124Q461 154 425 164', '#358571');
      path('M392 159H450L441 214H402Z', '#c56847');
      rect(330, 247, 120, 17, 8, '#245c56');
      rect(344, 251, 28, 7, 3, '#9de1c8');
      path('M343 220H437Q432 251 417 251H362Q348 250 343 220Z', '#fff6df');
      oval(390, 220, 47, 10, cream);
      oval(390, 220, 40, 6, '#cb9773');
      if (step === 2) for (let i = 0; i < 22 - check * 21; i++) {
        oval(360 + i % 7 * 10, 221 - Math.floor(i / 7) * 5, 5, 4, '#874932');
      }
    }
  }
  function cat({at, walk, call, taught, place, step}) {
    const beat = Math.sin(at * 5);
    const stride = walk < 1 ? Math.sin(at * 13) : 0;
    const rub = place === 2 && !taught ? Math.sin(at * 6) : 0;
    ctx.save();
    ctx.translate(132 + walk * 106 + (place === 2 ? 34 : 0), 242);
    oval(-16, 6, 81, 10, '#42211f48');
    ctx.save();
    ctx.translate(-44, -27);
    ctx.rotate(beat * 0.13);
    path('M0 0C-63 16 -98 -20 -80 -57Q-69 -79 -54 -62', null, '#c86731', 19);
    path('M-80 -57Q-69 -79 -54 -62', null, cream, 19);
    ctx.restore();
    oval(-19, -43, 56, 49 + beat, ginger, -0.35);
    oval(6, -39, 29, 36, cream);
    oval(-44, -23, 28, 24, '#d97837');
    for (const x of [-44, -3, 22]) {
      const offset = (x === -3 ? 1 : -1) * stride;
      oval(x + offset * 6, -15, 12, 21, ginger, offset * 0.3);
      oval(x + offset * 10, 1 - Math.max(0, offset * 8), 15, 7, cream);
    }
    ctx.translate(15 + rub * 6, -100 + beat * 2 - Math.abs(stride) * 4 + (step === 2 ? 12 : 0));
    ctx.rotate(rub * 0.14 + (call ? -0.13 : step === 2 ? 0.24 : 0));
    if (call) {
      for (let i = 0; i < 3; i++) {
        const phase = (at * 1.25 + i / 3) % 1;
        ctx.globalAlpha = 1 - phase;
        ctx.beginPath();
        ctx.arc(30, 10, 30 + 58 * phase, -1.12, 0.48);
        ctx.strokeStyle = place === 1 ? '#fff1ac' : '#137066';
        ctx.lineWidth = 4;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    path('M-48 -18Q-56 -76 -43 -68L-10 -41H23L52 -66Q61 -74 55 -10Z', ginger);
    path('M-40 -27L-44 -56L-18 -36M31 -36L49 -55L48 -22', '#eb9c84');
    oval(2, -3, 58, 48, ginger);
    path('M-17 -47Q-6 -18 -7 -50M-1 -50Q6 -13 9 -50M16 -49Q14 -23 27 -45', '#b4572e');
    oval(11, 16, 43, 27, cream);
    for (const x of [-13, 33]) {
      if (taught || Math.sin(at * 3) > 0.993) {
        path('M' + (x - 8) + ' 0q8 -11 16 0', null, ink, 4);
      } else {
        oval(x, call ? -7 : -3, 6, 8, ink);
        oval(x + 2, call ? -10 : -6, 2.2, 2.2, 'white');
      }
      oval(x, 9, 8, 3, '#ef9a7a');
    }
    path('M6 6Q12 2 18 6Q12 16 6 6', '#a2483b');
    if (call) oval(12, 19, 6, 5 + 4 * Math.sin(at * 14), ink);
    else path('M12 11V15Q6 23 1 16M12 15Q19 23 24 16', null, ink, 2.5);
    path('M-29 10L-58 5 M-29 16L-56 23 M46 10L67 4 M46 16L66 22', null, ink, 1.5);
    if (taught) {
      ctx.translate(43, -76 - beat * 5);
      path('M0 14C-35 -5 -8 -20 0 -7C10 -22 33 -4 0 14', '#cd503d');
    }
    ctx.restore();
  }

  let previewStep;
  function trace(s) {
    const {at, call, step, place} = s;
    signal.clearRect(0, 0, 90, 80);
    for (let i = 0; i < 13; i++) {
      const wave = Math.abs(Math.sin(i * 3.6 - at * 9) * Math.cos(i * 0.3 + at * 4));
      const height = 5 + wave * (call ? 68 : 28);
      signal.fillStyle = call && wave > 0.4 ? '#ffcd88' : '#86d6c6';
      signal.fillRect(i * 7, 40 - height / 2, 4, height);
    }
    if (previewStep === step) return;
    previewStep = step;
    signal.clearRect(90, 0, 150, 80);
    signal.fillStyle = cream;
    signal.fillRect(96, 38, 20, 4);
    signal.fillRect(104, 30, 4, 20);

    // Capture the quiet scene before drawing the live action. Check shows breakfast.
    room({...s, check: 0});
    cat({...s, at: 1.5, walk: 1, call: false, taught: false});
    function still(x, left, top, size) {
      signal.beginPath();
      signal.roundRect(x, 12, 54, 56, 7);
      signal.save();
      signal.clip();
      signal.imageSmoothingQuality = 'high';
      signal.drawImage(scene, left * 2, top * 2, size * 2, size * 2, x, 12, 54, 56);
      signal.restore();
      signal.strokeStyle = cream;
      signal.lineWidth = 2;
      signal.stroke();
    }
    still(124, 137, 47, 232);
    if (place === 1) still(184, 248, 12, 235);
    else if (place === 2) still(184, 268, 25, 222);
    else still(184, 305, 136, 159);
  }

  let at = 0, stopAt = 16, frame, last, origin, beat;
  let running = false;
  let auto = !motion.matches;
  const lesson = part('lesson');
  const progress = stage.querySelector('.check-line i');
  const fields = ['time', 'place', 'scale', 'weight', 'model', 'group', 'cat', 'says', 'check', 'seconds'];
  const nodes = fields.map(part);
  const clock = seconds => '00:' + String(Math.floor(seconds)).padStart(2, '0');
  function draw() {
    const s = stateAt(at);
    const t = words[lang];
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    ctx.lineCap = 'round';
    trace(s);
    room(s);
    cat(s);
    if (beat !== s.log) {
      beat = s.log;
      scene.setAttribute('aria-label', t.actions[s.line]);
      [...part('log').children].forEach((row, i) => {
        const entry = s.log - i;
        row.dataset.stamp = entry < 0 ? '' : clock(times[entry]);
        row.textContent = t.logs[entry] || '';
      });
      steps.forEach((el, i) => {
        if (s.step === i) el.setAttribute('aria-current', 'step');
        else el.removeAttribute('aria-current');
      });
    }
    lesson.hidden = s.step !== 4 || at > 14.6;
    if (!lesson.hidden) {
      lesson.style.setProperty('--dx', (1 - s.pointer) * 32 + 'px');
      lesson.style.setProperty('--dy', (1 - s.pointer) * 54 + 'px');
      lesson.style.transform = s.press ? 'scale(.9)' : '';
    }
    const values = [clock(at) + ' / 00:16', t.places[s.place], t.scale, s.step < 2 ? '—' : s.weight,
      t.model, t.groups[s.step], t.cat, t.lines[s.line], t.check, Math.round(s.check * 60) + ' s'];
    nodes.forEach((el, i) => {
      if (el.textContent !== values[i]) el.textContent = values[i];
    });
    progress.style.transform = 'scaleX(' + s.check + ')';
    steps.forEach((el, i) => el.style.setProperty('--fill', clamp(at / span - i) * 100 + '%'));
  }
  function controls() {
    toggle.setAttribute('aria-pressed', running);
    toggle.textContent = running ? words[lang].pause : words[lang].play;
  }
  function tick(now) {
    const elapsed = now - last;
    if (elapsed >= 1000 / 30) {
      last = now - elapsed % (1000 / 30);
      at += (now - origin) / 1000;
      origin = now;
      if (stopAt < 16 && at >= stopAt) {
        at = stopAt;
        pause();
      }
      at %= 16;
      draw();
    }
    if (running) frame = requestAnimationFrame(tick);
  }
  function pause() {
    running = false;
    cancelAnimationFrame(frame);
    controls();
  }
  function playTo(end) {
    cancelAnimationFrame(frame);
    stopAt = end;
    running = true;
    last = origin = performance.now();
    controls();
    frame = requestAnimationFrame(tick);
  }
  function translate() {
    const t = words[lang];
    byId('theater-title').textContent = t.title;
    lesson.textContent = t.lesson;
    steps.forEach((el, i) => el.textContent = t.steps[i]);
    beat = -1;
    controls();
    draw();
  }
  function takeFocus() {
    auto = false;
    media.forEach(el => el.pause());
  }
  toggle.onclick = () => {
    takeFocus();
    if (running) pause();
    else playTo(16);
  };
  steps.forEach((el, i) => el.onclick = () => {
    takeFocus();
    const end = (i + 1) * span - 0.18;
    at = motion.matches ? end : i * span;
    draw();
    if (motion.matches) pause();
    else playTo(end);
  });
  function yieldToMedia() {
    auto = false;
    pause();
  }
  byId('play').addEventListener('click', yieldToMedia);
  video.addEventListener('click', yieldToMedia);
  media.forEach(el => el.addEventListener('play', yieldToMedia));
  motion.addEventListener('change', () => { if (motion.matches) { auto = false; pause(); } });
  document.addEventListener('om-language', translate);
  document.addEventListener('om-building', () => {
    auto = running;
    pause();
  });
  function resume() {
    if (auto && !motion.matches && media.every(el => el.paused)) playTo(stopAt);
  }
  document.addEventListener('om-built', resume);
  translate();
  if (auto) playTo(16);
})();
