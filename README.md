# Split Clash

[https://peterkuo.github.io/split-clash/](https://peterkuo.github.io/split-clash/)

**v001 · Beta** — A zero-dependency, two-player face-to-face split-screen reaction duel on a single phone (or desktop browser). Lay the phone flat on a table: the top player's half rotates 180° for comfortable reading. First to 3 points (**BO5**) wins, generating a downloadable "who buys drinks / late-night snack" PNG receipt poster.

## Five Zero-Text Micro-Games

1. **Fakeout React (`假警報忍住別按`)** — Wait through red light and amber warning / bomb decoys; tap first when the lamp turns bright green. Tapping a decoy hands the point to your opponent.
2. **Color Count (`哪邊色塊多`)** — Blue circles and orange squares flash in the center stage (colorblind-safe shapes + colors). Tap the majority first.
3. **Reverse Arrow (`反向指令`)** — Mirrored upright for both players: white solid card means follow the arrow; red dashed card means tap the opposite direction.
4. **Blind 3.00s (`盲抓 3.00 秒`)** — The stopwatch hides after `1.20s`. Both players silently count to `3.00s` and lock in; smaller error wins.
5. **Flash Math (`閃電心算真假`)** — Judge the equation `✓` or `✗` first. A wrong tap gives the point straight to your opponent.

## Controls

- **Phones & tablets**: Independent multi-touch zones (`touch-action: none`) so both players can tap simultaneously.
- **Desktop keyboard**: Top player `A` / `S`, bottom player `K` / `L` (and `Space` on single-button rounds).

## Match Receipt Poster & Sharing

After someone reaches 3 points, choose the stake (`Drinks`, `Late-night snack`, `Breakfast`, or `Dish duty`) to redraw the `1080×1350` PNG poster locally via Canvas 2D. Save the PNG, share it with Web Share (falls back to PNG download when unsupported), or tap **Revenge Rematch**.

## Page views & privacy

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/split-clash/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, scores, names and user actions. Local previews, offline launches and downloaded files skip counting. All game state and posters are computed locally in your browser.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it. Both modes work offline using their last complete cached copy.

With the page focused, use `Ctrl+S`, `⌘S`, or **? → Download offline HTML** to save a standalone single-file HTML copy. The saved file never updates itself even online.

For iPhone and iPad, use Safari → Share → Add to Home Screen. For Android phones and tablets, use Chrome → ⋮ → Install or Add to Home screen.

## Languages

Includes the full 18-language kit shell and localized directory names (`tools/directory-names.json`). The game UI supports `zh-TW` (Traditional Chinese) and `en` (English, default fallback for other locales). Only language, mute, and preferred stake are stored locally.

## Version history

Open Help (**?**) and expand **Version history** while online to inspect or download older releases once published. `v001 · Beta` is the initial release (`history/index.json` is `[]`).

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root.

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

Open [http://127.0.0.1:4173/](http://127.0.0.1:4173/).

## Author and license

I write under the pen name **TaiOne**, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md) · [Knowledge](docs/KNOWLEDGE.md)
