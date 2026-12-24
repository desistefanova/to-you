(() => {
  'use strict';

  const { t: tr } = window.SecretLang;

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
  const POPUP_DELAY_MS = 4000;
  const OG_TITLE = tr('You have a secret message 🔒');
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
    { q: tr('I fly like a white butterfly, but I am no butterfly; land me on your palm and I turn to water.'), a: tr('snowflake'), h: tr('It falls from the sky in winter.') },
    { q: tr('I stand in the yard with no legs, a carrot for a nose and coal for eyes.'), a: tr('snowman'), h: tr('Children build it out of snow.') },
    { q: tr('I grow upside down, I am gone in summer, and in winter I shine under the roof.'), a: tr('icicle'), h: tr('It is made of ice and hangs from the roof.') },
    { q: tr('A bridge with no planks and no nails that builds itself over the river in winter.'), a: tr('ice'), h: tr('People skate on it.') },
    { q: tr('A white-bearded old man in a red coat who comes at night and brings presents.'), a: tr('santa'), h: tr('He comes down the chimney on Christmas Eve.') },
    { q: tr('No legs, yet it races down the snow, and children pull it back up the hill.'), a: tr('sled'), h: tr('You ride it down a snowy slope.') },
    { q: tr('A white blanket covered the whole ground, and spring took it away.'), a: tr('snow'), h: tr('You can build a snowman out of it.') },
    { q: tr('Winter and summer, always in the same green dress.'), a: tr('tree'), h: tr('We decorate it for Christmas.') },
    { q: tr('Two sisters glide across the ice but never take a step.'), a: tr('skates'), h: tr('You wear them at the ice rink.') },
    { q: tr('With no hands it paints white flowers on the window.'), a: tr('frost'), h: tr('It shows up on the glass on a freezing morning.') },
    { q: tr('Soft and warm, I wrap around your neck.'), a: tr('scarf'), h: tr('Grandmas knit it for winter.') },
    { q: tr('Five little brothers live in one little house and hide from the cold.'), a: tr('glove'), h: tr('You put it on your hand.') },
    { q: tr('It eats wood but is never full; it gives warmth but is not the sun.'), a: tr('fire'), h: tr('It burns in the fireplace.') },
    { q: tr('It has antlers, pulls a sleigh and gives Santa a ride.'), a: tr('reindeer'), h: tr('Rudolph is one of them.') },
    { q: tr('You roll a white ball across the yard and it keeps getting bigger.'), a: tr('snowball'), h: tr('Children throw it at each other.') }
  ];

  const EMOJIS = [
    ['🎄', tr('Christmas tree')], ['🎁', tr('present')], ['⛄', tr('snowman')], ['❄️', tr('snowflake')], ['⭐', tr('star')], ['🔔', tr('bell')], ['🎅', tr('Santa')], ['🦌', tr('reindeer')], ['🍪', tr('cookie')],
    ['❤️', tr('heart')], ['😘', tr('kiss')], ['🤗', tr('hug')], ['😊', tr('smile')], ['😂', tr('laughter')], ['🥂', tr('cheers')], ['☕', tr('cup')], ['✨', tr('sparkles')], ['💌', tr('love letter')]
  ];

  const FORTUNES = [
    tr('Good health and lots of smiles all year long!'),
    tr('A trip is coming that you will remember for the rest of your life.'),
    tr('A great love is knocking on your door: open it!'),
    tr('Money will come to you like snowflakes: plenty, and from everywhere.'),
    tr('A dream you have carried for a long time will come true.'),
    tr('A new friend will walk into your life and stay.'),
    tr('Success in everything you set your hand to.'),
    tr('This year will be better than the last.'),
    tr('A lovely surprise is waiting for you when you least expect it.'),
    tr('Happiness at home and warmth in your heart.'),
    tr('You will find something you lost, and it is more than a thing.'),
    tr('A promotion, recognition and a well-earned rest.'),
    tr('Laughing till you cry at least once a week.'),
    tr('Luck at every step and the wind at your back.'),
    tr('A new beginning that will turn out to be your best decision.')
  ];

  const WISHES_CHRISTMAS = [
    tr('Merry Christmas! May your home be warm, your table full and your heart at peace.'),
    tr('Merry Christmas! Peace, health and love to you and everyone close to you.'),
    tr('May the Christmas star light your way all through the new year.'),
    tr('I wish you holidays full of laughter, comfort and the people you love.'),
    tr('Happy holidays and a happy New Year! May every wish come true.'),
    tr('May the Christmas miracle find you too: quiet, warm and real.'),
    tr('To health, to luck, to love: cheers and Merry Christmas!'),
    tr('I wish you a year where every day gives you a reason to smile.'),
    tr('May the snow cover your worries and spring bring only good things.'),
    tr('Thank you for being you. Merry Christmas!'),
    tr('May the new year bring you new dreams and the courage to follow them.'),
    tr('Warm holidays, sweet treats and lots of hugs!')
  ];

  const WISHES_GENERAL = [
    tr('I wish you a day full of smiles and lovely surprises.'),
    tr('May everything you dream of come true, one by one.'),
    tr('I am thinking of you and wishing you only good things.'),
    tr('Be healthy, happy and loved!'),
    tr('May today be the start of something wonderful.'),
    tr('I wish you strength for the hard days and good people beside you for the happy ones.'),
    tr('May luck find you wherever you are.')
  ];

  const RIDDLES = [
    { q: tr('A granny sits in a hundred coats; whoever undresses her sheds tears.'), a: tr('onion'), h: tr('It goes in salads and stings your eyes.') },
    { q: tr('It wears a hundred shirts and not a single button.'), a: tr('cabbage'), h: tr('Its leaves wrap tightly into a round head.') },
    { q: tr('Throw it up white and it comes down yellow.'), a: tr('egg'), h: tr('A hen lays it.') },
    { q: tr('A white field with black seeds; only the one who sowed them understands them.'), a: tr('letter'), h: tr('You write it and send it by post.') },
    { q: tr('Two brothers live on either side of a hill and never see each other.'), a: tr('eyes'), h: tr('You see with them.') },
    { q: tr('A little black dog that does not bark or bite, yet lets no one into the house.'), a: tr('lock'), h: tr('It opens with a key.') },
    { q: tr('A golden apple rolls across the sky.'), a: tr('sun'), h: tr('It shines during the day.') },
    { q: tr('A red little door with white little hens behind it.'), a: tr('teeth'), h: tr('You brush them every night.') },
    { q: tr('It flies with no wings, runs with no legs and howls with no mouth.'), a: tr('wind'), h: tr('It blows and sways the trees.') },
    { q: tr('Winter and summer, always in the same green dress.'), a: tr('tree'), h: tr('We decorate it for Christmas.') },
    { q: tr('It runs with no legs and tells the time with no mouth.'), a: tr('clock'), h: tr('It has hands and it ticks.') },
    { q: tr('Green outside, red inside, with black seeds like little flies.'), a: tr('watermelon'), h: tr('A big, juicy summer fruit.') },
    { q: tr('It goes about bare, yet it dresses everyone.'), a: tr('needle'), h: tr('You sew with it.') }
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
    const payload = { v: raw.v, n: clip(raw.n, LIMITS.name).trim() || tr('Someone'), k: raw.k, d: raw.d, i: raw.i, c: raw.c };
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
      title: tr('Run the 3D track'),
      text: tr('Run to the finish. Jump over cacti, go around rocks, and fences can only be jumped.'),
      help: (d) => tr('They run a 3D track for about ') + Math.round(DIFFICULTY[d].seconds / 60) + tr(' min to reach the seal.')
    },
    tilt: {
      title: tr('Tilt your phone'),
      text: tr('Tilt your phone to roll the wax drop into the hole. Keep it there for a moment.'),
      help: (d) => tr('They tilt the phone to roll a wax drop into ') + LEVELS.tilt[d] + tr(' holes.')
    },
    maze: {
      title: tr('Get through the snow maze'),
      text: tr('Tilt your phone and roll the snowball through the maze to the gift.'),
      help: (d) => tr('They tilt the phone to roll a ball through a ') + LEVELS.maze[d] + '×' + LEVELS.maze[d] + tr(' ice maze to the gift.')
    },
    holes: {
      title: tr('Steer around the ice holes'),
      text: tr('Tilt your phone and guide the snowball to the gift. Avoid the holes in the ice: if it falls in, the row starts over.'),
      help: (d) => tr('They tilt the phone to guide a ball along ') + LEVELS.holes[d].rows + tr(' icy corridors without falling into the holes.')
    },
    duck: {
      title: tr('Help the duck'),
      text: tr('The duck in a Santa hat runs through the snow. Shout loud when an obstacle comes and it will jump!'),
      help: (d) => tr('They shout into the microphone so the duck jumps ') + LEVELS.duck[d] + tr(' obstacles.')
    },
    shake: {
      title: tr('Shake your phone'),
      text: tr('Shake your phone hard until the seal cracks. If you stop, the wax hardens again!'),
      help: (d) => tr('They shake the phone ') + LEVELS.shake[d] + tr(' times to crack the seal.')
    },
    hold: {
      title: tr('Warm up the wax'),
      text: '',
      help: (d) => tr('They hold ') + (LEVELS.hold[d].fingers === 2 ? tr('two fingers') : tr('a finger')) + tr(' on the seal for ') + LEVELS.hold[d].seconds + tr(' seconds.')
    },
    sing: {
      title: tr('Sing to the seal'),
      text: tr('Sing or hum a tune: the seal melts only for a voice that holds a note, not for noise or whispering.'),
      help: (d) => tr('They sing or hum into the microphone for {n} seconds.', { n: LEVELS.sing[d] })
    },
    any: {
      title: tr('Play the surprise game'),
      text: '',
      help: () => tr('They get a surprise: a different game every time the link is opened.')
    },
    memory: {
      title: tr('Find the winter pairs'),
      text: tr('Turn the cards two at a time and find all the matching pairs.'),
      help: (d) => tr('They find ') + LEVELS.memory[d] + tr(' pairs of winter cards.')
    },
    slide: {
      title: tr('Put the ice tiles in order'),
      text: tr('Tap a tile next to the empty space to slide it. Put them in order from 1 up.'),
      help: (d) => tr('They put {n}×{n} ice tiles in order.', { n: LEVELS.slide[d].n })
    },
    bells: {
      title: tr('Play the bells back'),
      text: tr('Watch and listen to which bells ring, then tap them in the same order.'),
      help: (d) => tr('They play back a tune of ') + LEVELS.bells[d] + tr(' bells.')
    },
    chess: {
      title: tr('Solve the chess problem'),
      text: tr('White is at the bottom and to move. Tap a piece, then a square, and checkmate the black king.'),
      help: (d) => ({ easy: tr('They solve a “mate in 1” chess problem.'), medium: tr('They solve a “mate in 2” chess problem.'), hard: tr('They solve two “mate in 2” chess problems.') })[d]
    },
    frost: {
      title: tr('Clear the frost'),
      text: tr('Rub the frosted glass with your finger until you see what glows behind it.'),
      help: (d) => tr('They clear ') + Math.round(LEVELS.frost[d] * 100) + tr('% of the frost from the window.')
    },
    r: {
      title: tr('Solve the riddle'),
      text: '',
      help: () => tr('They solve a riddle. The message is encrypted with the answer: without it, not even the code can read it.')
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
    try { payload = decodePayload(raw); } catch (e) { showView('error'); document.title = tr('Secret Message'); track('broken-link'); return; }
    showUnlock(payload);
  }

  function baseUrl() {
    return window.SecretLang.withLang(location.href.split('#')[0].split('?')[0]);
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
    if (message.value.length + emoji.length > LIMITS.message) { showToast(tr('The message is full.')); return; }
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
      b.setAttribute('aria-label', tr('Add ') + name);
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
    $('riddle-answer').textContent = tr('Answer: ') + currentRiddle.a + tr(' · Hint: ') + currentRiddle.h;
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
    document.title = tr('Secret Message');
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
        dot.setAttribute('aria-label', tr('Game ') + (i + 1) + ': ' + slide.querySelector('.game-name').textContent);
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
    if (!name) { error.textContent = tr('Write who the message is from.'); $('from').focus(); return; }
    if (!message.trim()) {
      error.textContent = $('message-box').hidden ? tr('Pick a fortune or a wish, or write a message.') : tr('The message is empty.');
      if (!$('message-box').hidden) $('message').focus();
      return;
    }
    if (message.length > LIMITS.message) { error.textContent = tr('The message is longer than ') + LIMITS.message + tr(' characters.'); return; }
    const payload = { v: PAYLOAD_VERSION, n: name.slice(0, LIMITS.name), k: kind, d: difficulty };
    const button = $('seal-btn');
    const riddle = currentRiddle;
    if (kind === 'r' && !riddle) { error.textContent = tr('Pick a riddle.'); return; }
    if (!cryptoAvailable()) { error.textContent = tr('This browser does not support encryption. Open the page over https:// in Chrome or Safari.'); return; }
    button.disabled = true;
    button.textContent = tr('Sealing…');
    try {
      if (kind === 'r') {
        const sealed = await encryptMessage(message, riddle.a);
        Object.assign(payload, { q: riddle.q, h: riddle.h }, sealed);
      } else {
        Object.assign(payload, await lockWithRandomKey(message));
      }
    } catch (e) {
      error.textContent = tr('The message could not be sealed. Please try again.');
      return;
    } finally {
      button.disabled = false;
      button.textContent = tr('Seal it and get the link');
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
      showToast(tr('Link copied ✓'));
    } else {
      $('link').focus();
      $('link').select();
      showToast(tr('Press and hold the link, then choose “Copy”.'));
    }
  }

  async function onShare() {
    const link = $('link').value;
    const name = $('from').value.trim();
    if (navigator.share) {
      try {
        await navigator.share({ title: OG_TITLE, text: name + tr(' sent you a sealed message 🔒'), url: link });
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
    if (s.state === 'won') return tr('Finish! The seal is yours.');
    const percent = Math.floor(s.progress * 100);
    return tr('Distance: ') + percent + tr('% · Lives: ') + s.lives + tr(' · Seals: ') + s.seals;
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
    document.title = payload.n + tr(' sent you a secret message');
    $('unlock-title').textContent = tr('A secret message from {name}', { name: payload.n });
    const kind = payload.k === 'any' ? pickRandomGame() : payload.k;
    $('unlock-lead').textContent = (CHRISTMAS ? tr('The Christmas letter is sealed with wax. ') : tr('The letter is sealed with wax. ')) + GAME_INFO[kind].title + tr(' to break the seal.');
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
      $('unlock-lead').textContent = tr('This browser cannot open the seal. Open the link in Chrome or Safari (over https://).');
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
    if (!normalizeAnswer(guess)) { error.textContent = tr('Write an answer.'); $('guess').focus(); return; }
    if (!cryptoAvailable()) { error.textContent = tr('This browser does not support encryption. Open the link in Chrome or Safari.'); return; }
    button.disabled = true;
    button.textContent = tr('Checking…');
    error.textContent = '';
    let message = null;
    try { message = await decryptMessage(payload, guess); } catch (e) { message = null; }
    button.disabled = false;
    button.textContent = tr('Unlock');
    if (message === null) {
      wrongAnswers += 1;
      error.textContent = tr('Not quite. Try again!');
      retrigger($('riddle-card'), 'shake');
      if (wrongAnswers >= WRONG_BEFORE_HINT) {
        const hint = $('riddle-hint');
        hint.textContent = payload.h ? tr('💡 Hint: ') + payload.h : tr('💡 The sender left no hint. Think a little longer!');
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
    $('letter-from').textContent = tr('From: ') + name;
    renderMessage($('letter-body'), message);
    $('unlock-lead').textContent = CHRISTMAS ? tr('The seal is broken. Merry Christmas! Here is what it says:') : tr('The seal is broken. Here is what it says:');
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
    $('create-title').textContent = tr('Send a Christmas secret message');
    $('game-help').textContent = tr('Swipe left or right to switch lanes, tap to jump. On a keyboard: arrows and space. Jump over the little trees, go around the snowmen, and fences can only be jumped.');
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
    window.SecretLang.translatePage();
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
