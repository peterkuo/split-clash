'use strict';

const el = id => document.getElementById(id);
const storageKey = 'split-clash.language';
const muteKey = 'split-clash.muted';
const stakeKey = 'split-clash.stake';
const language = el('language');
const dialog = document.querySelector('dialog');
const Game = window.SplitClashGame;
const AudioFX = window.SplitClashAudio;
const Poster = window.SplitClashPoster;

// Kept as `count` so site.js canApplyUpdate() blocks reload while a match is active.
let count = 0;

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(storageKey)); } catch {}

let isMuted = false;
try { isMuted = localStorage.getItem(muteKey) === '1'; } catch {}
AudioFX.setMuted(isMuted);

let savedStake = 'drinks';
try {
  const s = localStorage.getItem(stakeKey);
  if (Game.STAKES.includes(s)) savedStake = s;
} catch {}

el('version').textContent = RELEASE + ' · Beta';
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

const UI = {
  'zh-TW': {
    top: '上方',
    bottom: '下方',
    topPlayer: '上方玩家',
    bottomPlayer: '下方玩家',
    namePlaceholderTop: '上方暱稱（選填）',
    namePlaceholderBottom: '下方暱稱（選填）',
    idleTitle: '平放手機，面對面搶按',
    idleSub: '五戰三勝 · 輸的請飲料／宵夜',
    startMix: '開始 BO5 對戰',
    startSingle: modeName => '開始：' + modeName,
    tap: '搶按',
    tapBlind: '停在 3.00 秒',
    locked: '已鎖定',
    waitRed: '等綠燈…',
    goNow: '綠燈快按！',
    followRule: '白底：照方向',
    reverseRule: '紅底：反方向',
    countCue: '哪邊比較多？',
    blindTarget: '心中默數 3.00 秒',
    blindHidden: '默數中…',
    mathCue: '對還是錯？',
    winRound: '+1 分',
    loseRound: '失誤！對手 +1',
    blindLose: '差距較大 · 對手 +1',
    earlyFoul: '搶跑犯規',
    decoyFoul: '中計啦！',
    wrongFoul: '按錯邊了',
    drawRound: '平手重來',
    timeout: '超時未按',
    closer: '誤差更小',
    youShort: '你',
    oppShort: '對手',
    abortConfirmToast: '再按一次 × 退出本場對戰',
    winnerNamed: name => name + ' 獲勝',
    loserPays: (loser, stakeLabel) => stakeLabel + '由「' + loser + '」請客',
    stakes: { drinks: '請飲料', snack: '請宵夜', breakfast: '請早餐', dishes: '去洗碗' },
    stakeShort: { drinks: '飲料', snack: '宵夜', breakfast: '早餐', dishes: '洗碗' },
    modes: {
      mix: 'BO5 隨機',
      fakeout: '假警報搶按',
      count: '哪邊色塊多',
      arrow: '反向指令',
      blind: '盲抓 3.00 秒',
      math: '閃電心算'
    },
    modeShort: {
      fakeout: '假警報',
      count: '色塊',
      arrow: '反向',
      blind: '3.00s',
      math: '心算'
    },
    modeHints: {
      fakeout: '綠燈搶按，黃燈／炸彈忍住',
      count: '搶先選出較多的藍圓或橘方',
      arrow: '白底照箭頭，紅底要反向',
      blind: '1.2 秒後隱形，接近 3.00 秒勝',
      math: '瞬間判斷算式真假 ✓ / ✗'
    },
    savePng: '下載 PNG',
    share: '分享戰報',
    rematch: '再來一局復仇',
    savedToast: '已下載戰報海報 PNG',
    sharedToast: '已開啟分享面板',
    fallbackShareToast: '此瀏覽器不支援直接分享，已改為下載 PNG',
    soundOn: '開啟音效',
    soundOff: '靜音',
    helpSummary: '把手機平放桌面，螢幕上下對半旋轉 180°，兩人五戰三勝零等待開打。桌機支援鍵盤：上方 A（左）/ S（右），下方 K（左）/ L（右）（單鍵局支援 Space）。',
    helpRules: [
      '假警報忍住別按：紅燈等待、黃燈或炸彈誘餌都是陷阱，只有綠燈才能按。',
      '哪邊色塊多：藍圓與橘方瞬間閃出，先按對數量較多的一邊得分。',
      '反向指令：白底照箭頭方向按，紅底虛線則要按相反方向。',
      '盲抓 3.00 秒：碼錶跑到 1.2 秒後隱形，兩邊各默數 3.00 秒鎖定，誤差小者勝。',
      '閃電心算真假：搶先判斷算式是 ✓ 正確還是 ✗ 錯誤，按錯直接送對手分。'
    ]
  },
  en: {
    top: 'TOP',
    bottom: 'BOTTOM',
    topPlayer: 'TOP',
    bottomPlayer: 'BOTTOM',
    namePlaceholderTop: 'TOP name (optional)',
    namePlaceholderBottom: 'BOTTOM name (optional)',
    idleTitle: 'Place phone flat & duel',
    idleSub: 'First to 3 · Loser buys drinks or snacks',
    startMix: 'START BO5',
    startSingle: modeName => 'START: ' + modeName,
    tap: 'TAP',
    tapBlind: 'STOP AT 3.00s',
    locked: 'LOCKED',
    waitRed: 'Wait for green…',
    goNow: 'GO! TAP NOW',
    followRule: 'White: Follow',
    reverseRule: 'Red: Reverse',
    countCue: 'Which has more?',
    blindTarget: 'Count to 3.00s',
    blindHidden: 'Counting…',
    mathCue: 'True or false?',
    winRound: '+1 PT',
    loseRound: 'Foul · Opp +1',
    blindLose: 'Further · Opp +1',
    earlyFoul: 'Too early',
    decoyFoul: 'Baited!',
    wrongFoul: 'Wrong pick',
    drawRound: 'Draw',
    timeout: 'Time out',
    closer: 'Closer guess',
    youShort: 'You',
    oppShort: 'Opp',
    abortConfirmToast: 'Tap × again to exit match',
    winnerNamed: name => name + ' WINS',
    loserPays: (loser, stakeLabel) => stakeLabel + ' on ' + loser,
    stakes: { drinks: 'Drinks', snack: 'Snack', breakfast: 'Breakfast', dishes: 'Dishes' },
    stakeShort: { drinks: 'Drinks', snack: 'Snack', breakfast: 'Breakfast', dishes: 'Dishes' },
    modes: {
      mix: 'BO5 Mix',
      fakeout: 'Fakeout React',
      count: 'Color Count',
      arrow: 'Reverse Arrow',
      blind: 'Blind 3.00s',
      math: 'Flash Math'
    },
    modeShort: {
      fakeout: 'Bait',
      count: 'Count',
      arrow: 'Arrow',
      blind: '3.00s',
      math: 'Math'
    },
    modeHints: {
      fakeout: 'Tap on green only; ignore bait',
      count: 'Pick the majority shape first',
      arrow: 'White follows, red reverses',
      blind: 'Hidden at 1.2s; closest to 3.00s',
      math: 'Tap ✓ or ✗ first'
    },
    savePng: 'Save PNG',
    share: 'Share',
    rematch: 'Revenge Rematch',
    savedToast: 'Poster PNG saved',
    sharedToast: 'Share sheet opened',
    fallbackShareToast: 'Direct share unavailable — downloaded PNG instead',
    soundOn: 'Sound on',
    soundOff: 'Muted',
    helpSummary: 'Lay one phone flat between two players (top half rotated 180°). First to 3 points wins. Desktop keys: Top A (left) / S (right), Bottom K (left) / L (right), or Space on single-button rounds.',
    helpRules: [
      'Fakeout React: Hold through red and amber/bomb baits. Only tap on bright green.',
      'Color Count: Blue circles vs orange squares flash in the middle. Tap the majority first.',
      'Reverse Arrow: White card means follow the arrow; red dashed card means reverse it.',
      'Blind 3.00s: Timer hides at 1.20s. Both players tap at 3.00s; smaller error wins.',
      'Flash Math: Judge the equation ✓ or ✗ first. A wrong tap gives the point away.'
    ]
  }
};

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function ui() {
  return currentLang() === 'zh-TW' ? UI['zh-TW'] : UI.en;
}

