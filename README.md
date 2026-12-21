# Breachline

[**Play Breachline in your browser**](https://sunnytiwariz.github.io/game-fps-browser-based/) · [Mirror](https://breachline-fps.forgivingzebu16.chatgpt.site)


A first-person tactical game for one player and local bots. Everything runs in the browser. No build process, tracking, paid items, or external asset servers.

## Run

Open index.html in a desktop browser or serve this directory with the following command.

```sh
python3 -m http.server 8080
```

Open http://localhost:8080, then choose **Play vs bots**. For best performance, enable browser hardware acceleration. Choose **Settings → Graphics → Low** for an 800-pixel render width on WebGL. The software fallback uses a reduced resolution and may run much more slowly.

## Play

**Match setup** lets you choose Sun Pass or Port Azul, your team, 1v1 through 5v5, bot difficulty and the number of rounds needed to win.

- **Defusal** — Attackers plant at A or B. Defenders win by stopping the plant or defusing in time. Hold E near the target. A dropped device can be recovered by walking over it.
- **Elimination** — Clear the opposing team before the timer runs out. Defenders win on timeout.

| Action | Input |
| --- | --- |
| Move, walk, crouch, jump | WASD, Shift, C or Ctrl, Space |
| Look and fire | Mouse and left click, or arrow keys and F |
| Scope with Talon | Right click |
| Primary, pistol, knife | 1, 2, 3 |
| Switch, reload | Q or wheel, R |
| Buy near spawn in the first 20 seconds | B |
| Plant or defuse | Hold E |
| Scoreboard, pause | Tab, P or Escape |

## Project layout

- `index.html` and `style.css` define the menus and touch controls.
- `src/app.js` handles input, settings, synthesized audio, menus and the frame loop.
- `src/match.js` contains the simulation, navigation, bot decisions, equipment and round rules.
- `src/render.js` contains the WebGL and CPU renderers and procedural textures.
- `src/port.js` builds both maps and their collision geometry.
- `src/models.js` draws character and first-person weapon models.
- `src/hud.js` renders the radar, score, crosshair and status indicators.
- `assets/` contains the original generated title art and locally hosted fonts with their licenses.

Run the logic checks with `node tests/match.cjs`. These cover gameplay logic independently of the browser renderer.
