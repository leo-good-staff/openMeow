const copy = {
  en: {
    build: 'Replay build',
    subtitle: 'openMeow · Open-source cat intent translator',
    scope: 'Three seconds of audio alone is hard for humans too. Listen and guess first, then check what pre-call video and bowl weight reveal (public audio samples, no login or mic).',
    overviewTitle: 'How openMeow works in 36 seconds',
    overviewDescription: 'The same short meow means different things at an empty bowl and outside a closed door. Software, PCB, CAD and firmware—100% open source.',
    cta: 'View on GitHub & Read Whitepaper',
    benchmarks: 'Read Section 03 Benchmarks →', benchmarkId: '03-benchmarks-why-we-rejected-two-shortcuts',
    illustration: 'Design illustration', before: 'Before the call', first: 'First prediction', check: 'Independent check', later: '+60 s',
    guess: 'What’s your guess?', hint: 'Listen first, then pick one to reveal the prediction.',
    chosen: 'Your guess', reset: 'Try again', unlock: '+60s independent check', next: 'Next case →', again: 'Back to case 01 ↺',
    listen: 'Play', pause: 'Pause', replay: 'Replay', error: 'Audio unavailable. Try playing again.',
    compare: 'Purr protection · A/B comparison', original: 'A · Low end intact', filtered: 'B · Low end reduced',
    experiment: 'A keeps the original spectrum below 250 Hz. B simulates generic noise reduction. It cuts the 20–55 Hz band by 13.2 dB, the loss reported for 774 purrs in section 03. Listen for the quiet rumble on headphones.',
    door: 'Teach “open the door”', play: 'Teach “play with me”', taught: 'Added to this cat’s example dictionary for this case only',
    credits: 'Audio credits & licenses', sources: 'Four recordings from Freesound, each under its own license. The scenes and predictions are examples, separate from the recordings.',
    edits: 'Clips trimmed, level-adjusted and transcoded. Case 03B simulates noise reduction. Case 04 filters a real meow to sound like phone playback.',
    license: 'openMeow contributors license the documentation, diagrams and code for this page under CC BY 4.0. The third-party audio samples are dedicated to the public domain under CC0 1.0 as credited above.',
    cases: [
      {
        tab: 'Food bowl', title: 'Food or attention?', sound: 'Two short meows',
        context: 'The cat crouches beside the bowl. The last stable food weight was 42.0 g.',
        guesses: ['More food', 'Some company', 'Not sure yet'],
        prediction: '“I’m hungry.”',
        reason: 'The call and posture match this cat’s usual request for food. The translation uses only what we knew when the call ended.',
        reading: '42.0 g → 38.4 g',
        evidence: 'Both readings were steady, with no refill in 60 seconds. The 3.6 g drop meets the 2.0 g threshold for checking the prediction. We still need to see this cat alone at the bowl and rule out anyone handling it or another cat interfering before counting a meal or grams eaten.'
      },
      {
        tab: 'Front door', title: 'Out the door or time to play?', sound: 'One soft meow',
        context: 'A single room camera picks up a soft call by the front door. With no wearable, confidence is capped at 0.85.',
        guesses: ['Open the door', 'Play together', 'Not sure yet'],
        prediction: 'She might want the door open, or she might want to play.',
        reason: 'Open the door (0.48) and play together (0.41) are close. You get to choose.',
        reading: 'No change in bowl weight',
        evidence: 'The scale can’t settle this. Pick a meaning to try teaching it. The original pair stays on record.'
      },
      {
        tab: 'Quiet corner', title: 'What does a purr tell you?', sound: 'A low, pulsing purr',
        context: 'The cat moves away from the bowl and tucks its paws under its body. A low rumble continues.',
        guesses: ['Wants food', 'Settling down', 'Not sure yet'],
        prediction: 'The cat walks away from the bowl, still purring.',
        reason: 'There’s a 20–55 Hz rhythm, but the cat is loafing away from the bowl. Watch what happens next. A purr alone can’t tell us how the cat feels.',
        reading: 'The cat stays curled up',
        evidence: 'There’s no sign of eating. The mixed signals remain on record and the cat’s dictionary stays unchanged.'
      },
      {
        tab: 'New room', title: 'Who made that sound?', sound: 'Three thin, distant calls',
        context: 'In an unfamiliar room, a phone is playing nearby. The cat’s mouth is out of view.',
        guesses: ['This cat', 'Phone playback', 'Not sure yet'],
        prediction: 'We can’t tell who made that sound.',
        reason: 'The cat’s mouth is out of view, and the phone is playing nearby.',
        reading: 'The phone goes quiet',
        evidence: 'The calls stop when playback stops. The source is uncertain, so this clip stays out of the cat’s dictionary.'
      }
    ]
  },
  'zh-CN': {
    build: '重播搭页面',
    subtitle: 'openMeow · 开源猫咪个体意图翻译',
    scope: '光听 3 秒猫叫，人也很难猜准。先盲听猜一次，再看加上叫前画面和食盆克重后有什么不同（公开录音示例，无需登录或开麦）。',
    overviewTitle: '36 秒看懂它是怎么工作的',
    overviewDescription: '同一声短「喵」，在空碗边和书房门外不是一个意思。软件、电路、3D 外壳与固件全部开源。',
    cta: '查看 GitHub 仓库与开源白皮书',
    benchmarks: '查看第 03 节实验数据 →', benchmarkId: '03-实测说话为什么放弃两条捷径',
    illustration: '设计示意图', before: '叫声前的现场', first: '当时的判断', check: '独立核对', later: '+60 秒',
    guess: '你猜是哪一种？', hint: '先听原声，选一项，再看当时的判断。',
    chosen: '你的选择', reset: '重新猜', unlock: '+60 秒独立核对', next: '下一例 →', again: '回到第 01 例 ↺',
    listen: '播放', pause: '暂停', replay: '重播', error: '音频暂时无法加载，请重新播放。',
    compare: '护呼噜降噪 A/B 对比', original: 'A · 保留低频', filtered: 'B · 削弱低频',
    experiment: 'A 保留 250 Hz 以下的原频谱。B 模拟通用降噪，将 20–55 Hz 频段削弱 13.2 dB。这个数值来自白皮书第 03 节的 774 段呼噜实验。戴上耳机，留意低沉的颤音。',
    door: '教它“想开门”', play: '教它“想陪玩”', taught: '已加入这只猫的示例词典，仅本例有效',
    credits: '音频署名与许可', sources: '四段原声来自 Freesound，各自按下列许可使用。这里的场景、判断和后续读数是为演示编写的，和原录音分开。',
    edits: '录音经裁剪、音量调整和转码。第 03 例 B 版模拟降噪造成的低频损失，第 04 例对真实猫叫做频带处理以模拟手机外放。',
    license: 'openMeow 贡献者对项目文档、图表及本页代码采用 CC BY 4.0 授权。上述第三方录音均由原作者按 CC0 1.0 贡献至公有领域。',
    cases: [
      {
        tab: '食盆旁', title: '它在催饭，还是想要你陪？', sound: '两声短喵',
        context: '猫蹲在食盆旁。食盆上次稳定净重为 42.0 g。',
        guesses: ['催饭添粮', '求陪互动', '还不确定'],
        prediction: '“我饿了。”',
        reason: '叫声和姿态都像它平时催饭的样子。翻译只用到叫声结束时已经知道的事。',
        reading: '42.0 g → 38.4 g',
        evidence: '60 秒内没人添粮，两次读数都稳定。碗里少了 3.6 g，超过核对这句翻译所需的 2.0 g。要记成它吃下的克数和顿数，还得确认期间没人动过碗、没有别的猫干扰，画面里也只有它在碗边。'
      },
      {
        tab: '玄关', title: '想开门，还是想找你玩？', sound: '一声轻喵',
        context: '房间相机在玄关录到一声轻叫。只有这一个来源，猫没戴穿戴设备，置信度上限为 0.85。',
        guesses: ['想开门', '想陪玩', '还不确定'],
        prediction: '它可能想让你开门，也可能想找你玩。',
        reason: '开门（0.48）和陪玩（0.41）得分接近，两个意思都留给你选。',
        reading: '食盆重量没有变化',
        evidence: '称重分不出这两种意思。试着点选一项教给它，原来的两项候选照旧保留。'
      },
      {
        tab: '角落', title: '听见呼噜，就能放心吗？', sound: '低沉、有节律的呼噜',
        context: '猫离开食盆，收起前爪，蜷在角落。耳边还有一阵低沉的颤音。',
        guesses: ['还想吃饭', '准备休息', '还不确定'],
        prediction: '它还在打呼噜，却离开了食盆。',
        reason: '声音里有 20–55 Hz 的呼噜节律，猫却远离食盆、呈母鸡蹲。留意它接下来的状态，单凭呼噜无法判断它的感受。',
        reading: '猫依然蜷在角落',
        evidence: '没有看到进食。两条线索都留下，先不更新这只猫的声纹词典。'
      },
      {
        tab: '陌生房间', title: '这一声从哪里来？', sound: '三声略显单薄的猫叫',
        context: '猫刚到陌生房间，旁边的手机正在外放。画面里看不到猫的嘴。',
        guesses: ['这只猫', '手机外放', '还不确定'],
        prediction: '还听不出这声喵从哪儿来。',
        reason: '画面里看不到猫的嘴，旁边的手机也在响。',
        reading: '手机停播，叫声也停了',
        evidence: '来源仍不确定。这段声音不写入这只猫的声纹词典。'
      }
    ]
  }
};