const ICONS = {
  fakeout: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="2" width="10" height="20" rx="5"/><circle cx="12" cy="7" r="1.4" fill="currentColor"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/><circle cx="12" cy="17" r="1.4" fill="currentColor"/></svg>',
  count: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="8.5" cy="10.5" r="4"/><rect x="13" y="10" width="7" height="7" rx="1.5"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 9h10l-3-3"/><path d="M17 15H7l3 3"/></svg>',
  blind: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6"/><circle cx="12" cy="13" r="7"/><path d="M12 10v3"/></svg>',
  math: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 9h6M8 6v6M14 15h6M14 11h6"/></svg>',
  stop: '<svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M7 12h10"/></svg>',
  warn: '<svg viewBox="0 0 24 24" width="42" height="42" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4 3 20h18L12 4Z"/><path d="M12 10v4"/><circle cx="12" cy="17" r=".8" fill="currentColor"/></svg>',
  bomb: '<svg viewBox="0 0 24 24" width="42" height="42" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="14" r="6"/><path d="m15.5 9.5 2-2"/><path d="m19 5 1-1"/><path d="m19 9 1.5.5"/><path d="m16 4-.5-1.5"/></svg>',
  go: '<svg viewBox="0 0 24 24" width="44" height="44" fill="currentColor"><path d="M13 2 4 14h6l-1 8 9-12h-6l1-8Z"/></svg>',
  arrowLeft: '<svg viewBox="0 0 24 24" width="44" height="44" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5"/><path d="m11 6-6 6 6 6"/></svg>',
  arrowRight: '<svg viewBox="0 0 24 24" width="44" height="44" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>',
  blueCircle: '<svg viewBox="0 0 24 24" width="38" height="38" fill="currentColor"><circle cx="12" cy="12" r="9"/></svg>',
  orangeSquare: '<svg viewBox="0 0 24 24" width="36" height="36" fill="currentColor"><rect x="4" y="4" width="16" height="16" rx="3"/></svg>',
  check: '<svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 5 5 9-10"/></svg>',
  cross: '<svg viewBox="0 0 24 24" width="38" height="38" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"><path d="m6 6 12 12M18 6 6 18"/></svg>'
};

