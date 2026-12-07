(() => {
  'use strict';

  // --- Config ---
  const DURATIONS = [15, 30, 45, 60];
  const DEFAULT_MINUTES = 60;
  const STORAGE_KEY = 'candle-session-v1';
  const MIN_WAX_RATIO = 0.10; // small stub left when fully burned
  const WAX_TOP_Y = 10;
  const WAX_BOTTOM_Y = 286;
  const BURN_TRAVEL = WAX_BOTTOM_Y - WAX_TOP_Y; // 276

  const TAROT_DECK = [
    { numeral: '0',    symbol: '🌿', name: 'The Fool',           meaning: 'A fresh start is calling.' },
    { numeral: 'I',    symbol: '✦',  name: 'The Magician',       meaning: 'You already have what you need.' },
    { numeral: 'II',   symbol: '☽',  name: 'The High Priestess', meaning: 'Trust your inner voice.' },
    { numeral: 'III',  symbol: '🌸', name: 'The Empress',        meaning: 'Nurture what is growing.' },
    { numeral: 'IV',   symbol: '♄',  name: 'The Emperor',        meaning: 'Stand gently in your power.' },
    { numeral: 'VI',   symbol: '♥',  name: 'The Lovers',         meaning: 'Choose with your heart.' },
    { numeral: 'IX',   symbol: '🕯', name: 'The Hermit',         meaning: 'The quiet holds your answer.' },
    { numeral: 'X',    symbol: '☸',  name: 'Wheel of Fortune',   meaning: 'The cycle is turning for you.' },
    { numeral: 'XI',   symbol: '∞',  name: 'Strength',           meaning: 'Soft courage is still courage.' },
    { numeral: 'XIII', symbol: '🦋', name: 'Transformation',     meaning: 'Let the old shape fall away.' },
    { numeral: 'XVII', symbol: '★',  name: 'The Star',           meaning: 'Hope is closer than it seems.' },
    { numeral: 'XVIII',symbol: '☾',  name: 'The Moon',           meaning: 'Trust what you feel in the dark.' },
    { numeral: 'XIX',  symbol: '☀',  name: 'The Sun',            meaning: 'Warmth and clarity are coming.' }
  ];

  const CRYSTAL_COLORS = {
    'deep-blue':   { label: 'deep blue',   base: '#1f6fbf', light: '#7fd0ff', dark: '#0f3f78', glow: 'rgba(80,160,255,0.45)' },
    'light-blue':  { label: 'light blue',  base: '#7fc8f2', light: '#d8f3ff', dark: '#3a8fbe', glow: 'rgba(140,220,255,0.45)' },
    'green':       { label: 'green',       base: '#4fae72', light: '#b9f0c9', dark: '#1f6a42', glow: 'rgba(120,220,150,0.40)' },
    'yellow':      { label: 'yellow',      base: '#e6c35a', light: '#fff3b0', dark: '#9a7518', glow: 'rgba(255,225,120,0.42)' },
    'red':         { label: 'red',         base: '#d45a5a', light: '#ffc0c0', dark: '#8a1f2a', glow: 'rgba(255,120,120,0.40)' },
    'pink':        { label: 'pink',        base: '#e48ab8', light: '#ffd6ea', dark: '#a84a78', glow: 'rgba(255,160,210,0.42)' },
    'orange':      { label: 'orange',      base: '#e39a4a', light: '#ffd8a8', dark: '#a85a18', glow: 'rgba(255,170,90,0.42)' },
    'clear':       { label: 'clear',       base: '#dfe8ee', light: '#ffffff', dark: '#9aaab5', glow: 'rgba(230,245,255,0.35)' }
  };

  const ALTAR_ITEMS = [
    { type: 'crystal', color: 'deep-blue' },
    { item: '🪔', label: 'incense' },
    { item: '🌿', label: 'herbs' },
    { item: '🖤', label: 'obsidian' },
    { item: '🕯️', label: 'taper' },
    { item: '☽',  label: 'moon' },
    { type: 'crystal', color: 'light-blue' },
    { type: 'crystal', color: 'green' },
    { type: 'crystal', color: 'yellow' },
    { type: 'crystal', color: 'red' },
    { type: 'crystal', color: 'pink' },
    { type: 'crystal', color: 'orange' },
    { type: 'crystal', color: 'clear' },
    { item: '',   label: 'empty' }
  ];

  // --- Elements ---
  const timeDisplay = document.getElementById('timeDisplay');
  const statusText = document.getElementById('statusText');
  const mainBtn = document.getElementById('mainBtn');
  const resetBtn = document.getElementById('resetBtn');
  const durationsEl = document.getElementById('durations');
  const chips = Array.from(durationsEl.querySelectorAll('.chip'));
  const glows = Array.from(document.querySelectorAll('.glow'));
  const flames = Array.from(document.querySelectorAll('.flame'));
  const flameGroups = Array.from(document.querySelectorAll('.flameGroup'));
  const waxGroups = Array.from(document.querySelectorAll('.waxGroup'));
  const smokes = Array.from(document.querySelectorAll('.smoke'));
  const intentionInput = document.getElementById('intentionInput');
  const tarotCards = Array.from(document.querySelectorAll('.tarot-card'));
  const tarotHint = document.getElementById('tarotHint');
  const reshuffleBtn = document.getElementById('reshuffleBtn');
  const altarSpots = Array.from(document.querySelectorAll('.altar-spot'));
  const cardFocus = document.getElementById('cardFocus');
  const cardFocusBackdrop = document.getElementById('cardFocusBackdrop');
  const focusNumeral = document.getElementById('focusNumeral');
  const focusSymbol = document.getElementById('focusSymbol');
  const focusName = document.getElementById('focusName');
  const focusMeaning = document.getElementById('focusMeaning');
  const focusPutBack = document.getElementById('focusPutBack');
  const focusFlipDown = document.getElementById('focusFlipDown');
  const openBookBtn = document.getElementById('openBookBtn');
  const openCardsBtn = document.getElementById('openCardsBtn');
  const bookPanel = document.getElementById('bookPanel');
  const bookBackdrop = document.getElementById('bookBackdrop');
  const bookClose = document.getElementById('bookClose');
  const newQuoteBtn = document.getElementById('newQuoteBtn');
  const bookQuoteText = document.getElementById('bookQuoteText');
  const bookQuoteSource = document.getElementById('bookQuoteSource');
  const cardsPanel = document.getElementById('cardsPanel');
  const cardsBackdrop = document.getElementById('cardsBackdrop');
  const cardsClose = document.getElementById('cardsClose');

  const BOOK_LINES = [
    { text: 'The soul becomes dyed with the color of its thoughts.', source: 'Marcus Aurelius, Meditations' },
    { text: 'There is a crack in everything, that’s how the light gets in.', source: 'Leonard Cohen' },
    { text: 'Be patient toward all that is unsolved in your heart.', source: 'Rainer Maria Rilke' },
    { text: 'The quieter you become, the more you are able to hear.', source: 'Ram Dass' },
    { text: 'What you seek is seeking you.', source: 'Rumi' },
    { text: 'Even the darkest night will end and the sun will rise.', source: 'Victor Hugo' },
    { text: 'I am rooted, but I flow.', source: 'Virginia Woolf' },
    { text: 'And now that you don’t have to be perfect, you can be good.', source: 'John Steinbeck' }
  ];
  const focusToggle = document.getElementById('focusToggle');
  const configBtn = document.getElementById('configBtn');
  const configPanel = document.getElementById('configPanel');
  const configBackdrop = document.getElementById('configBackdrop');
  const configClose = document.getElementById('configClose');
  const themeOptions = Array.from(document.querySelectorAll('[data-theme]'));
  const candleColorOptions = Array.from(document.querySelectorAll('[data-candle-color]'));
  const deckThemeOptions = Array.from(document.querySelectorAll('[data-deck-theme]'));
  const cardsOptions = Array.from(document.querySelectorAll('[data-show-cards]'));

  // --- State ---
  let state = {
    status: 'idle', // idle | running | paused | done
    durationMs: DEFAULT_MINUTES * 60 * 1000,
    remainingMs: DEFAULT_MINUTES * 60 * 1000,
    endTime: null, // epoch ms when running
    selectedMinutes: DEFAULT_MINUTES,
    intention: '',
    tarot: [
      { revealed: false, cardIndex: null },
      { revealed: false, cardIndex: null },
      { revealed: false, cardIndex: null }
    ],
    spots: [0, 1], // indexes into ALTAR_ITEMS
    theme: 'obscure',
    candleColor: 'ivory',
    deckTheme: 'classic',
    showCards: true
  };

  let tickTimer = null;
  let wakeLock = null;
  let audioCtx = null;
  let focusedCardIndex = null;

  // --- Utilities ---
  function clamp(n, min, max) {
    return Math.min(max, Math.max(min, n));
  }

  function formatTime(ms) {
    const total = Math.max(0, Math.ceil(ms / 1000));
    const m = Math.floor(total / 60);
    const s = total % 60;
    return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  }

  function setStatusText(text) {
    statusText.textContent = text;
  }

  function saveState() {
    try {
      const data = {
        status: state.status,
        durationMs: state.durationMs,
        remainingMs: state.remainingMs,
        endTime: state.endTime,
        selectedMinutes: state.selectedMinutes,
        intention: state.intention,
        tarot: state.tarot,
        spots: state.spots,
        theme: state.theme,
        candleColor: state.candleColor,
        deckTheme: state.deckTheme,
        showCards: state.showCards
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (_) {
      // ignore storage errors (private mode etc.)
    }
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return false;
      const data = JSON.parse(raw);
      if (!data || typeof data !== 'object') return false;
      if (!DURATIONS.includes(data.selectedMinutes)) data.selectedMinutes = DEFAULT_MINUTES;
      if (typeof data.durationMs !== 'number' || data.durationMs <= 0) {
        data.durationMs = data.selectedMinutes * 60 * 1000;
      }
      if (typeof data.remainingMs !== 'number') data.remainingMs = data.durationMs;
      data.remainingMs = clamp(data.remainingMs, 0, data.durationMs);

      state.selectedMinutes = data.selectedMinutes;
      state.durationMs = data.durationMs;
      state.remainingMs = data.remainingMs;
      state.endTime = typeof data.endTime === 'number' ? data.endTime : null;
      state.status = data.status || 'idle';
      state.intention = typeof data.intention === 'string' ? data.intention.slice(0, 60) : '';

      // Restore tarot state
      if (Array.isArray(data.tarot) && data.tarot.length === 3) {
        state.tarot = data.tarot.map((t) => {
          const cardIndex = (typeof t.cardIndex === 'number' && t.cardIndex >= 0 && t.cardIndex < TAROT_DECK.length)
            ? t.cardIndex : null;
          const revealed = Boolean(t.revealed) && cardIndex !== null;
          return { revealed, cardIndex: cardIndex };
        });
      }

      // Restore altar spots
      if (Array.isArray(data.spots) && data.spots.length === 2) {
        state.spots = data.spots.map((s, i) => {
          if (typeof s === 'number' && s >= 0 && s < ALTAR_ITEMS.length) return s;
          return i === 0 ? 0 : 1;
        });
      }

      if (typeof data.theme === 'string') state.theme = data.theme;
      if (typeof data.candleColor === 'string') state.candleColor = data.candleColor;
      if (typeof data.deckTheme === 'string') state.deckTheme = data.deckTheme;
      if (typeof data.showCards === 'boolean') state.showCards = data.showCards;

      // Normalize restored timer state
      if (state.status === 'running') {
        if (state.endTime) {
          const left = state.endTime - Date.now();
          if (left <= 0) {
            state.status = 'done';
            state.remainingMs = 0;
            state.endTime = null;
          } else {
            state.remainingMs = left;
          }
        } else {
          state.status = 'paused';
        }
      } else if (state.status === 'paused') {
        state.endTime = null;
        if (state.remainingMs <= 0) state.status = 'done';
      } else if (state.status === 'done') {
        state.remainingMs = 0;
        state.endTime = null;
      } else {
        state.status = 'idle';
        state.endTime = null;
        state.remainingMs = state.durationMs;
      }
      return true;
    } catch (_) {
      return false;
    }
  }

  // --- Audio (gentle chime) ---
  function ensureAudio() {
    if (audioCtx) {
      if (audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
      }
      return audioCtx;
    }
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    try {
      audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
      }
    } catch (_) {
      audioCtx = null;
    }
    return audioCtx;
  }

  function playChime() {
    const ctx = ensureAudio();
    if (!ctx) return;
    try {
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      const now = ctx.currentTime + 0.02;
      const freqs = [523.25, 659.25, 783.99]; // C5 E5 G5
      freqs.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        const start = now + i * 0.18;
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(0.08, start + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.4);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 1.5);
      });
    } catch (_) {
      // ignore audio errors
    }
  }

  function playSoftClick() {
    const ctx = ensureAudio();
    if (!ctx) return;
    try {
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      const now = ctx.currentTime + 0.01;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(660, now);
      osc.frequency.exponentialRampToValueAtTime(330, now + 0.12);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.035, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.3);
    } catch (_) {
      // ignore
    }
  }

  function vibrateDone() {
    try {
      if (navigator.vibrate) navigator.vibrate([120, 60, 120]);
    } catch (_) {
      // iOS does not support vibration; ignore
    }
  }

  function vibrateTap() {
    try {
      if (navigator.vibrate) navigator.vibrate(12);
    } catch (_) {
      // ignore
    }
  }

  // --- Wake Lock (keep screen on while burning) ---
  async function requestWakeLock() {
    try {
      if (!('wakeLock' in navigator)) return;
      if (wakeLock) return;
      wakeLock = await navigator.wakeLock.request('screen');
      wakeLock.addEventListener('release', () => { wakeLock = null; });
    } catch (_) {
      wakeLock = null;
    }
  }

  async function releaseWakeLock() {
    try {
      if (wakeLock) {
        await wakeLock.release();
        wakeLock = null;
      }
    } catch (_) {
      wakeLock = null;
    }
  }

  async function handleVisibilityChange() {
    if (document.visibilityState === 'visible') {
      if (state.status === 'running') {
        requestWakeLock();
        syncRunningTime();
        render();
      }
    }
  }

  // --- Candle visuals ---
  function getBurnRatio() {
    const ratio = state.durationMs > 0 ? state.remainingMs / state.durationMs : 1;
    return clamp(ratio, 0, 1);
  }

  function renderCandle() {
    const ratio = getBurnRatio();
    const waxScale = MIN_WAX_RATIO + (1 - MIN_WAX_RATIO) * ratio;
    const flameOffset = (1 - waxScale) * BURN_TRAVEL;

    waxGroups.forEach((wg) => {
      wg.style.transformOrigin = '100px ' + WAX_BOTTOM_Y + 'px';
      wg.style.transform = 'scaleY(' + waxScale.toFixed(5) + ')';
    });
    flameGroups.forEach((fg) => {
      fg.style.transform = 'translateY(' + flameOffset.toFixed(2) + 'px)';
    });

    const lit = state.status === 'running';
    flames.forEach((f) => { f.classList.toggle('lit', lit); f.classList.toggle('out', !lit); });
    glows.forEach((g) => { g.classList.toggle('lit', lit); });
  }

  function showSmoke() {
    smokes.forEach((smoke) => {
      smoke.classList.remove('show');
      void smoke.getBoundingClientRect();
      smoke.classList.add('show');
    });
  }

  function hideSmoke() {
    smokes.forEach((smoke) => smoke.classList.remove('show'));
  }

  // --- Intention ---
  function renderIntention() {
    if (intentionInput.value !== state.intention) {
      intentionInput.value = state.intention;
    }
  }

  function handleIntentionInput() {
    const value = intentionInput.value.slice(0, 60);
    state.intention = value;
    saveState();
  }

  // --- Altar spots ---
  function diamondHTML(colorKey) {
    const c = CRYSTAL_COLORS[colorKey] || CRYSTAL_COLORS['deep-blue'];
    const style = '--cd-base:' + c.base + ';--cd-light:' + c.light + ';--cd-dark:' + c.dark + ';--cd-glow:' + c.glow + ';';
    const top = [1,2,3,4,5,6,7,8].map(n => '<span class="cd-face top f' + n + '"></span>').join('');
    const bottom = [1,2,3,4,5,6,7,8].map(n => '<span class="cd-face bottom f' + n + '"></span>').join('');
    const clearClass = colorKey === 'clear' ? ' is-clear' : '';
    return '<span class="crystal-float' + clearClass + '" style="' + style + '" aria-hidden="true">' +
      '<span class="crystal-diamond">' +
        '<span class="cd-rotor">' + top + bottom + '</span>' +
      '</span>' +
      '<span class="crystal-shadow"></span>' +
    '</span>';
  }

  function getAltarLabel(item) {
    if (item.type === 'crystal') {
      const c = CRYSTAL_COLORS[item.color];
      return c ? c.label : 'crystal';
    }
    return item.label || 'item';
  }

  function renderSpots() {
    altarSpots.forEach((spotEl, i) => {
      const idx = (typeof state.spots[i] === 'number') ? state.spots[i] : (i === 0 ? 0 : 1);
      const item = ALTAR_ITEMS[idx] || ALTAR_ITEMS[0];
      const itemEl = document.getElementById('spotItem' + i);
      const labelEl = document.getElementById('spotLabel' + i);
      const label = getAltarLabel(item);
      const isCrystal = item.type === 'crystal';
      spotEl.classList.toggle('has-crystal', isCrystal);
      if (itemEl) {
        if (isCrystal) {
          itemEl.innerHTML = diamondHTML(item.color);
        } else if (item.image) {
          itemEl.innerHTML = '<img class="altar-spot-img" src="' + item.image + '" alt="' + label + '">';
        } else {
          itemEl.textContent = item.item || '·';
        }
      }
      if (labelEl) labelEl.textContent = isCrystal ? '' : label;
      spotEl.setAttribute('aria-label', (i === 0 ? 'Left' : 'Right') + ' altar spot: ' + label + '. Tap to change.');
    });
  }

  function handleSpotClick(index) {
    ensureAudio();
    const current = (typeof state.spots[index] === 'number') ? state.spots[index] : 0;
    state.spots[index] = (current + 1) % ALTAR_ITEMS.length;
    saveState();
    renderSpots();
    vibrateTap();
    playSoftClick();
  }

  // --- Tarot ---
  function getRandomCardIndexExcluding(excludeSet) {
    const available = [];
    for (let i = 0; i < TAROT_DECK.length; i++) {
      if (!excludeSet.has(i)) available.push(i);
    }
    const pool = available.length > 0 ? available : TAROT_DECK.map((_, i) => i);
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function reshuffleCards() {
    ensureAudio();
    state.tarot = [
      { revealed: false, cardIndex: null },
      { revealed: false, cardIndex: null },
      { revealed: false, cardIndex: null }
    ];
    closeCardFocus();
    saveState();
    renderTarot();
    vibrateTap();
    playSoftClick();
    tarotHint.textContent = 'The deck is reshuffled. Tap a card to reveal a message.';
  }

  function renderTarot() {
    tarotCards.forEach((cardEl, i) => {
      const cardState = state.tarot[i];
      const revealed = cardState && cardState.revealed && typeof cardState.cardIndex === 'number';
      cardEl.classList.toggle('revealed', revealed);
      cardEl.classList.remove('picked');
      cardEl.setAttribute('aria-pressed', revealed ? 'true' : 'false');

      const numeralEl = document.getElementById('cardNumeral' + i);
      const symbolEl = document.getElementById('cardSymbol' + i);
      const nameEl = document.getElementById('cardName' + i);
      const meaningEl = document.getElementById('cardMeaning' + i);

      if (revealed) {
        const card = TAROT_DECK[cardState.cardIndex];
        numeralEl.textContent = card.numeral;
        symbolEl.textContent = card.symbol;
        nameEl.textContent = card.name;
        meaningEl.textContent = card.meaning;
        cardEl.setAttribute('aria-label', 'Tarot card: ' + card.name + '. Tap to view.');
      } else {
        numeralEl.textContent = '';
        symbolEl.textContent = '';
        nameEl.textContent = '';
        meaningEl.textContent = '';
        cardEl.setAttribute('aria-label', 'Tarot card ' + (i + 1) + ', face down. Tap to reveal.');
      }
      cardEl.disabled = false;
    });

    const revealedCount = state.tarot.filter((t) => t.revealed).length;
    if (revealedCount === 0) {
      tarotHint.textContent = 'Tap a card to reveal a message.';
    } else if (revealedCount < 3) {
      tarotHint.textContent = 'Tap a card to read it. You can turn it face down again anytime.';
    } else {
      tarotHint.textContent = 'Tap a card to read it. You can turn it face down again anytime.';
    }

    const scene = document.querySelector('.scene-3d');
    if (scene) scene.classList.remove('has-picked');
  }

  function openCardFocus(index) {
    const cardState = state.tarot[index];
    if (!cardState || typeof cardState.cardIndex !== 'number') return;
    const card = TAROT_DECK[cardState.cardIndex];
    if (!card) return;
    focusedCardIndex = index;
    focusNumeral.textContent = card.numeral;
    focusSymbol.textContent = card.symbol;
    focusName.textContent = card.name;
    focusMeaning.textContent = card.meaning;
    cardFocus.hidden = false;
    cardFocus.setAttribute('aria-hidden', 'false');
  }

  function closeCardFocus() {
    focusedCardIndex = null;
    cardFocus.hidden = true;
    cardFocus.setAttribute('aria-hidden', 'true');
  }

  function flipFocusedCardDown() {
    if (focusedCardIndex === null) return;
    const cardState = state.tarot[focusedCardIndex];
    if (!cardState) return;
    // Flip face down for aesthetics, but keep cardIndex so the same card returns
    cardState.revealed = false;
    ensureAudio();
    saveState();
    renderTarot();
    closeCardFocus();
    vibrateTap();
    playSoftClick();
  }

  function handleTarotClick(index) {
    const cardState = state.tarot[index];
    if (!cardState) return;

    ensureAudio();

    // If already revealed: open full-focus view
    if (cardState.revealed && typeof cardState.cardIndex === 'number') {
      openCardFocus(index);
      vibrateTap();
      playSoftClick();
      return;
    }

    // Face down: if it already has a cardIndex (flipped down before), keep same card
    let newIndex = cardState.cardIndex;
    if (typeof newIndex !== 'number') {
      const used = new Set(
        state.tarot
          .filter((t, i) => i !== index && typeof t.cardIndex === 'number')
          .map((t) => t.cardIndex)
      );
      newIndex = getRandomCardIndexExcluding(used);
      cardState.cardIndex = newIndex;
    }

    cardState.revealed = true;
    vibrateTap();
    playSoftClick();
    saveState();
    renderTarot();
    openCardFocus(index);
  }

  // --- Settings / config ---
  function applySettings() {
    document.documentElement.setAttribute('data-theme', state.theme || 'obscure');
    document.documentElement.setAttribute('data-candle-color', state.candleColor || 'ivory');
    document.documentElement.setAttribute('data-deck-theme', state.deckTheme || 'classic');
    document.documentElement.setAttribute('data-show-cards', String(state.showCards !== false));

    if (openCardsBtn) openCardsBtn.style.display = (state.showCards === false) ? 'none' : '';

    themeOptions.forEach((btn) => btn.classList.toggle('selected', btn.getAttribute('data-theme') === state.theme));
    candleColorOptions.forEach((btn) => btn.classList.toggle('selected', btn.getAttribute('data-candle-color') === state.candleColor));
    deckThemeOptions.forEach((btn) => btn.classList.toggle('selected', btn.getAttribute('data-deck-theme') === state.deckTheme));
    cardsOptions.forEach((btn) => btn.classList.toggle('selected', String(btn.getAttribute('data-show-cards')) === String(state.showCards !== false)));
  }

  function openConfig() {
    configPanel.hidden = false;
    configBtn.setAttribute('aria-expanded', 'true');
  }
  function closeConfig() {
    configPanel.hidden = true;
    configBtn.setAttribute('aria-expanded', 'false');
  }
  function toggleConfig() {
    if (configPanel.hidden) openConfig(); else closeConfig();
  }

  // --- UI render ---
  function renderDuration() {
    const locked = state.status === 'running' || state.status === 'paused';
    chips.forEach((chip) => {
      const mins = Number(chip.getAttribute('data-minutes'));
      const selected = mins === state.selectedMinutes;
      chip.classList.toggle('selected', selected);
      chip.disabled = locked;
      chip.setAttribute('aria-pressed', selected ? 'true' : 'false');
    });
  }

  function render() {
    timeDisplay.textContent = formatTime(state.remainingMs);
    renderDuration();

    // buttons + status
    if (state.status === 'idle') {
      mainBtn.textContent = 'Light the candle';
      resetBtn.hidden = true;
      setStatusText('Set an intention, then light the candle.');
    } else if (state.status === 'running') {
      mainBtn.textContent = 'Pause';
      resetBtn.hidden = false;
      resetBtn.textContent = 'Blow out';
      setStatusText('Let it burn. Hold your intention.');
    } else if (state.status === 'paused') {
      mainBtn.textContent = 'Resume';
      resetBtn.hidden = false;
      resetBtn.textContent = 'Reset';
      setStatusText('Paused. The flame is waiting.');
    } else if (state.status === 'done') {
      mainBtn.textContent = 'Light again';
      resetBtn.hidden = false;
      resetBtn.textContent = 'Reset';
      setStatusText('The candle has burned down. Your session is complete.');
    }

    renderCandle();
  }

  // --- Timer control ---
  function stopTick() {
    if (tickTimer) {
      clearInterval(tickTimer);
      tickTimer = null;
    }
  }

  function startTick() {
    stopTick();
    tickTimer = setInterval(tick, 250);
  }

  function syncRunningTime() {
    if (state.status !== 'running' || !state.endTime) return;
    const left = state.endTime - Date.now();
    if (left <= 0) {
      finish();
    } else {
      state.remainingMs = left;
    }
  }

  function tick() {
    if (state.status !== 'running') return;
    const left = state.endTime - Date.now();
    if (left <= 0) {
      state.remainingMs = 0;
      render();
      finish();
      return;
    }
    state.remainingMs = left;
    timeDisplay.textContent = formatTime(state.remainingMs);
    renderCandle();
  }

  function setDuration(minutes) {
    if (state.status === 'running' || state.status === 'paused') return;
    state.selectedMinutes = minutes;
    state.durationMs = minutes * 60 * 1000;
    state.remainingMs = state.durationMs;
    state.status = 'idle';
    state.endTime = null;
    hideSmoke();
    saveState();
    render();
  }

  function light() {
    ensureAudio(); // unlock on user gesture (important for iOS)
    hideSmoke();

    const minutes = state.selectedMinutes;
    state.durationMs = minutes * 60 * 1000;
    state.remainingMs = state.durationMs;
    state.endTime = Date.now() + state.remainingMs;
    state.status = 'running';
    saveState();
    render();
    startTick();
    requestWakeLock();
  }

  function pause() {
    if (state.status !== 'running') return;
    syncRunningTime();
    if (state.status !== 'running') return; // may have finished
    state.status = 'paused';
    state.endTime = null;
    stopTick();
    releaseWakeLock();
    saveState();
    render();
  }

  function resume() {
    if (state.status !== 'paused') return;
    ensureAudio();
    hideSmoke();
    state.endTime = Date.now() + state.remainingMs;
    state.status = 'running';
    saveState();
    render();
    startTick();
    requestWakeLock();
  }

  function reset() {
    stopTick();
    releaseWakeLock();
    state.status = 'idle';
    state.durationMs = state.selectedMinutes * 60 * 1000;
    state.remainingMs = state.durationMs;
    state.endTime = null;
    hideSmoke();
    saveState();
    render();
  }

  function finish() {
    if (state.status === 'done') return;
    stopTick();
    releaseWakeLock();
    state.status = 'done';
    state.remainingMs = 0;
    state.endTime = null;
    saveState();
    render();
    showSmoke();
    playChime();
    vibrateDone();
  }

  function handleMainAction() {
    if (state.status === 'idle' || state.status === 'done') {
      light();
    } else if (state.status === 'running') {
      pause();
    } else if (state.status === 'paused') {
      resume();
    }
  }

  function handleReset() {
    if (state.status === 'running') {
      reset();
      setStatusText('Blown out. The intention remains.');
    } else {
      reset();
    }
  }

  // --- Wire up ---
  function openPanel(panel) {
    if (!panel) return;
    panel.hidden = false;
  }
  function closePanel(panel) {
    if (!panel) return;
    panel.hidden = true;
  }

  function showRandomQuote() {
    const item = BOOK_LINES[Math.floor(Math.random() * BOOK_LINES.length)];
    bookQuoteText.textContent = '"' + item.text + '"';
    bookQuoteSource.textContent = '— ' + item.source;
  }

  function setFocusMode(on) {
    document.documentElement.setAttribute('data-focus-mode', on ? 'true' : 'false');
    if (focusToggle) {
      focusToggle.setAttribute('aria-pressed', on ? 'true' : 'false');
      focusToggle.setAttribute('aria-label', on ? 'Show overlay' : 'Hide overlay');
      focusToggle.title = on ? 'Show overlay' : 'Hide overlay';
    }
    if (on) {
      closeConfig();
      closePanel(bookPanel);
      closePanel(cardsPanel);
      closeCardFocus();
    }
  }

  function bindEvents() {
    mainBtn.addEventListener('click', handleMainAction);
    resetBtn.addEventListener('click', handleReset);

    chips.forEach((chip) => {
      chip.addEventListener('click', () => {
        const mins = Number(chip.getAttribute('data-minutes'));
        if (DURATIONS.includes(mins)) {
          setDuration(mins);
        }
      });
    });

    if (focusToggle) {
      focusToggle.addEventListener('click', () => {
        const on = document.documentElement.getAttribute('data-focus-mode') === 'true';
        setFocusMode(!on);
      });
    }

    configBtn.addEventListener('click', toggleConfig);
    configClose.addEventListener('click', closeConfig);
    configBackdrop.addEventListener('click', closeConfig);

    openBookBtn.addEventListener('click', () => { showRandomQuote(); openPanel(bookPanel); });
    bookClose.addEventListener('click', () => closePanel(bookPanel));
    bookBackdrop.addEventListener('click', () => closePanel(bookPanel));
    newQuoteBtn.addEventListener('click', showRandomQuote);

    openCardsBtn.addEventListener('click', () => openPanel(cardsPanel));
    cardsClose.addEventListener('click', () => closePanel(cardsPanel));
    cardsBackdrop.addEventListener('click', () => closePanel(cardsPanel));

    themeOptions.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.theme = btn.getAttribute('data-theme') || 'obscure';
        saveState();
        applySettings();
      });
    });

    candleColorOptions.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.candleColor = btn.getAttribute('data-candle-color') || 'ivory';
        saveState();
        applySettings();
      });
    });

    deckThemeOptions.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.deckTheme = btn.getAttribute('data-deck-theme') || 'classic';
        saveState();
        applySettings();
      });
    });

    cardsOptions.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.showCards = btn.getAttribute('data-show-cards') === 'true';
        saveState();
        applySettings();
      });
    });

    intentionInput.addEventListener('input', handleIntentionInput);
    intentionInput.addEventListener('change', handleIntentionInput);

    tarotCards.forEach((cardEl, index) => {
      cardEl.addEventListener('click', () => handleTarotClick(index));
    });

    reshuffleBtn.addEventListener('click', reshuffleCards);

    cardFocusBackdrop.addEventListener('click', closeCardFocus);
    focusPutBack.addEventListener('click', closeCardFocus);
    focusFlipDown.addEventListener('click', flipFocusedCardDown);

    altarSpots.forEach((spotEl, index) => {
      spotEl.addEventListener('click', () => handleSpotClick(index));
    });

    document.addEventListener('visibilitychange', handleVisibilityChange);

    window.addEventListener('focus', () => {
      if (state.status === 'running') requestWakeLock();
    });

    window.addEventListener('pagehide', () => {
      if (state.status === 'running') syncRunningTime();
      saveState();
    });
  }

  // --- Service worker ---
  function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {
        // offline registration may fail in some contexts; ignore
      });
    });
  }

  // --- Init ---
  function init() {
    const wasRestored = loadState();
    bindEvents();
    registerServiceWorker();
    renderIntention();
    renderSpots();
    renderTarot();
    applySettings();

    if (wasRestored && state.status === 'running') {
      const left = state.endTime - Date.now();
      if (left <= 0) {
        // Finished while away: mark done silently (no chime on restore)
        state.status = 'done';
        state.remainingMs = 0;
        state.endTime = null;
        saveState();
      } else {
        state.remainingMs = left;
        startTick();
        requestWakeLock();
      }
    }

    render();

    // Show smoke for completed state (including finished-while-away), without sound.
    if (state.status === 'done') {
      showSmoke();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