const byId = id => document.getElementById(id);
const audio = document.querySelector('audio');
const video = document.querySelector('video');
const whitepaperLinks = document.querySelectorAll('a.cta');
const repository = whitepaperLinks[0].href;
const cases = [...document.querySelectorAll('#cases button')];
const options = [...document.querySelectorAll('#options button')];
const compare = [...document.querySelectorAll('#compare button')];
const teach = [...document.querySelectorAll('#teach button')];
const recordings = ['bowl.mp3', 'door.mp3', 'purr.wav', 'room.mp3'];
const modes = ['CONFIRMED', 'CANDIDATES', 'CONFLICT', 'ABSTAIN'];
const modesZh = ['明确表达', '并列候选', '矛盾提示', '诚实拒识'];
const query = new URLSearchParams(location.search).get('lang');
let lang = ['en', 'zh-CN'].includes(query) ? query : (/^zh/i.test(navigator.language) ? 'zh-CN' : 'en');
let current = 0;
let filtered = false;
let guess = null;
let checked = false;
let lesson = null;

function render() {
  const t = copy[lang];
  const item = t.cases[current];
  const readme = repository + '/blob/main/' + (lang === 'zh-CN' ? 'README_zh-CN.md' : 'README.md');
  whitepaperLinks.forEach(link => link.href = lang === 'zh-CN' ? readme : repository);
  byId('benchmarks').href = readme + '#' + t.benchmarkId;
  document.documentElement.lang = lang;
  document.title = 'openMeow · ' + item.title;
  document.querySelector('meta[name=description]').content = t.subtitle;
  document.querySelectorAll('[data-copy]').forEach(el => el.textContent = t[el.dataset.copy]);
  document.querySelectorAll('[data-lang]').forEach(el => el.setAttribute('aria-pressed', el.dataset.lang === lang));
  cases.forEach((button, i) => {
    button.querySelector('span').textContent = t.cases[i].tab;
    button.setAttribute('aria-pressed', i === current);
  });
  byId('question').textContent = item.title;
  byId('scene').alt = item.tab + ' · ' + t.illustration;
  byId('context').textContent = item.context;
  byId('audio-label').textContent = item.sound + (current === 2 ? (filtered ? ' · B' : ' · A') : '');
  byId('compare').hidden = current !== 2;
  compare.forEach((button, i) => button.setAttribute('aria-pressed', i === Number(filtered)));
  options.forEach((button, i) => button.textContent = item.guesses[i]);
  byId('poll').hidden = guess !== null;
  byId('result').hidden = guess === null;
  byId('verify').hidden = checked;
  byId('outcome').hidden = !checked;
  byId('finish').hidden = !checked;
  byId('teach').hidden = current !== 1 || !checked;
  byId('choice').textContent = guess === null ? '' : t.chosen + ' · ' + item.guesses[guess];
  const mode = lang === 'zh-CN' ? modesZh[current] + ' · ' + modes[current] : modes[current];
  byId('mode').textContent = guess === null ? '' : mode;
  byId('prediction').textContent = guess === null ? '' : item.prediction;
  byId('reason').textContent = guess === null ? '' : item.reason;
  byId('reading').textContent = checked ? item.reading : '';
  byId('evidence').textContent = checked ? item.evidence : '';
  teach.forEach((button, i) => button.setAttribute('aria-pressed', i === lesson));
  byId('taught').textContent = lesson === null ? '' : t.taught + ' · ' + item.guesses[lesson];
  byId('next').textContent = current === cases.length - 1 ? t.again : t.next;
  updatePlayer();
}