const SHARE_URL = 'https://peterkuo.github.io/split-clash/';

let selectedMode = 'mix';
let match = Game.createMatch({ modeFilter: selectedMode, stake: savedStake });
let customNames = { p1: '', p2: '' };
let rafId = 0;
let roundTimer = 0;
let toastTimer = 0;
let abortTimer = 0;
let abortArmed = false;
let lastBlindTickText = '';
let lastRenderedRoundKey = '';

function resetAbortConfirm() {
  abortArmed = false;
  clearTimeout(abortTimer);
  abortTimer = 0;
  const btn = el('btn-abort');
  if (btn) btn.classList.remove('is-confirm');
}

function showToast(text) {
  const node = el('toast');
  node.textContent = text;
  node.hidden = false;
  if (typeof node.showPopover === 'function') {
    try { node.showPopover(); } catch {}
  }
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    if (typeof node.hidePopover === 'function') {
      try { node.hidePopover(); } catch {}
    }
    node.hidden = true;
  }, 2100);
}

function updateStartLabel() {
  const u = ui();
  el('start-label').textContent = selectedMode === 'mix'
    ? u.startMix
    : u.startSingle(u.modes[selectedMode]);
}

function updateMuteUI() {
  const t = ui();
  el('mute').setAttribute('aria-pressed', String(isMuted));
  el('mute').setAttribute('aria-label', isMuted ? t.soundOff : t.soundOn);
  el('mute-icon-on').toggleAttribute('hidden', isMuted);
  el('mute-icon-off').toggleAttribute('hidden', !isMuted);
}

const MODE_BUTTONS = {
  mix: 'mode-mix',
  fakeout: 'mode-fakeout',
  count: 'mode-count',
  arrow: 'mode-arrow',
  blind: 'mode-blind',
  math: 'mode-math'
};
const STAKE_BUTTONS = {
  drinks: 'stake-drinks',
  snack: 'stake-snack',
  breakfast: 'stake-breakfast',
  dishes: 'stake-dishes'
};

function translate() {
  const code = currentLang();
  const t = messages[code];
  const u = ui();
  document.documentElement.lang = code;
  document.documentElement.dir = code === 'ar' ? 'rtl' : 'ltr';
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) el(id).setAttribute('aria-label', t[id]);
  for (const node of document.querySelectorAll('[data-text]')) node.textContent = t[node.dataset.text];

  el('label-p2').textContent = u.top;
  el('label-p1').textContent = u.bottom;
  updateStartLabel();
  el('name-p2').placeholder = u.namePlaceholderTop;
  el('name-p1').placeholder = u.namePlaceholderBottom;
  el('download-poster-label').textContent = u.savePng;
  el('share-poster-label').textContent = u.share;
  el('rematch-label').textContent = u.rematch;
  el('help-summary').textContent = u.helpSummary;
  el('help-rules').replaceChildren(...u.helpRules.map(rule => {
    const li = document.createElement('li');
    li.textContent = rule;
    return li;
  }));

  for (const [stake, btnId] of Object.entries(STAKE_BUTTONS)) {
    el(btnId).textContent = u.stakes[stake];
  }
  el('mode-mix').textContent = 'BO5';
  el('mode-mix').title = u.modes.mix;
  el('mode-mix').setAttribute('aria-label', u.modes.mix);
  for (const m of Game.MODES) {
    const btn = el(MODE_BUTTONS[m]);
    btn.setAttribute('aria-label', u.modes[m]);
    btn.title = u.modes[m];
    const lbl = el('mode-label-' + m);
    if (lbl) lbl.textContent = u.modeShort[m];
  }

  updateMuteUI();
  renderAll();
  if (!el('result-panel').hidden) renderResultPoster();
}

