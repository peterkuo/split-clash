'use strict';

(function (root) {
  function roundRect(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function drawStakeIcon(ctx, stakeKey, cx, cy, s, color) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = s * 0.085;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (stakeKey === 'snack') {
      // Noodle bowl + chopsticks + steam
      ctx.beginPath();
      ctx.arc(cx, cy + s * 0.04, s * 0.34, 0, Math.PI);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - s * 0.16, cy + s * 0.42);
      ctx.lineTo(cx + s * 0.16, cy + s * 0.42);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - s * 0.04, cy - s * 0.02);
      ctx.lineTo(cx + s * 0.34, cy - s * 0.36);
      ctx.moveTo(cx + s * 0.1, cy - s * 0.02);
      ctx.lineTo(cx + s * 0.4, cy - s * 0.24);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - s * 0.2, cy - s * 0.14);
      ctx.quadraticCurveTo(cx - s * 0.26, cy - s * 0.26, cx - s * 0.18, cy - s * 0.36);
      ctx.stroke();
    } else if (stakeKey === 'breakfast') {
      // Plate + sunny-side egg
      ctx.beginPath();
      ctx.arc(cx, cy + s * 0.02, s * 0.36, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx - s * 0.04, cy + s * 0.02, s * 0.13, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(cx - s * 0.24, cy - s * 0.34);
      ctx.lineTo(cx + s * 0.24, cy - s * 0.34);
      ctx.stroke();
    } else if (stakeKey === 'dishes') {
      // Plate + soap bubbles
      ctx.beginPath();
      ctx.arc(cx - s * 0.06, cy + s * 0.08, s * 0.3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx - s * 0.06, cy + s * 0.08, s * 0.15, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx + s * 0.26, cy - s * 0.22, s * 0.12, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx + s * 0.34, cy + s * 0.02, s * 0.07, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx + s * 0.06, cy - s * 0.32, s * 0.06, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      // Drinks: takeaway cup + lid + straw
      ctx.beginPath();
      ctx.moveTo(cx - s * 0.28, cy - s * 0.16);
      ctx.lineTo(cx - s * 0.2, cy + s * 0.36);
      ctx.lineTo(cx + s * 0.2, cy + s * 0.36);
      ctx.lineTo(cx + s * 0.28, cy - s * 0.16);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - s * 0.34, cy - s * 0.16);
      ctx.lineTo(cx + s * 0.34, cy - s * 0.16);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx + s * 0.05, cy - s * 0.16);
      ctx.lineTo(cx + s * 0.16, cy - s * 0.42);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawBolt(ctx, cx, cy, s, color) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(cx + s * 0.12, cy - s * 0.48);
    ctx.lineTo(cx - s * 0.28, cy + s * 0.06);
    ctx.lineTo(cx - s * 0.02, cy + s * 0.06);
    ctx.lineTo(cx - s * 0.12, cy + s * 0.48);
    ctx.lineTo(cx + s * 0.28, cy - s * 0.06);
    ctx.lineTo(cx + s * 0.02, cy - s * 0.06);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  const SITE_URL = 'peterkuo.github.io/split-clash';

  const TEXT = {
    'zh-TW': {
      badge: '對戰戰報',
      winnerNamed: name => name + ' 獲勝',
      p1: '下方玩家',
      p2: '上方玩家',
      p1Short: '下方',
      p2Short: '上方',
      loserPays: (loser, stakeLabel) => stakeLabel + '由「' + loser + '」請客',
      stakes: {
        drinks: '飲料',
        snack: '宵夜',
        breakfast: '早餐',
        dishes: '洗碗'
      },
      modes: {
        fakeout: '假警報搶按',
        count: '色塊多寡',
        arrow: '反向指令',
        blind: '盲抓 3.00 秒',
        math: '閃電心算'
      },
      round: n => '第 ' + n + ' 局',
      draw: '平手',
      highlights: '本局焦點',
      fastest: (p, ms) => '最快反應：' + p + ' ' + ms + ' ms',
      sharpest: (p, ms) => '最準盲抓：' + p + ' 誤差 ' + (ms / 1000).toFixed(2) + ' s',
      footer: 'Split Clash · Beta · by TaiOne'
    },
    en: {
      badge: 'DUEL RECEIPT',
      winnerNamed: name => name + ' WINS',
      p1: 'BOTTOM',
      p2: 'TOP',
      p1Short: 'BOTTOM',
      p2Short: 'TOP',
      loserPays: (loser, stakeLabel) => stakeLabel + ' on ' + loser,
      stakes: {
        drinks: 'Drinks',
        snack: 'Late-night snack',
        breakfast: 'Breakfast',
        dishes: 'Dish duty'
      },
      modes: {
        fakeout: 'Fakeout React',
        count: 'Color Count',
        arrow: 'Reverse Arrow',
        blind: 'Blind 3.00s',
        math: 'Flash Math'
      },
      round: n => 'R' + n,
      draw: 'DRAW',
      highlights: 'HIGHLIGHTS',
      fastest: (p, ms) => 'Fastest: ' + p + ' · ' + ms + ' ms',
      sharpest: (p, ms) => 'Blind 3.00s: ' + p + ' · ±' + (ms / 1000).toFixed(2) + ' s',
      footer: 'Split Clash · Beta · by TaiOne'
    }
  };

  function render(canvas, match, lang, releaseText, customNames) {
    const W = 1080;
    const H = 1350;
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    const t = lang === 'zh-TW' ? TEXT['zh-TW'] : TEXT.en;
    const fontFamily = lang === 'zh-TW'
      ? '"Noto Sans TC", "PingFang TC", "Microsoft JhengHei", system-ui, sans-serif'
      : 'system-ui, -apple-system, "Segoe UI", sans-serif';

    const PAPER = '#f5f3ec';
    const SURFACE = '#fffef9';
    const INK = '#2c382f';
    const MUTED = '#647067';
    const LINE = '#d8d5c9';
    const P1 = '#1f5c4a';
    const P2 = '#b44c2f';

    // Warm paper backdrop.
    ctx.fillStyle = PAPER;
    ctx.fillRect(0, 0, W, H);

    // Subtle editorial grid lines.
    ctx.strokeStyle = 'rgba(44, 56, 47, 0.045)';
    ctx.lineWidth = 2;
    for (let x = 90; x < W; x += 90) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (let y = 90; y < H; y += 90) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }

    // Outer frame card.
    roundRect(ctx, 54, 54, W - 108, H - 108, 34);
    ctx.fillStyle = SURFACE;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.stroke();

    // Header band.
    const padX = 108;
    ctx.fillStyle = INK;
    drawBolt(ctx, padX + 22, 134, 46, INK);
    ctx.font = '800 40px ' + fontFamily;
    ctx.textBaseline = 'middle';
    ctx.fillText('SPLIT CLASH', padX + 60, 136);

    ctx.textAlign = 'right';
    ctx.fillStyle = MUTED;
    ctx.font = '700 26px ' + fontFamily;
    ctx.fillText(t.badge, W - padX, 136);
    ctx.textAlign = 'left';

    ctx.strokeStyle = LINE;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(padX, 190);
    ctx.lineTo(W - padX, 190);
    ctx.stroke();

    // Winner banner & score.
    const winner = match.winner || (match.scores.p1 >= match.scores.p2 ? 'p1' : 'p2');
    const loser = winner === 'p1' ? 'p2' : 'p1';
    const winCol = winner === 'p1' ? P1 : P2;
    const names = customNames || {};
    const nameOf = p => (names[p] && String(names[p]).trim()) || t[p];
    const shortNameOf = p => (names[p] && String(names[p]).trim()) || t[p + 'Short'];

    ctx.textAlign = 'center';
    ctx.fillStyle = winCol;
    ctx.font = '800 54px ' + fontFamily;
    ctx.fillText(t.winnerNamed(nameOf(winner)), W / 2, 270);

    // Big tabular scoreboard.
    const scoreY = 408;
    // P2 badge left
    roundRect(ctx, 130, 326, 230, 152, 24);
    ctx.fillStyle = winner === 'p2' ? '#f7ebe7' : '#f4f3ee';
    ctx.fill();
    ctx.strokeStyle = winner === 'p2' ? P2 : LINE;
    ctx.lineWidth = winner === 'p2' ? 5 : 3;
    ctx.stroke();

    ctx.fillStyle = P2;
    ctx.font = '700 26px ' + fontFamily;
    ctx.fillText(shortNameOf('p2'), 245, 366, 200);
    ctx.fillStyle = INK;
    ctx.font = '800 80px ' + fontFamily;
    ctx.fillText(String(match.scores.p2), 245, 434);

    // VS divider
    ctx.fillStyle = MUTED;
    ctx.font = '800 48px ' + fontFamily;
    ctx.fillText(':', W / 2, scoreY);

    // P1 badge right
    roundRect(ctx, W - 360, 326, 230, 152, 24);
    ctx.fillStyle = winner === 'p1' ? '#e8f1ed' : '#f4f3ee';
    ctx.fill();
    ctx.strokeStyle = winner === 'p1' ? P1 : LINE;
    ctx.lineWidth = winner === 'p1' ? 5 : 3;
    ctx.stroke();

    ctx.fillStyle = P1;
    ctx.font = '700 26px ' + fontFamily;
    ctx.fillText(shortNameOf('p1'), W - 245, 366, 200);
    ctx.fillStyle = INK;
    ctx.font = '800 80px ' + fontFamily;
    ctx.fillText(String(match.scores.p1), W - 245, 434);

    // Prominent "Who pays" viral stake ticket.
    const stakeKey = t.stakes[match.stake] ? match.stake : 'drinks';
    roundRect(ctx, padX, 526, W - padX * 2, 132, 24);
    ctx.fillStyle = loser === 'p2' ? P2 : P1;
    ctx.fill();

    drawStakeIcon(ctx, stakeKey, padX + 76, 592, 64, '#fffef9');
    ctx.textAlign = 'left';
    ctx.fillStyle = '#fffef9';
    ctx.font = '800 42px ' + fontFamily;
    ctx.fillText(t.loserPays(nameOf(loser), t.stakes[stakeKey]), padX + 136, 594, W - padX * 2 - 160);

    // Round-by-round breakdown box.
    const listTop = 696;
    const rows = match.history.slice(-7);
    const rowH = Math.min(62, Math.floor(400 / Math.max(rows.length, 1)));
    ctx.textAlign = 'left';
    ctx.strokeStyle = LINE;
    ctx.lineWidth = 2;

    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      const y = listTop + i * rowH;
      if (i > 0) {
        ctx.beginPath();
        ctx.moveTo(padX, y);
        ctx.lineTo(W - padX, y);
        ctx.stroke();
      }
      ctx.fillStyle = MUTED;
      ctx.font = '700 24px ' + fontFamily;
      ctx.fillText(t.round(r.roundNumber), padX + 8, y + rowH / 2);

      ctx.fillStyle = INK;
      ctx.font = '700 26px ' + fontFamily;
      ctx.fillText(t.modes[r.mode] || r.mode, padX + 128, y + rowH / 2);

      ctx.fillStyle = r.winner === 'p1' ? P1 : r.winner === 'p2' ? P2 : MUTED;
      ctx.font = '800 25px ' + fontFamily;
      const winText = r.winner ? shortNameOf(r.winner) : t.draw;
      ctx.fillText(winText, padX + 430, y + rowH / 2, 180);

      ctx.textAlign = 'right';
      ctx.fillStyle = MUTED;
      ctx.font = '600 23px ' + fontFamily;
      ctx.fillText(String(r.detail || ''), W - padX - 8, y + rowH / 2);
      ctx.textAlign = 'left';
    }

    // Highlights strip.
    const hl = root.SplitClashGame.computeHighlights(match.history);
    const hlParts = [];
    if (hl.fastest) hlParts.push(t.fastest(shortNameOf(hl.fastest.player), hl.fastest.ms));
    if (hl.sharpestBlind) hlParts.push(t.sharpest(shortNameOf(hl.sharpestBlind.player), hl.sharpestBlind.ms));

    const hlY = 1134;
    roundRect(ctx, padX, hlY - 36, W - padX * 2, 72, 18);
    ctx.fillStyle = PAPER;
    ctx.fill();
    ctx.strokeStyle = LINE;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = INK;
    ctx.font = '700 24px ' + fontFamily;
    ctx.fillText(hlParts.length ? hlParts.join('   ·   ') : (t.badge + ' · BO5'), W / 2, hlY + 1, W - padX * 2 - 28);

    // Date, site URL & subtle footer.
    const today = new Date();
    const dateStr = today.getFullYear() + '-' + String(today.getMonth() + 1).padStart(2, '0') + '-' + String(today.getDate()).padStart(2, '0');
    ctx.fillStyle = INK;
    ctx.font = '700 25px ' + fontFamily;
    ctx.fillText(SITE_URL, W / 2, 1212);

    ctx.fillStyle = MUTED;
    ctx.font = '600 22px ' + fontFamily;
    const footerLabel = releaseText
      ? 'Split Clash · ' + releaseText + ' · by TaiOne · ' + dateStr
      : t.footer + ' · ' + dateStr;
    ctx.fillText(footerLabel, W / 2, 1252);

    return canvas;
  }

  function toBlob(canvas) {
    return new Promise(resolve => {
      canvas.toBlob(blob => resolve(blob), 'image/png');
    });
  }

  root.SplitClashPoster = { render, toBlob };
})(typeof globalThis !== 'undefined' ? globalThis : window);