function updatePlayer() {
  const t = copy[lang];
  byId('play').setAttribute('aria-label', audio.ended ? t.replay : audio.paused ? t.listen : t.pause);
  byId('play').classList.toggle('playing', !audio.paused);
  byId('clock').textContent = audio.currentTime.toFixed(1) + ' / 3.0 s';
  byId('wave').style.setProperty('--played', (100 * audio.currentTime / audio.duration || 0) + '%');
}

let frame;
function animate() {
  updatePlayer();
  if (!audio.paused) frame = requestAnimationFrame(animate);
}
video.addEventListener('play', () => audio.pause());
audio.addEventListener('play', () => { cancelAnimationFrame(frame); animate(); });
audio.addEventListener('pause', () => { cancelAnimationFrame(frame); updatePlayer(); });
audio.addEventListener('ended', updatePlayer);
audio.addEventListener('error', () => { byId('error').hidden = false; });
function play() {
  video.pause();
  byId('error').hidden = true;
  if (audio.error) loadTrack();
  audio.play().catch(error => {
    if (error.name !== 'AbortError') byId('error').hidden = false;
  });
}
byId('play').onclick = () => audio.paused ? play() : audio.pause();

// Each bar is the RMS level of a slice of the selected recording.
const decoder = new OfflineAudioContext(1, 1, 16000);
async function loadTrack() {
  const src = './demo/' + (filtered ? 'purr-b.wav' : recordings[current]);
  if (audio.getAttribute('src') === src && !audio.error) {
    audio.pause();
    audio.currentTime = 0;
    if (byId('wave').childElementCount) return;
  } else {
    audio.src = src;
  }
  byId('error').hidden = true;
  const wave = byId('wave');
  wave.replaceChildren();
  try {
    const response = await fetch(src);
    const buffer = await decoder.decodeAudioData(await response.arrayBuffer());
    if (audio.getAttribute('src') !== src) return;
    const bars = document.createDocumentFragment();
    const samples = buffer.getChannelData(0);
    const width = Math.floor(samples.length / 80);
    for (let i = 0; i < 80; i++) {
      let sum = 0;
      for (const value of samples.subarray(i * width, (i + 1) * width)) sum += value * value;
      const bar = document.createElement('i');
      bar.style.setProperty('--start', i * 1.25 + '%');
      bar.style.height = Math.min(100, 6 + 175 * (sum / width) ** 0.25) + '%';
      bars.append(bar);
    }
    wave.replaceChildren(bars);
  } catch {
    // Native audio playback remains available if waveform decoding fails.
    if (audio.getAttribute('src') === src && !wave.childElementCount) wave.textContent = '♪';
  }
}