function setScorePips(player, score) {
  const pips = el('pips-' + player).children;
  for (let i = 0; i < pips.length; i++) {
    pips[i].classList.toggle('is-lit', i < score);
  }
}

function clearPlayerFlash(player) {
  const pad = el('pad-' + player);
  pad.classList.remove('flash-win', 'flash-foul');
}

function setChoicesForMode(player, mode) {
  const leftBtn = el(player + '-left');
  const rightBtn = el(player + '-right');
  leftBtn.className = 'choice-btn';
  rightBtn.className = 'choice-btn';

  if (mode === 'count') {
    leftBtn.classList.add('choice-blue');
    leftBtn.innerHTML = ICONS.blueCircle;
    leftBtn.dataset.choice = 'blue';
    rightBtn.classList.add('choice-orange');
    rightBtn.innerHTML = ICONS.orangeSquare;
    rightBtn.dataset.choice = 'orange';
  } else if (mode === 'arrow') {
    leftBtn.classList.add('choice-arrow');
    leftBtn.innerHTML = ICONS.arrowLeft;
    leftBtn.dataset.choice = 'left';
    rightBtn.classList.add('choice-arrow');
    rightBtn.innerHTML = ICONS.arrowRight;
    rightBtn.dataset.choice = 'right';
  } else if (mode === 'math') {
    leftBtn.classList.add('choice-false');
    leftBtn.innerHTML = ICONS.cross;
    leftBtn.dataset.choice = 'false';
    rightBtn.classList.add('choice-true');
    rightBtn.innerHTML = ICONS.check;
    rightBtn.dataset.choice = 'true';
  }
}

function renderDotsSVG(dots) {
  const svg = el('stage-dots');
  const ns = 'http://www.w3.org/2000/svg';
  const nodes = dots.map(d => {
    const cx = d.x * 160;
    const cy = d.y * 90;
    if (d.shape === 'circle') {
      const c = document.createElementNS(ns, 'circle');
      c.setAttribute('cx', cx.toFixed(1));
      c.setAttribute('cy', cy.toFixed(1));
      c.setAttribute('r', '6.2');
      c.setAttribute('fill', '#2563eb');
      return c;
    }
    const r = document.createElementNS(ns, 'rect');
    r.setAttribute('x', (cx - 5.5).toFixed(1));
    r.setAttribute('y', (cy - 5.5).toFixed(1));
    r.setAttribute('width', '11');
    r.setAttribute('height', '11');
    r.setAttribute('rx', '2');
    r.setAttribute('fill', '#d96b14');
    return r;
  });
  svg.replaceChildren(...nodes);
}

