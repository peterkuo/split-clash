'use strict';

(function (root) {
  const WIN_SCORE = 3;
  const MODES = ['fakeout', 'count', 'arrow', 'blind', 'math'];
  const STAKES = ['drinks', 'snack', 'breakfast', 'dishes'];

  const other = p => (p === 'p1' ? 'p2' : 'p1');
  const randInt = (rng, min, max) => min + Math.floor(rng() * (max - min + 1));

  function shuffle(arr, rng) {
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  }

  function createMatch(options) {
    const opts = options || {};
    const rng = typeof opts.rng === 'function' ? opts.rng : Math.random;
    const modeFilter = opts.modeFilter && MODES.includes(opts.modeFilter) ? opts.modeFilter : 'mix';
    const deck = modeFilter === 'mix' ? shuffle(MODES, rng) : [modeFilter];
    return {
      phase: 'idle', // idle | intro | playing | roundEnd | matchEnd
      modeFilter,
      winScore: WIN_SCORE,
      scores: { p1: 0, p2: 0 },
      roundNumber: 0,
      deck,
      lastMode: null,
      round: null,
      history: [],
      winner: null,
      stake: STAKES.includes(opts.stake) ? opts.stake : 'drinks',
      introEndsAt: 0,
      roundEndsAt: 0
    };
  }

  function pickNextMode(state, rng) {
    if (state.modeFilter !== 'mix') return state.modeFilter;
    let deck = state.deck.slice();
    if (deck.length === 0) {
      deck = shuffle(MODES, rng);
      if (deck.length > 1 && deck[0] === state.lastMode) {
        const tmp = deck[0];
        deck[0] = deck[1];
        deck[1] = tmp;
      }
    }
    const mode = deck.shift();
    state.deck = deck;
    return mode;
  }

  function generateFakeout(rng) {
    const decoyCount = rng() < 0.72 ? randInt(rng, 1, 2) : 0;
    const decoys = [];
    let cursor = randInt(rng, 700, 1300);
    for (let i = 0; i < decoyCount; i++) {
      const duration = randInt(rng, 520, 740);
      const kind = i === 0 ? (rng() < 0.5 ? 'yellow' : 'bomb') : (decoys[0].kind === 'yellow' ? 'bomb' : 'yellow');
      decoys.push({
        startMs: cursor,
        endMs: cursor + duration,
        kind
      });
      cursor += duration + randInt(rng, 420, 780);
    }
    const goAtMs = decoyCount > 0 ? cursor + randInt(rng, 120, 620) : randInt(rng, 1100, 2400);
    return {
      mode: 'fakeout',
      decoys,
      goAtMs,
      cue: 'wait', // wait | yellow | bomb | go
      goTimestamp: null
    };
  }

  function generateCount(rng) {
    const majority = rng() < 0.5 ? 'blue' : 'orange';
    const base = randInt(rng, 4, 7);
    const diff = randInt(rng, 1, 3);
    const high = base + diff;
    const blueCount = majority === 'blue' ? high : base;
    const orangeCount = majority === 'orange' ? high : base;

    // 6x3 jittered lattice inside [0..160]x[0..90] guarantees zero overlap for up to 18 dots.
    const cols = 6;
    const rows = 3;
    const slots = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const jx = (rng() - 0.5) * 0.036;
        const jy = (rng() - 0.5) * 0.068;
        slots.push({
          x: (c + 0.5) / cols + jx,
          y: (r + 0.5) / rows + jy
        });
      }
    }
    const chosen = shuffle(slots, rng).slice(0, blueCount + orangeCount);
    const dots = chosen.map((pos, idx) => {
      const color = idx < blueCount ? 'blue' : 'orange';
      return {
        x: pos.x,
        y: pos.y,
        color,
        shape: color === 'blue' ? 'circle' : 'square'
      };
    });
    return {
      mode: 'count',
      blueCount,
      orangeCount,
      answer: majority,
      dots: shuffle(dots, rng)
    };
  }

  function generateArrow(rng) {
    const dir = rng() < 0.5 ? 'left' : 'right';
    const reverse = rng() < 0.52;
    const answer = reverse ? (dir === 'left' ? 'right' : 'left') : dir;
    return {
      mode: 'arrow',
      dir,
      reverse,
      answer
    };
  }

  function generateBlind() {
    return {
      mode: 'blind',
      targetMs: 3000,
      hideAtMs: 1200,
      timeoutMs: 5800,
      hidden: false,
      locks: { p1: null, p2: null }
    };
  }

  function generateMath(rng) {
    const opRoll = rng();
    let op, a, b, truth;
    if (opRoll < 0.42) {
      op = '+';
      a = randInt(rng, 3, 19);
      b = randInt(rng, 2, 16);
      truth = a + b;
    } else if (opRoll < 0.78) {
      op = '−';
      a = randInt(rng, 8, 24);
      b = randInt(rng, 2, Math.min(12, a - 1));
      truth = a - b;
    } else {
      op = '×';
      a = randInt(rng, 2, 9);
      b = randInt(rng, 2, 9);
      truth = a * b;
    }
    const isTrue = rng() < 0.5;
    let shown = truth;
    if (!isTrue) {
      const deltas = op === '×' ? [-3, -2, -1, 1, 2, 3, 4] : [-3, -2, -1, 1, 2, 3];
      const candidates = deltas.map(d => truth + d).filter(v => v > 0 && v !== truth);
      shown = candidates[randInt(rng, 0, candidates.length - 1)];
    }
    return {
      mode: 'math',
      a,
      b,
      op,
      shown,
      truth,
      answer: isTrue ? 'true' : 'false'
    };
  }

  function generateRound(mode, rng) {
    switch (mode) {
      case 'fakeout': return generateFakeout(rng);
      case 'count': return generateCount(rng);
      case 'arrow': return generateArrow(rng);
      case 'blind': return generateBlind();
      case 'math': return generateMath(rng);
      default: return generateFakeout(rng);
    }
  }

  function startNextRound(state, nowMs, options) {
    const opts = options || {};
    const rng = typeof opts.rng === 'function' ? opts.rng : Math.random;
    const introMs = typeof opts.introMs === 'number' ? opts.introMs : 1150;
    const next = Object.assign({}, state, {
      scores: Object.assign({}, state.scores),
      history: state.history.slice()
    });
    const mode = opts.forceMode && MODES.includes(opts.forceMode)
      ? opts.forceMode
      : pickNextMode(next, rng);
    const data = generateRound(mode, rng);
    next.roundNumber = state.roundNumber + 1;
    next.lastMode = mode;
    next.phase = introMs > 0 ? 'intro' : 'playing';
    next.introEndsAt = nowMs + introMs;
    next.roundEndsAt = 0;
    next.round = Object.assign({}, data, {
      startedAt: introMs > 0 ? nowMs + introMs : nowMs,
      resolved: false,
      winner: null,
      actor: null,
      reason: null,
      reactionMs: null,
      errors: null
    });
    return next;
  }

  function finalizeRound(next, nowMs, info) {
    const r = Object.assign({}, next.round, {
      resolved: true,
      winner: info.winner || null,
      actor: info.actor || null,
      reason: info.reason,
      reactionMs: typeof info.reactionMs === 'number' ? Math.max(0, Math.round(info.reactionMs)) : null,
      errors: info.errors || null,
      times: info.times || null
    });
    next.round = r;

    if (r.winner === 'p1' || r.winner === 'p2') {
      next.scores = Object.assign({}, next.scores);
      next.scores[r.winner] += 1;
    }

    const entry = {
      roundNumber: next.roundNumber,
      mode: r.mode,
      winner: r.winner,
      actor: r.actor,
      reason: r.reason,
      reactionMs: r.reactionMs,
      detail: info.detail || ''
    };
    next.history = next.history.concat([entry]);

    const holdMs = 1550;
    if (next.scores.p1 >= next.winScore || next.scores.p2 >= next.winScore) {
      next.phase = 'matchEnd';
      next.winner = next.scores.p1 >= next.winScore ? 'p1' : 'p2';
      next.roundEndsAt = nowMs + holdMs;
    } else {
      next.phase = 'roundEnd';
      next.roundEndsAt = nowMs + holdMs;
    }
    return next;
  }

  function getFakeoutCue(round, elapsedMs) {
    if (elapsedMs >= round.goAtMs) return 'go';
    for (const d of round.decoys) {
      if (elapsedMs >= d.startMs && elapsedMs < d.endMs) return d.kind;
    }
    return 'wait';
  }

  function tick(state, nowMs) {
    if (state.phase === 'intro' && nowMs >= state.introEndsAt) {
      const next = Object.assign({}, state, {
        phase: 'playing',
        round: Object.assign({}, state.round, { startedAt: state.introEndsAt })
      });
      return { state: next, event: { type: 'roundStart', mode: next.round.mode } };
    }

    if (state.phase === 'playing' && state.round && !state.round.resolved) {
      const elapsed = nowMs - state.round.startedAt;
      if (state.round.mode === 'fakeout') {
        const cue = getFakeoutCue(state.round, elapsed);
        if (cue !== state.round.cue) {
          const nextRound = Object.assign({}, state.round, {
            cue,
            goTimestamp: cue === 'go' ? state.round.startedAt + state.round.goAtMs : state.round.goTimestamp
          });
          const next = Object.assign({}, state, { round: nextRound });
          return { state: next, event: { type: 'cue', cue } };
        }
      } else if (state.round.mode === 'blind') {
        const shouldHide = elapsed >= state.round.hideAtMs;
        let next = state;
        let event = null;
        if (shouldHide && !state.round.hidden) {
          next = Object.assign({}, state, {
            round: Object.assign({}, state.round, { hidden: true })
          });
          event = { type: 'blindHide' };
        }
        if (elapsed >= state.round.timeoutMs) {
          const work = Object.assign({}, next, {
            round: Object.assign({}, next.round, {
              locks: Object.assign({}, next.round.locks)
            })
          });
          const l1 = work.round.locks.p1;
          const l2 = work.round.locks.p2;
          return { state: resolveBlind(work, nowMs, l1, l2), event: { type: 'roundEnd', round: null } };
        }
        if (event) return { state: next, event };
      }
    }

    return { state, event: null };
  }

  function resolveBlind(next, nowMs, t1, t2) {
    const target = next.round.targetMs;
    const e1 = t1 === null ? Infinity : Math.abs(t1 - target);
    const e2 = t2 === null ? Infinity : Math.abs(t2 - target);
    const roundErr1 = Number.isFinite(e1) ? Math.round(e1) : null;
    const roundErr2 = Number.isFinite(e2) ? Math.round(e2) : null;

    let winner = null;
    let reason = 'draw';
    let bestErr = null;
    if (e1 === Infinity && e2 === Infinity) {
      reason = 'timeout';
    } else if (Math.abs(e1 - e2) < 1) {
      reason = 'tie';
      bestErr = roundErr1;
    } else if (e1 < e2) {
      winner = 'p1';
      reason = e2 === Infinity ? 'timeout' : 'closer';
      bestErr = roundErr1;
    } else {
      winner = 'p2';
      reason = e1 === Infinity ? 'timeout' : 'closer';
      bestErr = roundErr2;
    }

    const fmt = v => (v === null ? '--' : (v / 1000).toFixed(2) + 's');
    return finalizeRound(next, nowMs, {
      winner,
      actor: winner,
      reason,
      reactionMs: bestErr,
      errors: { p1: roundErr1, p2: roundErr2 },
      times: { p1: t1 === null ? null : Math.round(t1), p2: t2 === null ? null : Math.round(t2) },
      detail: fmt(t1) + ' vs ' + fmt(t2)
    });
  }

  function handleInput(state, player, choice, nowMs) {
    if (player !== 'p1' && player !== 'p2') {
      return { state, event: { type: 'ignore' } };
    }
    if (state.phase !== 'playing' || !state.round || state.round.resolved) {
      return { state, event: { type: 'ignore' } };
    }

    const next = Object.assign({}, state, {
      scores: Object.assign({}, state.scores),
      round: Object.assign({}, state.round)
    });
    const r = next.round;
    const elapsed = Math.max(0, nowMs - r.startedAt);

    if (r.mode === 'fakeout') {
      const cue = getFakeoutCue(r, elapsed);
      r.cue = cue;
      if (cue === 'go') {
        const rx = Math.max(1, Math.round(elapsed - r.goAtMs));
        finalizeRound(next, nowMs, {
          winner: player,
          actor: player,
          reason: 'fastest',
          reactionMs: rx,
          detail: rx + ' ms'
        });
        return { state: next, event: { type: 'roundWin', winner: player, actor: player, reason: 'fastest', reactionMs: rx } };
      }
      const opp = other(player);
      const foulReason = cue === 'wait' ? 'early' : 'decoy';
      finalizeRound(next, nowMs, {
        winner: opp,
        actor: player,
        reason: foulReason,
        reactionMs: null,
        detail: foulReason === 'decoy' ? 'FOUL!' : 'TOO EARLY'
      });
      return { state: next, event: { type: 'foul', winner: opp, actor: player, reason: foulReason } };
    }

    if (r.mode === 'blind') {
      r.locks = Object.assign({}, r.locks);
      if (r.locks[player] !== null) {
        return { state, event: { type: 'ignore' } };
      }
      r.locks[player] = Math.round(elapsed);
      if (r.locks.p1 !== null && r.locks.p2 !== null) {
        resolveBlind(next, nowMs, r.locks.p1, r.locks.p2);
        return { state: next, event: { type: 'blindReveal', winner: next.round.winner, reason: next.round.reason } };
      }
      return { state: next, event: { type: 'lock', actor: player } };
    }

    if (r.mode === 'count' || r.mode === 'arrow' || r.mode === 'math') {
      const rx = Math.round(elapsed);
      const isCorrect = choice === r.answer;
      const detail =
        r.mode === 'count' ? ('● ' + r.blueCount + ' : ' + r.orangeCount + ' ■') :
        r.mode === 'math' ? (r.a + ' ' + r.op + ' ' + r.b + ' = ' + r.truth) :
        (r.reverse ? 'REV ' : '') + (r.answer === 'left' ? '←' : '→');

      if (isCorrect) {
        finalizeRound(next, nowMs, {
          winner: player,
          actor: player,
          reason: 'correct',
          reactionMs: rx,
          detail
        });
        return { state: next, event: { type: 'roundWin', winner: player, actor: player, reason: 'correct', reactionMs: rx } };
      }
      const opp = other(player);
      finalizeRound(next, nowMs, {
        winner: opp,
        actor: player,
        reason: 'wrong',
        reactionMs: rx,
        detail
      });
      return { state: next, event: { type: 'foul', winner: opp, actor: player, reason: 'wrong' } };
    }

    return { state, event: { type: 'ignore' } };
  }

  function computeHighlights(history) {
    let fastest = null;
    let sharpestBlind = null;
    let fouls = { p1: 0, p2: 0 };

    for (const h of history) {
      if ((h.reason === 'early' || h.reason === 'decoy' || h.reason === 'wrong') && h.actor) {
        fouls[h.actor] = (fouls[h.actor] || 0) + 1;
      }
      if (h.mode === 'fakeout' && h.reason === 'fastest' && h.reactionMs !== null) {
        if (!fastest || h.reactionMs < fastest.ms) {
          fastest = { player: h.winner, ms: h.reactionMs };
        }
      }
      if (h.mode === 'blind' && h.winner && h.reactionMs !== null) {
        if (!sharpestBlind || h.reactionMs < sharpestBlind.ms) {
          sharpestBlind = { player: h.winner, ms: h.reactionMs };
        }
      }
    }
    return { fastest, sharpestBlind, fouls };
  }

  const api = {
    WIN_SCORE,
    MODES,
    STAKES,
    other,
    createMatch,
    startNextRound,
    tick,
    handleInput,
    getFakeoutCue,
    computeHighlights
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  root.SplitClashGame = api;
})(typeof globalThis !== 'undefined' ? globalThis : window);
