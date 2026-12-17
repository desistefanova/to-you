(() => {
  'use strict';

  'use strict';

  const { $, christmas: CHRISTMAS, retrigger } = window.SecretGames;
  const LEVELS = window.SecretGames.levels;
  const DIFFICULTY = {
    easy:   { seconds: 60,  speedMin: 12, speedMax: 16, gapMin: 18, gapMax: 24, lives: 3 },
    medium: { seconds: 120, speedMin: 13, speedMax: 19, gapMin: 15, gapMax: 21, lives: 3 },
    hard:   { seconds: 180, speedMin: 14, speedMax: 22, gapMin: 14, gapMax: 19, lives: 3 }
  };
  const GAME_KINDS = ['run', 'tilt', 'maze', 'holes', 'shake', 'hold', 'sing', 'memory', 'slide', 'bells', 'frost', 'chess', 'duck', 'any'];
  const PAYLOAD_VERSION = 1;
  const PBKDF2_ITERATIONS = 150000;
  const SALT_BYTES = 16;
  const IV_BYTES = 12;
  const LIMITS = { name: 40, message: 1000, question: 300, answer: 60, hint: 120 };
  const WRONG_BEFORE_HINT = 2;
  const LINK_PATTERN = /https?:\/\/[^\s<>"']+/gi;
  const LINK_TRAILING = /[.,;:!?)\]}»“”„]+$/;
  const LINK_PROTOCOLS = ['https:', 'http:'];
  const POPUP_DELAY_MS = 1800;
  const OG_TITLE = 'Имаш тайно послание 🔒';
  const TRACKING = {
    endpoint: 'https://monitordash.takecontrolsoft.eu/api/tracking/visit',
    siteId: '87744367FE3C46499610686C733E74F7',
    host: 'toyou.mobisync.eu'
  };
  const TRACK_KIND = { r: 'riddle', run: 'run', tilt: 'tilt', shake: 'shake', hold: 'hold', sing: 'sing', memory: 'memory', slide: 'slide', bells: 'bells', frost: 'frost', maze: 'maze', holes: 'holes', chess: 'chess', duck: 'duck', any: 'random' };

  function track(event) {
    if (location.hostname !== TRACKING.host || !window.fetch) return;
    try {
      fetch(TRACKING.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          siteId: TRACKING.siteId,
          pageUrl: location.origin + '/' + event,
          referrer: document.referrer || null,
          screenWidth: window.screen ? window.screen.width : 0,
          screenHeight: window.screen ? window.screen.height : 0,
          language: navigator.language || null
        }),
        mode: 'cors',
        credentials: 'omit',
        keepalive: true
      }).catch(() => {});
    } catch (e) { /* tracking must never break the page */ }
  }

  document.documentElement.classList.toggle('xmas', CHRISTMAS);

  const WINTER_RIDDLES = [
    { q: 'Бяла пеперуда лети, а не е пеперуда; на длан кацне — вода стане.', a: 'снежинка', h: 'Пада зиме от небето.' },
    { q: 'Стои на двора без крака, с морков за нос и въглени за очи.', a: 'снежен човек', h: 'Правят го децата от сняг.' },
    { q: 'Расте надолу с главата, лете я няма, а зиме блести под стряхата.', a: 'висулка', h: 'Ледена е и виси от покрива.' },
    { q: 'Мост без дъски и без пирони, а зиме сам се строи по реката.', a: 'лед', h: 'По него се пързалят с кънки.' },
    { q: 'Бял дядо с червена шуба, нощем идва и подаръци носи.', a: 'дядо коледа', h: 'Идва по комина на Бъдни вечер.' },
    { q: 'Без крака тича, по снега се плъзга, а децата я теглят нагоре.', a: 'шейна', h: 'Возиш се на нея надолу по пързалката.' },
    { q: 'Бяла покривка цялата земя покри, а пролетта я прибра.', a: 'сняг', h: 'От него става снежен човек.' },
    { q: 'Зиме и лете все в една дреха.', a: 'елха', h: 'Украсяваме я за Коледа.' },
    { q: 'Две сестрички по леда се плъзгат, а с крака не стъпват.', a: 'кънки', h: 'С тях се пързаляш на пързалката.' },
    { q: 'Без ръце рисува по прозореца бели цветя.', a: 'скреж', h: 'Появява се на стъклото в мразовита утрин.' },
    { q: 'Пухкав е и топъл, около врата се увива.', a: 'шал', h: 'Плетат го баби за зимата.' },
    { q: 'Пет братчета в една къщичка живеят и от студа се крият.', a: 'ръкавица', h: 'Слагаш я на ръката.' },
    { q: 'Яде дърва, а сит не става; грее, а слънце не е.', a: 'огън', h: 'Пали се в камината.' },
    { q: 'Рогат е и шейна тегли, Дядо Коледа вози.', a: 'елен', h: 'Рудолф е един от тях.' },
    { q: 'Бяло кълбо по двора търкаляш, а то все по-голямо става.', a: 'снежна топка', h: 'С нея се замерват децата.' }
  ];

  const EMOJIS = [
    ['🎄', 'елха'], ['🎁', 'подарък'], ['⛄', 'снежен човек'], ['❄️', 'снежинка'], ['⭐', 'звезда'], ['🔔', 'звънче'], ['🎅', 'Дядо Коледа'], ['🦌', 'елен'], ['🍪', 'курабийка'],
    ['❤️', 'сърце'], ['😘', 'целувка'], ['🤗', 'прегръдка'], ['😊', 'усмивка'], ['😂', 'смях'], ['🥂', 'наздраве'], ['☕', 'чаша'], ['✨', 'искри'], ['💌', 'писмо']
  ];

  const FORTUNES = [
    'Здраве и много усмивки през цялата година!',
    'Предстои ти пътуване, което ще помниш цял живот.',
    'Голяма любов чука на вратата ти — отвори!',
    'Парите ще идват при теб като снежинки — много и отвсякъде.',
    'Мечта, която отдавна носиш, ще се сбъдне.',
    'Нов приятел ще влезе в живота ти и ще остане.',
    'Успех във всичко, с което се захванеш.',
    'Тази година ще е по-добра от миналата.',
    'Чака те хубава изненада, когато най-малко очакваш.',
    'Щастие в дома и топлина в сърцето.',
    'Ще намериш нещо изгубено — и то не е само вещ.',
    'Повишение, признание и заслужена почивка.',
    'Смях до сълзи поне веднъж всяка седмица.',
    'Късмет на всяка крачка и попътен вятър.',
    'Ново начало, което ще се окаже най-доброто решение.'
  ];

  const WISHES_CHRISTMAS = [
    'Весела Коледа! Нека домът ти е топъл, масата — пълна, а сърцето — спокойно.',
    'Честито Рождество Христово! Мир, здраве и обич за теб и близките ти.',
    'Нека коледната звезда осветява пътя ти през цялата нова година.',
    'Пожелавам ти празници, пълни със смях, уют и хора, които обичаш.',
    'Весели празници и щастлива Нова година! Нека всяко желание стане реалност.',
    'Нека коледното чудо се случи и при теб — тихо, топло и истинско.',
    'За здраве, за късмет, за любов — наздраве и весела Коледа!',
    'Пожелавам ти година, в която всеки ден има повод за усмивка.',
    'Нека снегът покрие тревогите, а пролетта донесе само хубави неща.',
    'Благодаря ти, че те има. Весела Коледа!',
    'Нека новата година ти донесе нови мечти и смелост да ги следваш.',
    'Топли празници, сладък козунак и много прегръдки!'
  ];

  const WISHES_GENERAL = [
    'Пожелавам ти ден, пълен с усмивки и хубави изненади.',
    'Нека всичко, за което мечтаеш, се сбъдва — едно по едно.',
    'Мисля си за теб и ти пожелавам само хубави неща.',
    'Бъди здрав, щастлив и обичан!',
    'Нека днес е началото на нещо прекрасно.',
    'Пожелавам ти сили за трудните дни и хора до теб за хубавите.',
    'Нека късметът те намира, където и да си.'
  ];

  const RIDDLES = [
    { q: 'Седи баба на стол, облечена в сто кожуха. Който я съблича, сълзи рони.', a: 'лук', h: 'Слага се в салатата и щипе очите.' },
    { q: 'Има сто ризи, а нито едно копче.', a: 'зелка', h: 'От нея стават сарми и туршия.' },
    { q: 'Хвърлиш го бяло, а то падне жълто.', a: 'яйце', h: 'Снася го кокошката.' },
    { q: 'Бяло поле, черно семе; който го сее, той си го и разбира.', a: 'писмо', h: 'Пише се и се праща по пощата.' },
    { q: 'Два братя през баир живеят, а никога не се виждат.', a: 'очи', h: 'С тях гледаш.' },
    { q: 'Малко черно кученце — не лае, не хапе, а в къщи не пуска.', a: 'катинар', h: 'Отваря се с ключ.' },
    { q: 'Златна ябълка по небето се търкаля.', a: 'слънце', h: 'Грее през деня.' },
    { q: 'Червена вратичка, а зад нея бели кокошчици.', a: 'зъби', h: 'Миеш ги с четка всяка вечер.' },
    { q: 'Без крила лети, без крака тича, без уста вие.', a: 'вятър', h: 'Духа и люлее дърветата.' },
    { q: 'Зиме и лете все в една дреха.', a: 'елха', h: 'Украсяваме я за Коледа.' },
    { q: 'Без крака върви, без уста часа казва.', a: 'часовник', h: 'Има стрелки и тиктака.' },
    { q: 'Отвън зелена, отвътре червена, с черни зрънца като мушици.', a: 'диня', h: 'Голям летен плод, много сочен.' },
    { q: 'Гола върви, а всички облича.', a: 'игла', h: 'С нея се шие.' }
  ];

  const textEncoder = new TextEncoder();
  const textDecoder = new TextDecoder();

  function bytesToBase64Url(bytes) {
    let binary = '';
    for (let i = 0; i < bytes.length; i += 0x8000) {
      binary += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    }
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function base64UrlToBytes(text) {
    if (!/^[A-Za-z0-9_-]*$/.test(text)) throw new Error('bad base64url');
    const base64 = text.replace(/-/g, '+').replace(/_/g, '/');
    const binary = atob(base64 + '='.repeat((4 - base64.length % 4) % 4));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return bytes;
  }

  function normalizeAnswer(text) {
    return String(text).normalize('NFC').toLowerCase()
      .replace(/[^\p{L}\p{N}\s]/gu, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function encodePayload(payload) {
    return bytesToBase64Url(textEncoder.encode(JSON.stringify(payload)));
  }

  function clip(value, max) {
    return typeof value === 'string' ? value.slice(0, max) : '';
  }

  function decodePayload(text) {
    const raw = JSON.parse(textDecoder.decode(base64UrlToBytes(text)));
    if (!raw || typeof raw !== 'object' || raw.v !== PAYLOAD_VERSION) throw new Error('bad payload');
    if (!Object.prototype.hasOwnProperty.call(DIFFICULTY, raw.d)) throw new Error('bad difficulty');
    if (typeof raw.i !== 'string' || typeof raw.c !== 'string') throw new Error('bad cipher');
    const payload = { v: raw.v, n: clip(raw.n, LIMITS.name).trim() || 'Някой', k: raw.k, d: raw.d, i: raw.i, c: raw.c };
    if (raw.k === 'r') {
      if (typeof raw.q !== 'string' || typeof raw.s !== 'string') throw new Error('bad riddle');
      payload.q = clip(raw.q, LIMITS.question);
      payload.h = clip(raw.h, LIMITS.hint);
      payload.s = raw.s;
    } else if (GAME_KINDS.includes(raw.k)) {
      if (typeof raw.x !== 'string') throw new Error('bad key');
      payload.x = raw.x;
    } else {
      throw new Error('bad kind');
    }
    return payload;
  }

  async function lockWithRandomKey(message) {
    const raw = crypto.getRandomValues(new Uint8Array(32));
    const iv = crypto.getRandomValues(new Uint8Array(IV_BYTES));
    const key = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt']);
    const cipher = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, textEncoder.encode(message));
    return { x: bytesToBase64Url(raw), i: bytesToBase64Url(iv), c: bytesToBase64Url(new Uint8Array(cipher)) };
  }

  async function unlockWithKey(sealed) {
    const key = await crypto.subtle.importKey('raw', base64UrlToBytes(sealed.x), 'AES-GCM', false, ['decrypt']);
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: base64UrlToBytes(sealed.i) }, key, base64UrlToBytes(sealed.c));
    return textDecoder.decode(plain);
  }

  function cryptoAvailable() {
    return !!(window.crypto && window.crypto.subtle && window.crypto.getRandomValues);
  }

  async function deriveKey(answer, salt) {
    const baseKey = await crypto.subtle.importKey('raw', textEncoder.encode(normalizeAnswer(answer)), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt, iterations: PBKDF2_ITERATIONS, hash: 'SHA-256' },
      baseKey,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt']
    );
  }

  async function encryptMessage(message, answer) {
    const salt = crypto.getRandomValues(new Uint8Array(SALT_BYTES));
    const iv = crypto.getRandomValues(new Uint8Array(IV_BYTES));
    const key = await deriveKey(answer, salt);
    const cipher = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, textEncoder.encode(message));
    return { s: bytesToBase64Url(salt), i: bytesToBase64Url(iv), c: bytesToBase64Url(new Uint8Array(cipher)) };
  }

  async function decryptMessage(sealed, answer) {
    const key = await deriveKey(answer, base64UrlToBytes(sealed.s));
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: base64UrlToBytes(sealed.i) }, key, base64UrlToBytes(sealed.c));
    return textDecoder.decode(plain);
  }

  window.SecretMessage = { DIFFICULTY, LEVELS, normalizeAnswer, encodePayload, decodePayload, encryptMessage, decryptMessage, lockWithRandomKey, unlockWithKey };

  const reducedMotionQuery = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  const views = { create: $('view-create'), unlock: $('view-unlock'), error: $('view-error') };
  const stage = $('stage');
  let currentGame = null;
  let currentPayload = null;
  let wrongAnswers = 0;
  let currentRiddle = null;
  let toastTimer = 0;

  const GAME_INFO = {
    run: {
      title: 'Мини 3D пистата',
      text: 'Тичай до финала. Кактусите се прескачат, скалите се заобикалят, а оградите — само със скок.',
      help: (d) => 'Получателят тича по 3D писта около ' + Math.round(DIFFICULTY[d].seconds / 60) + ' мин, за да стигне до печата.'
    },
    tilt: {
      title: 'Наклони телефона',
      text: 'Накланяй телефона, за да търкулнеш восъчната капка в дупката. Задръж я там за миг.',
      help: (d) => 'Получателят накланя телефона, за да вкара восъчна капка в ' + LEVELS.tilt[d] + ' дупки.'
    },
    maze: {
      title: 'Мини снежния лабиринт',
      text: 'Накланяй телефона и търкаляй снежната топка през лабиринта до подаръка.',
      help: (d) => 'Получателят накланя телефона и води топче през леден лабиринт ' + LEVELS.maze[d] + '×' + LEVELS.maze[d] + ' до подаръка.'
    },
    holes: {
      title: 'Заобиколи ледените дупки',
      text: 'Накланяй телефона и води снежната топка до подаръка. Заобикаляй дупките в леда — ако пропадне, почваш реда отначало.',
      help: (d) => 'Получателят води топче с наклон по ' + LEVELS.holes[d].rows + ' ледени коридора, без да пропадне в дупките.'
    },
    duck: {
      title: 'Помогни на патето',
      text: 'Патето с коледна шапка тича по снега. Викай силно, когато наближи препятствие, и то ще скочи!',
      help: (d) => 'Получателят вика в микрофона, за да прескочи патето ' + LEVELS.duck[d] + ' препятствия.'
    },
    shake: {
      title: 'Разклати телефона',
      text: 'Разтръсквай телефона енергично, докато печатът се пропука. Ако спреш, восъкът пак се втвърдява!',
      help: (d) => 'Получателят разтръсква телефона ' + LEVELS.shake[d] + ' пъти, за да се пропука печатът.'
    },
    hold: {
      title: 'Затопли восъка',
      text: '',
      help: (d) => 'Получателят задържа ' + (LEVELS.hold[d].fingers === 2 ? 'два пръста' : 'пръст') + ' върху печата ' + LEVELS.hold[d].seconds + ' секунди.'
    },
    sing: {
      title: 'Изпей на печата',
      text: 'Пей или тананикай мелодия — печатът се топи само от глас с тон, не от шум или говор шепнешком.',
      help: (d) => 'Получателят пее или тананика ' + LEVELS.sing[d] + ' секунди в микрофона.'
    },
    any: {
      title: 'Изиграй случайната игра',
      text: '',
      help: () => 'Получателят получава изненада — различна игра при всяко отваряне на линка.'
    },
    memory: {
      title: 'Намери зимните двойки',
      text: 'Обръщай картите по две и намери всички еднакви двойки.',
      help: (d) => 'Получателят намира ' + LEVELS.memory[d] + ' двойки зимни карти.'
    },
    slide: {
      title: 'Подреди ледените плочки',
      text: 'Докосвай плочка до празното място, за да я плъзнеш. Подреди ги от 1 нататък.',
      help: (d) => 'Получателят подрежда ледени плочки ' + LEVELS.slide[d].n + '×' + LEVELS.slide[d].n + '.'
    },
    bells: {
      title: 'Повтори звънчетата',
      text: 'Слушай и гледай кои звънчета звънят, после ги натисни в същия ред.',
      help: (d) => 'Получателят повтаря мелодия от ' + LEVELS.bells[d] + ' звънчета.'
    },
    chess: {
      title: 'Реши шахматната задача',
      text: 'Белите са отдолу и са на ход. Докосни фигура, после поле, и дай мат на черния цар.',
      help: (d) => ({ easy: 'Получателят решава шахматна задача „мат с 1 ход“.', medium: 'Получателят решава шахматна задача „мат в 2 хода“.', hard: 'Получателят решава две шахматни задачи „мат в 2 хода“.' })[d]
    },
    frost: {
      title: 'Изчисти скрежа',
      text: 'Търкай с пръст по заскреженото стъкло, докато видиш какво свети отвътре.',
      help: (d) => 'Получателят изчиства ' + Math.round(LEVELS.frost[d] * 100) + '% от скрежа на прозорчето.'
    },
    r: {
      title: 'Реши гатанката',
      text: '',
      help: () => 'Получателят решава гатанка. Посланието е шифровано с отговора — без него не може да се прочете дори от кода.'
    }
  };
  for (const [kind, info] of Object.entries(GAME_INFO)) window.SecretGames.titles[kind] = info.title;

  function sealPath() {
    const cx = 160, cy = 130, points = 28;
    let d = '';
    for (let i = 0; i <= points; i++) {
      const a = (i / points) * Math.PI * 2;
      const r = 30 + (i % 2 ? 2.4 : -1.2) + Math.sin(i * 1.7) * 1.4;
      d += (i ? 'L' : 'M') + (cx + Math.cos(a) * r).toFixed(1) + ' ' + (cy + Math.sin(a) * r).toFixed(1);
    }
    $('seal-edge').setAttribute('d', d + 'Z');
  }

  let popupTimer = 0;

  function openPopup() {
    const popup = $('mobisync-popup');
    if (popup.open || views.unlock.hidden) return;
    if (popup.showModal) popup.showModal(); else popup.setAttribute('open', '');
    $('mobisync-close').focus();
  }

  function closePopup() {
    clearTimeout(popupTimer);
    const popup = $('mobisync-popup');
    if (!popup.open) return;
    if (popup.close) popup.close(); else popup.removeAttribute('open');
  }

  function showToast(text) {
    const toast = $('toast');
    toast.textContent = text;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
  }

  function renderMessage(el, text) {
    el.textContent = '';
    let last = 0;
    for (const match of text.matchAll(LINK_PATTERN)) {
      const raw = match[0].replace(LINK_TRAILING, '');
      let url = null;
      try { url = new URL(raw); } catch (e) { url = null; }
      if (!url || !LINK_PROTOCOLS.includes(url.protocol)) continue;
      el.appendChild(document.createTextNode(text.slice(last, match.index)));
      const a = document.createElement('a');
      a.href = url.href;
      a.textContent = raw;
      a.target = '_blank';
      a.rel = 'noopener noreferrer nofollow';
      a.className = 'letter-link';
      el.appendChild(a);
      last = match.index + raw.length;
    }
    el.appendChild(document.createTextNode(text.slice(last)));
  }

  let currentSensor = null;

  function stopGame() {
    if (currentGame) { currentGame.destroy(); currentGame = null; }
    if (currentSensor) { currentSensor.destroy(); currentSensor = null; }
  }

  function showView(name) {
    for (const key of Object.keys(views)) views[key].hidden = key !== name;
    document.body.classList.remove('composing', 'sealed');
    stage.classList.remove('open', 'cracking', 'arrive');
    window.scrollTo(0, 0);
  }

  function route() {
    stopGame();
    closePopup();
    const raw = location.hash.replace(/^#/, '');
    if (!raw) { showCreate(); return; }
    let payload;
    try { payload = decodePayload(raw); } catch (e) { showView('error'); document.title = 'Тайно послание'; track('broken-link'); return; }
    showUnlock(payload);
  }

  function baseUrl() {
    return location.href.split('#')[0].split('?')[0];
  }

  function selectedValue(name) {
    const input = document.querySelector('input[name="' + name + '"]:checked');
    return input ? input.value : '';
  }

  function updateChallengeUi() {
    const kind = selectedValue('challenge');
    const riddle = kind === 'r';
    $('riddle-fields').hidden = !riddle;
    $('difficulty-set').hidden = riddle;
    if (riddle && !currentRiddle) randomRiddle();
    $('challenge-help').textContent = GAME_INFO[kind].help(selectedValue('difficulty'));
  }

  function insertEmoji(emoji) {
    const message = $('message');
    if (message.value.length + emoji.length > LIMITS.message) { showToast('Посланието е пълно.'); return; }
    const start = message.selectionStart ?? message.value.length;
    const end = message.selectionEnd ?? start;
    message.setRangeText(emoji, start, end, 'end');
    message.dispatchEvent(new Event('input', { bubbles: true }));
  }

  function buildEmojiBar() {
    const bar = $('emoji-bar');
    EMOJIS.forEach(([emoji, name]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'emoji-btn';
      b.textContent = emoji;
      b.setAttribute('aria-label', 'Добави ' + name);
      b.addEventListener('mousedown', (e) => e.preventDefault());
      b.addEventListener('click', () => insertEmoji(emoji));
      bar.appendChild(b);
    });
  }

  function updateCounter() {
    $('message-count').textContent = $('message').value.length + ' / ' + LIMITS.message;
  }

  function pickOther(list, current) {
    if (list.length < 2) return list[0];
    let item;
    do { item = list[Math.floor(Math.random() * list.length)]; } while (item === current);
    return item;
  }

  function riddlePool() {
    const all = CHRISTMAS ? WINTER_RIDDLES : RIDDLES.concat(WINTER_RIDDLES);
    return all.filter((r, i) => all.findIndex((x) => x.q === r.q) === i);
  }

  function randomRiddle() {
    currentRiddle = pickOther(riddlePool(), currentRiddle);
    $('riddle-preview').textContent = currentRiddle.q;
    $('riddle-answer').textContent = 'Отговор: ' + currentRiddle.a + ' · Подсказка: ' + currentRiddle.h;
    hideResult();
  }

  const MESSAGE_SOURCES = ['random-fortune', 'random-wish', 'own-message'];
  let messageSource = '';
  let ownText = '';

  function chooseMessage(source) {
    const message = $('message');
    if (messageSource === 'own-message') ownText = message.value;
    messageSource = source;
    MESSAGE_SOURCES.forEach((id) => $(id).setAttribute('aria-pressed', String(id === source)));
    if (source === 'random-fortune') message.value = pickOther(FORTUNES, message.value);
    else if (source === 'random-wish') message.value = pickOther(CHRISTMAS ? WISHES_CHRISTMAS : WISHES_GENERAL, message.value);
    else message.value = ownText;
    $('message-box').hidden = false;
    updateCounter();
    hideResult();
    if (source === 'own-message') message.focus();
  }

  function hideResult() {
    $('result').hidden = true;
  }

  function showCreate() {
    showView('create');
    document.title = 'Тайно послание';
    updateChallengeUi();
    updateCounter();
    setComposing(false);
  }

  function setComposing(on) {
    document.body.classList.toggle('composing', on);
    $('create-form').hidden = !on;
    $('hero-cta').hidden = on;
    if (!on) $('result').hidden = true;
    window.scrollTo(0, 0);
    if (!on) return;
    gallery.center(false);
    $('create-form').focus({ preventScroll: true });
  }

  const gallery = (() => {
    const SETTLE_MS = 140;
    const QUIET_MS = 500;
    let quietUntil = 0;
    let slides = [];
    let dots = [];
    let settle = 0;

    const track = () => $('game-track');
    const current = () => slides.findIndex((s) => s.querySelector('input').checked);

    function mark() {
      const c = current();
      slides.forEach((s, i) => s.classList.toggle('selected', i === c));
      dots.forEach((d, i) => d.setAttribute('aria-current', i === c ? 'true' : 'false'));
      $('game-count').textContent = (c + 1) + ' / ' + slides.length;
      $('game-prev').disabled = c <= 0;
      $('game-next').disabled = c >= slides.length - 1;
    }

    function scrollTo(i, smooth) {
      const t = track();
      const s = slides[i];
      if (!s || !t.clientWidth) return;
      t.scrollTo({ left: s.offsetLeft - (t.clientWidth - s.offsetWidth) / 2, behavior: smooth && !reducedMotionQuery.matches ? 'smooth' : 'auto' });
    }

    function pick(i, scroll) {
      const index = Math.max(0, Math.min(slides.length - 1, i));
      const input = slides[index].querySelector('input');
      if (!input.checked) {
        input.checked = true;
        input.dispatchEvent(new Event('change', { bubbles: true }));
      }
      if (scroll) scrollTo(index, true);
      mark();
    }

    function nearest() {
      const t = track();
      const mid = t.scrollLeft + t.clientWidth / 2;
      let best = 0;
      let distance = Infinity;
      slides.forEach((s, i) => {
        const d = Math.abs(s.offsetLeft + s.offsetWidth / 2 - mid);
        if (d < distance) { distance = d; best = i; }
      });
      return best;
    }

    function init() {
      const t = track();
      slides = Array.from(t.querySelectorAll('.game-slide'));
      const holder = $('game-dots');
      dots = slides.map((slide, i) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'game-dot';
        dot.setAttribute('aria-label', 'Игра ' + (i + 1) + ': ' + slide.querySelector('.game-name').textContent);
        dot.addEventListener('click', () => pick(i, true));
        holder.appendChild(dot);
        return dot;
      });
      t.addEventListener('scroll', () => {
        clearTimeout(settle);
        settle = setTimeout(() => {
          if (!t.clientWidth || performance.now() < quietUntil) return;
          const i = nearest();
          if (i !== current()) pick(i, false);
        }, SETTLE_MS);
      }, { passive: true });
      t.addEventListener('change', (e) => {
        if (e.target.name !== 'challenge') return;
        scrollTo(slides.findIndex((s) => s.querySelector('input') === e.target), true);
        mark();
      });
      $('game-prev').addEventListener('click', () => pick(current() - 1, true));
      $('game-next').addEventListener('click', () => pick(current() + 1, true));
      window.addEventListener('resize', () => scrollTo(current(), false));
      mark();
    }

    function center(smooth) {
      quietUntil = performance.now() + QUIET_MS;
      mark();
      requestAnimationFrame(() => scrollTo(current(), smooth));
    }

    return { init, center };
  })();

  async function onCreate(event) {
    event.preventDefault();
    const error = $('create-error');
    error.textContent = '';
    const name = $('from').value.trim();
    const message = $('message').value;
    const kind = selectedValue('challenge');
    const difficulty = selectedValue('difficulty');
    if (!name) { error.textContent = 'Напиши от кого е посланието.'; $('from').focus(); return; }
    if (!message.trim()) {
      error.textContent = $('message-box').hidden ? 'Избери късметче, пожелание или напиши съобщение.' : 'Посланието е празно.';
      if (!$('message-box').hidden) $('message').focus();
      return;
    }
    if (message.length > LIMITS.message) { error.textContent = 'Посланието е по-дълго от ' + LIMITS.message + ' символа.'; return; }
    const payload = { v: PAYLOAD_VERSION, n: name.slice(0, LIMITS.name), k: kind, d: difficulty };
    const button = $('seal-btn');
    const riddle = currentRiddle;
    if (kind === 'r' && !riddle) { error.textContent = 'Избери гатанка.'; return; }
    if (!cryptoAvailable()) { error.textContent = 'Този браузър не поддържа шифроване. Отвори страницата през https:// в Chrome или Safari.'; return; }
    button.disabled = true;
    button.textContent = 'Запечатвам…';
    try {
      if (kind === 'r') {
        const sealed = await encryptMessage(message, riddle.a);
        Object.assign(payload, { q: riddle.q, h: riddle.h }, sealed);
      } else {
        Object.assign(payload, await lockWithRandomKey(message));
      }
    } catch (e) {
      error.textContent = 'Не успях да запечатам посланието. Опитай отново.';
      return;
    } finally {
      button.disabled = false;
      button.textContent = 'Запечатай и вземи линка';
    }
    const link = baseUrl() + '#' + encodePayload(payload);
    $('link').value = link;
    track('sealed/' + TRACK_KIND[kind]);
    $('result').hidden = false;
    $('result').scrollIntoView({ behavior: reducedMotionQuery.matches ? 'auto' : 'smooth', block: 'center' });
    $('result').focus({ preventScroll: true });
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (e) { /* fall back below */ }
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.className = 'offscreen';
    document.body.appendChild(area);
    area.select();
    area.setSelectionRange(0, text.length);
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    area.remove();
    return ok;
  }

  async function onCopy() {
    const link = $('link').value;
    if (await copyText(link)) {
      showToast('Линкът е копиран ✓');
    } else {
      $('link').focus();
      $('link').select();
      showToast('Задръж върху линка и избери „Копирай“.');
    }
  }

  async function onShare() {
    const link = $('link').value;
    const name = $('from').value.trim();
    if (navigator.share) {
      try {
        await navigator.share({ title: OG_TITLE, text: name + ' ти изпрати запечатано послание 🔒', url: link });
        return;
      } catch (e) {
        if (e && e.name === 'AbortError') return;
      }
    }
    await onCopy();
  }

  function onPreview() {
    location.hash = $('link').value.split('#')[1];
  }

  function formatStatus(s) {
    if (s.state === 'won') return 'Финал! Печатът е твой.';
    const percent = Math.floor(s.progress * 100);
    return 'Изминат път: ' + percent + '% · Животи: ' + s.lives + ' · Печати: ' + s.seals;
  }

  function pickRandomGame() {
    const touch = (navigator.maxTouchPoints || 0) > 0;
    const pool = ['run', 'hold', 'memory', 'slide', 'bells', 'frost', 'chess'].concat(touch ? ['tilt', 'maze', 'holes', 'shake'] : []);
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function showUnlock(payload) {
    currentPayload = payload;
    track('opened/' + TRACK_KIND[payload.k]);
    wrongAnswers = 0;
    showView('unlock');
    document.body.classList.add('sealed');
    document.title = payload.n + ' ти изпрати тайно послание';
    $('unlock-title').textContent = 'Тайно послание от ' + payload.n + '';
    const kind = payload.k === 'any' ? pickRandomGame() : payload.k;
    $('unlock-lead').textContent = (CHRISTMAS ? 'Коледното писмо е запечатано с восък. ' : 'Писмото е запечатано с восък. ') + GAME_INFO[kind].title + ', за да счупиш печата.';
    $('game-card').hidden = true;
    $('sensor-card').hidden = true;
    $('riddle-card').hidden = true;
    $('letter').hidden = true;
    $('send-own').hidden = true;
    closePopup();
    $('riddle-hint').hidden = true;
    $('riddle-error').textContent = '';
    $('guess').value = '';
    if (!cryptoAvailable()) {
      $('unlock-lead').textContent = 'Този браузър не може да отвори печата. Отвори линка в Chrome или Safari (през https://).';
      return;
    }
    if (kind === 'r') {
      $('riddle-q').textContent = payload.q;
      $('riddle-card').hidden = false;
    } else if (kind === 'run') {
      $('game-card').hidden = false;
      const status = $('game-status');
      currentGame = window.SecretGames.Runner3D.create($('game'), DIFFICULTY[payload.d], {
        onStatus: (s) => { status.textContent = formatStatus(s); },
        onWin: onGameWon
      });
    } else {
      $('sensor-title').textContent = GAME_INFO[kind].title;
      $('sensor-text').textContent = GAME_INFO[kind].text;
      $('sensor-card').hidden = false;
      currentSensor = window.SecretGames.create(kind, payload.d, onGameWon);
    }
  }

  async function onGameWon() {
    stopGame();
    const payload = currentPayload;
    if (!payload) return;
    $('game-card').hidden = true;
    $('sensor-card').hidden = true;
    let message;
    try {
      message = await unlockWithKey(payload);
    } catch (e) {
      showView('error');
      return;
    }
    reveal(payload.n, message);
  }

  function onSensorStart() {
    if (currentSensor) currentSensor.start();
  }

  async function onGuess(event) {
    event.preventDefault();
    const payload = currentPayload;
    const guess = $('guess').value;
    const error = $('riddle-error');
    const button = $('unlock-btn');
    if (!normalizeAnswer(guess)) { error.textContent = 'Напиши отговор.'; $('guess').focus(); return; }
    if (!cryptoAvailable()) { error.textContent = 'Този браузър не поддържа шифроване. Отвори линка в Chrome или Safari.'; return; }
    button.disabled = true;
    button.textContent = 'Проверявам…';
    error.textContent = '';
    let message = null;
    try { message = await decryptMessage(payload, guess); } catch (e) { message = null; }
    button.disabled = false;
    button.textContent = 'Отключи';
    if (message === null) {
      wrongAnswers += 1;
      error.textContent = 'Не е това. Опитай пак!';
      retrigger($('riddle-card'), 'shake');
      if (wrongAnswers >= WRONG_BEFORE_HINT) {
        const hint = $('riddle-hint');
        hint.textContent = payload.h ? '💡 Подсказка: ' + payload.h : '💡 Подателят не е оставил подсказка. Помисли още малко!';
        hint.hidden = false;
      }
      $('guess').select();
      return;
    }
    $('riddle-card').hidden = true;
    reveal(payload.n, message);
  }

  const REVEAL = { arriveMs: 700, crackMs: 350, letterMs: 1900 };

  function reveal(name, message) {
    if (currentPayload) track('unsealed/' + TRACK_KIND[currentPayload.k]);
    $('letter-from').textContent = 'От: ' + name;
    renderMessage($('letter-body'), message);
    $('unlock-lead').textContent = CHRISTMAS ? 'Печатът е счупен. Весела Коледа! Ето какво пише:' : 'Печатът е счупен. Ето какво пише:';
    const instant = reducedMotionQuery.matches;
    document.body.classList.remove('sealed');
    stage.classList.add('arrive');
    stage.scrollIntoView({ behavior: instant ? 'auto' : 'smooth', block: 'start' });
    setTimeout(() => {
      stage.classList.remove('arrive');
      stage.classList.add('cracking');
    }, instant ? 0 : REVEAL.arriveMs);
    setTimeout(() => {
      stage.classList.remove('cracking');
      stage.classList.add('open');
    }, instant ? 0 : REVEAL.arriveMs + REVEAL.crackMs);
    setTimeout(() => {
      $('letter').hidden = false;
      $('letter').classList.add('fade-in');
      $('send-own').hidden = false;
      popupTimer = setTimeout(openPopup, POPUP_DELAY_MS);
      $('letter').focus({ preventScroll: true });
      launchConfetti();
    }, instant ? 0 : REVEAL.arriveMs + REVEAL.letterMs);
  }

  function launchConfetti() {
    if (reducedMotionQuery.matches) return;
    const canvas = $('confetti');
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const colors = CHRISTMAS
      ? ['#b3261e', '#8e1d16', '#c9a24a', '#e2c77e', '#f4ecda', '#fbf6ea']
      : ['#b3261e', '#d9453a', '#e7b54a', '#f6ead3', '#7f1713', '#c98b2b', '#5d7f45'];
    const parts = Array.from({ length: 160 }, () => ({
      x: Math.random() * width,
      y: -Math.random() * height * 0.6 - 10,
      vx: (Math.random() - 0.5) * 120,
      vy: 120 + Math.random() * 180,
      r: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 10,
      w: 6 + Math.random() * 6,
      h: 8 + Math.random() * 8,
      c: colors[Math.floor(Math.random() * colors.length)],
      wobble: Math.random() * 10
    }));
    let last = 0;
    const started = performance.now();
    function tick(now) {
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
      last = now;
      ctx.clearRect(0, 0, width, height);
      let alive = 0;
      for (const p of parts) {
        p.vy += 160 * dt;
        p.x += (p.vx + Math.sin(now / 300 + p.wobble) * 40) * dt;
        p.y += p.vy * dt;
        p.r += p.vr * dt;
        if (p.y < height + 20) alive++;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.r);
        ctx.scale(1, Math.cos(p.r * 1.3));
        ctx.fillStyle = p.c;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
      if (alive && now - started < 6000) requestAnimationFrame(tick);
      else ctx.clearRect(0, 0, width, height);
    }
    requestAnimationFrame(tick);
  }

  function onSendOwn() {
    history.pushState(null, '', baseUrl());
    route();
    setComposing(true);
  }

  function setupGameInput() {
    const canvas = $('game');
    const SWIPE = 28;
    let start = null;
    canvas.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      start = { x: e.clientX, y: e.clientY, used: false, id: e.pointerId };
      try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!start || start.used || e.pointerId !== start.id || !currentGame) return;
      const dx = e.clientX - start.x;
      const dy = e.clientY - start.y;
      if (Math.abs(dx) > SWIPE && Math.abs(dx) > Math.abs(dy)) {
        start.used = true;
        if (dx < 0) currentGame.left(); else currentGame.right();
      } else if (dy < -SWIPE) {
        start.used = true;
        currentGame.jump();
      }
    });
    const end = (e) => {
      if (!start || e.pointerId !== start.id) return;
      if (!start.used && currentGame && e.type === 'pointerup') currentGame.jump();
      start = null;
    };
    canvas.addEventListener('pointerup', end);
    canvas.addEventListener('pointercancel', end);
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());

    const bind = (id, action) => {
      const button = $(id);
      button.addEventListener('pointerdown', (e) => { e.preventDefault(); if (currentGame) currentGame[action](); });
      button.addEventListener('click', (e) => { if (e.detail === 0 && currentGame) currentGame[action](); });
    };
    bind('ctl-left', 'left');
    bind('ctl-jump', 'jump');
    bind('ctl-right', 'right');

    window.addEventListener('keydown', (e) => {
      if (!currentGame || views.unlock.hidden) return;
      const tag = e.target && e.target.tagName;
      if ((tag === 'INPUT' || tag === 'TEXTAREA') || (tag === 'BUTTON' && (e.key === ' ' || e.key === 'Enter'))) return;
      const key = e.key;
      if (key === 'ArrowLeft' || key === 'a' || key === 'A') { e.preventDefault(); currentGame.left(); }
      else if (key === 'ArrowRight' || key === 'd' || key === 'D') { e.preventDefault(); currentGame.right(); }
      else if (key === ' ' || key === 'ArrowUp' || key === 'w' || key === 'W') { e.preventDefault(); currentGame.jump(); }
    });
    window.addEventListener('resize', () => { if (currentGame) currentGame.resize(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden && currentGame) currentGame.pause(); });
    window.addEventListener('blur', () => { if (currentGame) currentGame.pause(); });
    if (window.matchMedia) {
      const scheme = matchMedia('(prefers-color-scheme: dark)');
      const refresh = () => { if (currentGame) currentGame.refreshPalette(); };
      if (scheme.addEventListener) scheme.addEventListener('change', refresh);
      else if (scheme.addListener) scheme.addListener(refresh);
    }
  }

  function applySeason() {
    if (!CHRISTMAS) return;
    $('create-title').textContent = 'Изпрати коледно тайно послание';
    $('game-help').textContent = 'Плъзни наляво/надясно, за да смениш платното, докосни, за да скочиш. На клавиатура: стрелки и интервал. Елхичките се прескачат, снежните човеци се заобикалят, а оградите — само със скок.';
    startSnow();
  }

  function startSnow() {
    const still = reducedMotionQuery.matches;
    const canvas = $('snow');
    const ctx = canvas.getContext('2d');
    const flakes = [];
    let width = 0;
    let height = 0;
    let last = 0;
    function size() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const target = Math.round(Math.min(140, width * height / 3200));
      while (flakes.length < target) flakes.push({ x: Math.random() * width, y: Math.random() * height, r: 1 + Math.random() * 2.6, vy: 30 + Math.random() * 50, sp: 0.5 + Math.random(), ph: Math.random() * 6.3 });
      flakes.length = target;
      if (still) tick(0);
    }
    function tick(now) {
      if (!still) requestAnimationFrame(tick);
      const dt = last && !still ? Math.min((now - last) / 1000, 0.05) : 0;
      last = now;
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = 'rgba(255, 255, 255, .9)';
      for (const f of flakes) {
        f.y += f.vy * dt;
        f.x += Math.sin(now / 1000 * f.sp + f.ph) * 20 * dt;
        if (f.y > height + 4) { f.y = -4; f.x = Math.random() * width; }
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    canvas.hidden = false;
    size();
    window.addEventListener('resize', size);
    if (!still) requestAnimationFrame(tick);
  }

  function init() {
    sealPath();
    applySeason();
    $('create-form').addEventListener('submit', onCreate);
    $('create-form').addEventListener('input', hideResult);
    $('create-form').addEventListener('change', (e) => {
      if (e.target.name === 'challenge' || e.target.name === 'difficulty') updateChallengeUi();
    });
    $('sensor-start').addEventListener('click', onSensorStart);
    $('message').addEventListener('input', updateCounter);
    buildEmojiBar();
    gallery.init();
    randomRiddle();
    MESSAGE_SOURCES.forEach((id) => $(id).addEventListener('click', () => chooseMessage(id)));
    $('copy-btn').addEventListener('click', onCopy);
    $('share-btn').addEventListener('click', onShare);
    $('preview-btn').addEventListener('click', onPreview);
    $('link').addEventListener('focus', (e) => e.target.select());
    $('riddle-card').addEventListener('submit', onGuess);
    $('riddle-card').addEventListener('animationend', (e) => { if (e.animationName === 'shake') e.currentTarget.classList.remove('shake'); });
    $('send-own').addEventListener('click', onSendOwn);
    $('start-compose').addEventListener('click', () => setComposing(true));
    $('back-hero').addEventListener('click', () => setComposing(false));
    $('error-create').addEventListener('click', onSendOwn);
    $('mobisync-close').addEventListener('click', closePopup);
    $('mobisync-popup').addEventListener('click', (e) => { if (e.target === e.currentTarget) closePopup(); });
    window.addEventListener('hashchange', route);
    setupGameInput();
    route();
  }

  init();
})();