function renderPlayerCue(player, u) {
  const idleBox = el('idle-' + player);
  const introBox = el('intro-' + player);
  const gameBox = el('game-cue-' + player);
  const fbBox = el('feedback-' + player);
  const tapBtn = el(player + '-tap');
  const tapLabel = el(player + '-tap-label');
  const choices = el(player + '-choices');

  idleBox.hidden = true;
  introBox.hidden = true;
  gameBox.hidden = true;
  fbBox.hidden = true;
  tapBtn.hidden = true;
  tapBtn.classList.remove('is-locked');
  choices.hidden = true;

  if (match.phase === 'idle') {
    idleBox.hidden = false;
    idleBox.innerHTML = '<strong>' + u.idleTitle + '</strong><span>' + u.idleSub + '</span>';
    return;
  }

  const r = match.round;
  if (!r) return;

  if (match.phase === 'intro') {
    introBox.hidden = false;
    introBox.innerHTML =
      '<div class="intro-icon">' + ICONS[r.mode] + '</div>' +
      '<div class="intro-title">' + u.modes[r.mode] + '</div>' +
      '<div class="intro-sub">' + u.modeHints[r.mode] + '</div>';
    if (r.mode === 'fakeout' || r.mode === 'blind') {
      tapBtn.hidden = false;
      tapLabel.textContent = r.mode === 'blind' ? u.tapBlind : u.tap;
    } else {
      choices.hidden = false;
      setChoicesForMode(player, r.mode);
    }
    return;
  }

  if (match.phase === 'playing') {
    gameBox.hidden = false;
    if (r.mode === 'fakeout') {
      tapBtn.hidden = false;
      tapLabel.textContent = u.tap;
      const cueText = r.cue === 'go' ? u.goNow : u.waitRed;
      gameBox.innerHTML = '<div class="cue-mini-label">' + cueText + '</div>';
    } else if (r.mode === 'count') {
      choices.hidden = false;
      setChoicesForMode(player, 'count');
      gameBox.innerHTML = '<div class="cue-mini-label">' + u.countCue + '</div>';
    } else if (r.mode === 'arrow') {
      choices.hidden = false;
      setChoicesForMode(player, 'arrow');
      const cardCls = r.reverse ? 'arrow-card is-reverse' : 'arrow-card';
      const badge = r.reverse ? '⇄' : '=';
      const ruleText = r.reverse ? u.reverseRule : u.followRule;
      gameBox.innerHTML =
        '<div class="' + cardCls + '"><span class="arrow-badge">' + badge + '</span>' +
        (r.dir === 'left' ? ICONS.arrowLeft : ICONS.arrowRight) + '</div>' +
        '<div class="cue-mini-label">' + ruleText + '</div>';
    } else if (r.mode === 'blind') {
      tapBtn.hidden = false;
      const locked = r.locks[player] !== null;
      tapBtn.classList.toggle('is-locked', locked);
      tapLabel.textContent = locked ? u.locked : u.tapBlind;
      const clockText = r.hidden ? '?.??' : lastBlindTickText || '0.00';
      const clockCls = r.hidden ? 'blind-clock is-hidden' : 'blind-clock';
      const subText = locked ? u.locked : (r.hidden ? u.blindHidden : u.blindTarget);
      gameBox.innerHTML =
        '<div class="' + clockCls + '" id="blind-clock-' + player + '">' + clockText + '</div>' +
        '<div class="blind-sub">' + subText + '</div>';
    } else if (r.mode === 'math') {
      choices.hidden = false;
      setChoicesForMode(player, 'math');
      gameBox.innerHTML =
        '<div class="math-card" dir="ltr">' + r.a + ' ' + r.op + ' ' + r.b + ' = ' + r.shown + '</div>' +
        '<div class="cue-mini-label">' + u.mathCue + '</div>';
    }
    return;
  }

  if (match.phase === 'roundEnd' || match.phase === 'matchEnd') {
    fbBox.hidden = false;
    fbBox.classList.remove('is-win', 'is-foul');
    let mainText = u.drawRound;
    let detail = '';

    if (r.winner === player) {
      fbBox.classList.add('is-win');
      mainText = r.mode === 'blind' && r.reason === 'closer'
        ? (u.winRound + ' · ' + u.closer)
        : u.winRound;
    } else if (r.winner) {
      fbBox.classList.add('is-foul');
      if (r.mode === 'blind') {
        const myT = r.times ? r.times[player] : null;
        mainText = myT === null ? u.timeout : u.blindLose;
      } else {
        mainText = r.actor === player
          ? (r.reason === 'early' ? u.earlyFoul : r.reason === 'decoy' ? u.decoyFoul : u.wrongFoul)
          : u.loseRound;
      }
    }

    if (r.mode === 'blind' && r.times) {
      const opp = Game.other(player);
      const fmtSide = (label, tVal, eVal) => tVal === null
        ? (label + ' --')
        : (label + ' ' + (tVal / 1000).toFixed(2) + 's (±' + (eVal / 1000).toFixed(2) + ')');
      detail = fmtSide(u.youShort, r.times[player], r.errors[player]) + ' · ' +
        fmtSide(u.oppShort, r.times[opp], r.errors[opp]);
    } else if (r.mode === 'fakeout' && r.winner === player && r.reactionMs !== null) {
      detail = r.reactionMs + ' ms';
    } else if (r.mode === 'count') {
      detail = '● ' + r.blueCount + ' : ' + r.orangeCount + ' ■';
    } else if (r.mode === 'math') {
      detail = r.a + ' ' + r.op + ' ' + r.b + ' = ' + r.truth;
    } else if (r.mode === 'arrow') {
      detail = (r.reverse ? '⇄ ' : '= ') + (r.answer === 'left' ? '←' : '→');
    }

    fbBox.innerHTML =
      '<div class="feedback-main">' + mainText + '</div>' +
      (detail ? '<div class="feedback-detail" dir="ltr">' + detail + '</div>' : '');

    // Keep pads visible (disabled appearance) so layout doesn't jump between rounds.
    if (r.mode === 'fakeout' || r.mode === 'blind') {
      tapBtn.hidden = false;
      tapLabel.textContent = r.winner === player ? '✓' : '·';
    } else {
      choices.hidden = false;
    }
  }
}