function selectCase(index) {
  current = index;
  guess = lesson = null;
  checked = filtered = false;
  byId('scene').src = current ? './demo/scenes.svg#case' + (current + 1) : './assets/04-home-and-wearable-ecosystem.jpg';
  loadTrack();
  render();
}
cases.forEach((button, i) => button.onclick = () => selectCase(i));
options.forEach((button, i) => button.onclick = () => {
  guess = i;
  render();
  byId('initial').focus();
});
byId('verify').onclick = () => {
  checked = true;
  render();
  byId('outcome').focus();
};
teach.forEach((button, i) => button.onclick = () => {
  lesson = i;
  render();
});
byId('reset').onclick = () => {
  selectCase(current);
  byId('play').focus();
};
byId('next').onclick = () => {
  selectCase((current + 1) % cases.length);
  cases[current].focus();
  byId('cases').scrollIntoView({block: 'nearest'});
};
compare.forEach((button, i) => button.onclick = () => {
  const resume = !audio.paused;
  filtered = Boolean(i);
  loadTrack();
  render();
  if (resume) play();
});
document.querySelectorAll('[data-lang]').forEach(button => button.onclick = () => {
  lang = button.dataset.lang;
  const url = new URL(location.href);
  url.searchParams.set('lang', lang);
  history.replaceState(null, '', url);
  render();
  document.dispatchEvent(new Event('om-language'));
});
selectCase(0);
if (location.hash === '#credits') byId('credits').open = true;