function renderSharedStage(u) {
  const idleControls = el('idle-controls');
  const stage = el('shared-stage');
  const lamp = el('stage-lamp');
  const dots = el('stage-dots');

  if (match.phase === 'idle') {
    idleControls.hidden = false;
    stage.hidden = true;
    lamp.hidden = true;
    dots.setAttribute('hidden', '');
    return;
  }

  idleControls.hidden = true;
  stage.hidden = false;
  const r = match.round;
  el('round-label').textContent = 'R' + match.roundNumber;
  el('stage-mode-label').textContent = r ? u.modes[r.mode] : 'BO5';

  if (r && r.mode === 'fakeout' && (match.phase === 'playing' || match.phase === 'roundEnd' || match.phase === 'matchEnd')) {
    lamp.hidden = false;
    dots.setAttribute('hidden', '');
    lamp.dataset.cue = r.cue;
    lamp.innerHTML = r.cue === 'go' ? ICONS.go : r.cue === 'yellow' ? ICONS.warn : r.cue === 'bomb' ? ICONS.bomb : ICONS.stop;
  } else if (r && r.mode === 'count' && (match.phase === 'playing' || match.phase === 'roundEnd' || match.phase === 'matchEnd')) {
    lamp.hidden = true;
    dots.removeAttribute('hidden');
    const renderKey = match.roundNumber + ':count';
    if (lastRenderedRoundKey !== renderKey) {
      renderDotsSVG(r.dots);
      lastRenderedRoundKey = renderKey;
    }
  } else {
    lamp.hidden = true;
    dots.setAttribute('hidden', '');
  }
}

function renderAll() {
  const u = ui();
  const arena = el('arena');
  arena.dataset.phase = match.phase;
  arena.dataset.mode = match.round ? match.round.mode : selectedMode;

  count = match.phase === 'idle' || match.phase === 'matchEnd' ? 0 : 1;
  setScorePips('p1', match.scores.p1);
  setScorePips('p2', match.scores.p2);

  renderSharedStage(u);
  renderPlayerCue('p1', u);
  renderPlayerCue('p2', u);
}

function stopLoops() {
  if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
  if (roundTimer) { clearTimeout(roundTimer); roundTimer = 0; }
}

function startTickLoop() {
  stopLoops();
  const step = () => {
    const now = performance.now();
    const res = Game.tick(match, now);
    match = res.state;

    if (res.event) {
      if (res.event.type === 'roundStart') {
        lastBlindTickText = '0.00';
        renderAll();
      } else if (res.event.type === 'cue') {
        if (res.event.cue === 'go') AudioFX.go();
        else if (res.event.cue === 'yellow' || res.event.cue === 'bomb') AudioFX.decoy();
        renderAll();
      } else if (res.event.type === 'blindHide') {
        renderAll();
      } else if (res.event.type === 'roundEnd') {
        afterRoundResolved();
        return;
      }
    }

    if (match.phase === 'playing' && match.round && match.round.mode === 'blind' && !match.round.hidden) {
      const elapsed = Math.max(0, now - match.round.startedAt);
      const txt = (elapsed / 1000).toFixed(2);
      if (txt !== lastBlindTickText) {
        lastBlindTickText = txt;
        const c1 = el('blind-clock-p1');
        const c2 = el('blind-clock-p2');
        if (c1) c1.textContent = txt;
        if (c2) c2.textContent = txt;
      }
    }

    if (match.phase === 'intro' || match.phase === 'playing') {
      rafId = requestAnimationFrame(step);
    }
  };
  rafId = requestAnimationFrame(step);
}

function applyRoundFlash() {
  const r = match.round;
  if (!r) return;
  if (r.winner === 'p1') {
    el('pad-p1').classList.add('flash-win');
    el('pad-p2').classList.add('flash-foul');
  } else if (r.winner === 'p2') {
    el('pad-p2').classList.add('flash-win');
    el('pad-p1').classList.add('flash-foul');
  }
}

function afterRoundResolved() {
  stopLoops();
  const r = match.round;
  if (!r) return;
  if (r.winner) {
    if (r.reason === 'early' || r.reason === 'decoy' || r.reason === 'wrong') AudioFX.foul();
    else AudioFX.roundWin();
  } else {
    AudioFX.draw();
  }
  applyRoundFlash();
  renderAll();

  roundTimer = setTimeout(() => {
    clearPlayerFlash('p1');
    clearPlayerFlash('p2');
    if (match.phase === 'matchEnd') {
      AudioFX.matchWin();
      openResultPanel();
    } else if (match.phase === 'roundEnd') {
      beginNextRound();
    }
  }, 1500);
}

function beginNextRound() {
  resetAbortConfirm();
  clearPlayerFlash('p1');
  clearPlayerFlash('p2');
  lastRenderedRoundKey = '';
  lastBlindTickText = '0.00';
  match = Game.startNextRound(match, performance.now(), { introMs: 1100 });
  AudioFX.intro();
  renderAll();
  startTickLoop();
}

function startNewMatch(mode) {
  AudioFX.unlock();
  resetAbortConfirm();
  stopLoops();
  el('result-panel').hidden = true;
  if (mode) selectedMode = mode;
  match = Game.createMatch({ modeFilter: selectedMode, stake: savedStake });
  beginNextRound();
}

function returnToIdle() {
  resetAbortConfirm();
  stopLoops();
  clearPlayerFlash('p1');
  clearPlayerFlash('p2');
  el('result-panel').hidden = true;
  match = Game.createMatch({ modeFilter: selectedMode, stake: savedStake });
  lastRenderedRoundKey = '';
  renderAll();
}

function handlePlayerAction(player, actionChoice) {
  AudioFX.unlock();
  if (match.phase !== 'playing' || !match.round || match.round.resolved) return;
  const res = Game.handleInput(match, player, actionChoice, performance.now());
  match = res.state;
  if (res.event.type === 'ignore') return;

  if (res.event.type === 'lock') {
    AudioFX.lock();
    renderAll();
    return;
  }

  afterRoundResolved();
}

function displayPlayerName(player, u) {
  const custom = customNames[player] && customNames[player].trim();
  if (custom) return custom;
  return player === 'p1' ? u.bottomPlayer : u.topPlayer;
}

function renderResultPoster() {
  const u = ui();
  const winner = match.winner || (match.scores.p1 >= match.scores.p2 ? 'p1' : 'p2');
  const loser = winner === 'p1' ? 'p2' : 'p1';
  const stake = match.stake;

  el('result-title').textContent = u.winnerNamed(displayPlayerName(winner, u));
  el('result-subtitle').textContent = u.loserPays(displayPlayerName(loser, u), u.stakeShort[stake]);

  for (const [s, btnId] of Object.entries(STAKE_BUTTONS)) {
    el(btnId).classList.toggle('is-active', s === stake);
  }
  Poster.render(el('poster-canvas'), match, currentLang(), RELEASE + ' · Beta', customNames);
}

function openResultPanel() {
  count = 0;
  renderResultPoster();
  el('result-panel').hidden = false;
}

async function downloadPosterPNG() {
  const blob = await Poster.toBlob(el('poster-canvas'));
  if (!blob) return;
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', 'split-clash-result.png');
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  showToast(ui().savedToast);
}

async function sharePoster() {
  const u = ui();
  const blob = await Poster.toBlob(el('poster-canvas'));
  if (!blob) return;
  const winner = match.winner || 'p1';
  const loser = winner === 'p1' ? 'p2' : 'p1';
  const loserLabel = displayPlayerName(loser, u);
  const text = 'Split Clash (' + match.scores.p2 + ':' + match.scores.p1 + ') — ' +
    u.loserPays(loserLabel, u.stakeShort[match.stake]) + '\n' + SHARE_URL;

  if (navigator.share) {
    try {
      const file = new File([blob], 'split-clash-result.png', { type: 'image/png' });
      if (!navigator.canShare || navigator.canShare({ files: [file] })) {
        await navigator.share({ title: 'Split Clash', text, files: [file] });
        showToast(u.sharedToast);
        return;
      }
      await navigator.share({ title: 'Split Clash', text, url: SHARE_URL });
      showToast(u.sharedToast);
      return;
    } catch (err) {
      if (err && err.name === 'AbortError') return;
    }
  }
  await downloadPosterPNG();
  showToast(u.fallbackShareToast);
}

function bindTouchButton(id, onFire) {
  const btn = el(id);
  btn.addEventListener('pointerdown', e => {
    e.preventDefault();
    btn.classList.add('is-pressed');
    onFire(btn);
  });
  const release = () => btn.classList.remove('is-pressed');
  btn.addEventListener('pointerup', release);
  btn.addEventListener('pointercancel', release);
  btn.addEventListener('pointerleave', release);
}

// Multi-touch safe player bindings
bindTouchButton('p1-tap', () => handlePlayerAction('p1', 'tap'));
bindTouchButton('p2-tap', () => handlePlayerAction('p2', 'tap'));
bindTouchButton('p1-left', btn => handlePlayerAction('p1', btn.dataset.choice));
bindTouchButton('p1-right', btn => handlePlayerAction('p1', btn.dataset.choice));
bindTouchButton('p2-left', btn => handlePlayerAction('p2', btn.dataset.choice));
bindTouchButton('p2-right', btn => handlePlayerAction('p2', btn.dataset.choice));

// Mode selector pills
for (const [m, btnId] of Object.entries(MODE_BUTTONS)) {
  el(btnId).addEventListener('click', () => {
    AudioFX.unlock();
    AudioFX.tap();
    selectedMode = m;
    for (const [k, id] of Object.entries(MODE_BUTTONS)) {
      const active = k === m;
      el(id).classList.toggle('is-active', active);
      el(id).setAttribute('aria-pressed', String(active));
    }
    updateStartLabel();
  });
}

// Optional custom player names on result screen
for (const [player, inputId] of [['p2', 'name-p2'], ['p1', 'name-p1']]) {
  el(inputId).addEventListener('input', e => {
    customNames[player] = e.target.value;
    if (!el('result-panel').hidden) renderResultPoster();
  });
}

// Stake selector pills on result screen
for (const [s, btnId] of Object.entries(STAKE_BUTTONS)) {
  el(btnId).addEventListener('click', () => {
    AudioFX.unlock();
    AudioFX.tap();
    savedStake = s;
    match.stake = s;
    try { localStorage.setItem(stakeKey, s); } catch {}
    renderResultPoster();
  });
}

// Controls
el('btn-start').addEventListener('click', () => startNewMatch(selectedMode));
el('btn-abort').addEventListener('click', () => {
  AudioFX.unlock();
  AudioFX.tap();
  if (!abortArmed) {
    abortArmed = true;
    el('btn-abort').classList.add('is-confirm');
    showToast(ui().abortConfirmToast);
    clearTimeout(abortTimer);
    abortTimer = setTimeout(resetAbortConfirm, 2500);
    return;
  }
  returnToIdle();
});
el('btn-rematch').addEventListener('click', () => startNewMatch(selectedMode));
el('btn-home').addEventListener('click', () => {
  AudioFX.tap();
  returnToIdle();
});
el('btn-download-poster').addEventListener('click', () => {
  AudioFX.unlock();
  downloadPosterPNG();
});
el('btn-share-poster').addEventListener('click', () => {
  AudioFX.unlock();
  sharePoster();
});

el('mute').addEventListener('click', () => {
  isMuted = !isMuted;
  AudioFX.setMuted(isMuted);
  try { localStorage.setItem(muteKey, isMuted ? '1' : '0'); } catch {}
  if (!isMuted) {
    AudioFX.unlock();
    AudioFX.tap();
  }
  updateMuteUI();
});

// Desktop keyboard support: Top A/S, Bottom K/L (or Space on 1-button rounds)
document.addEventListener('keydown', e => {
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
  if (dialog.open || !el('result-panel').hidden) return;
  const tag = document.activeElement && document.activeElement.tagName;
  if (tag === 'SELECT' || tag === 'INPUT' || tag === 'TEXTAREA') return;

  const key = e.key.toLowerCase();
  if (match.phase === 'idle' && (key === ' ' || key === 'enter')) {
    if (tag === 'BUTTON') return;
    e.preventDefault();
    startNewMatch(selectedMode);
    return;
  }
  if (match.phase !== 'playing' || !match.round) return;

  // Note: #pad-p2 is rotated 180deg, so p2-right is visually on the LEFT on desktop.
  const isSingle = match.round.mode === 'fakeout' || match.round.mode === 'blind';
  if (key === 'a') {
    e.preventDefault();
    handlePlayerAction('p2', isSingle ? 'tap' : el('p2-right').dataset.choice);
  } else if (key === 's') {
    e.preventDefault();
    handlePlayerAction('p2', isSingle ? 'tap' : el('p2-left').dataset.choice);
  } else if (key === 'k') {
    e.preventDefault();
    handlePlayerAction('p1', isSingle ? 'tap' : el('p1-left').dataset.choice);
  } else if (key === 'l') {
    e.preventDefault();
    handlePlayerAction('p1', isSingle ? 'tap' : el('p1-right').dataset.choice);
  } else if (key === ' ' && isSingle) {
    e.preventDefault();
    handlePlayerAction('p1', 'tap');
  }
});

// Language & Help dialog (standard webapp-kit wiring)
language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(storageKey, choice);
    else localStorage.removeItem(storageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => {
  if (!choice) translate();
});

el('help').onclick = () => dialog.showModal();
translate();
