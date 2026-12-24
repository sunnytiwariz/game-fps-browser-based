# Breachline

[**Play Breachline in your browser**](https://sunnytiwariz.github.io/game-fps-browser-based/?v=20261224-2) · [Slate](https://sunnytiwariz.github.io/game-fps-browser-based/operators.html?op=slate&view=portrait&v=20261224-2#model) · [Kite](https://sunnytiwariz.github.io/game-fps-browser-based/operators.html?op=kite&view=portrait&v=20261224-2#model)


A first-person tactical game for one player and local bots. Everything runs in the browser. No build process, tracking, paid items, or external asset servers.

## Run

Open index.html in a desktop browser or serve this directory with the following command.

```sh
python3 -m http.server 8080
```

Open http://localhost:8080, then choose **Play vs bots**. For best performance, enable browser hardware acceleration. Choose **Settings → Graphics → Low** for an 800-pixel render width on WebGL. The software fallback uses a reduced resolution and may run much more slowly.

## Movement and graphics

Release a movement key to brake, or tap the opposite key to stop faster. Jumps can be queued just before landing. Weapon sway follows your pace and settles after landing.

Both maps bake a sun shadow map at load time. Nearby operators use jointed arms and legs with curved surface lighting. The renderer switches to simplified meshes at a distance, sooner on Low. Try the Run and Reload animations in Operators to inspect each model.

## Play

Open **Operators** to compare the artwork with the animated 3D models. Drag to rotate, double-click to toggle the portrait view, or scroll to adjust the zoom. Choose **Play as Slate** for Defenders or **Play as Kite** for Attackers. Both teams mix the two models. Your bot teammates include one of each in 3v3 and two of each in 5v5. Friendly names appear in blue. Both operators use the same movement and damage rules.

Press **B** near spawn in the first 20 seconds. Hover over a weapon to see its stats, then click to buy. On a touchscreen, tap to preview and confirm with **Buy**. Keys **1–5** buy directly while the wheel is open. Press **B** or **Escape** to resume.

**Match setup** lets you choose Sun Pass or Port Azul, your team, 1v1 through 5v5, bot difficulty and the number of rounds needed to win.

- **Defusal** — Attackers plant at A or B. Defenders win by stopping the plant or defusing in time. Hold E near the target. A dropped device can be recovered by walking over it.
- **Elimination** — Clear the opposing team before the timer runs out. Defenders win on timeout.

| Action | Input |
| --- | --- |
| Move, walk, crouch, jump | WASD, Shift, C or Ctrl, Space |
| Look and fire | Mouse and left click, or arrow keys and F |
| Scope with AWP | Right click |
| Primary, pistol, knife | 1, 2, 3 |
| Switch, reload | Q or wheel, R |
| Buy near spawn in the first 20 seconds | B |
| Plant or defuse | Hold E |
| Scoreboard, pause | Tab, P or Escape |

## Armory and sound credits

[Inspect all six models on Slate or Kite](https://sunnytiwariz.github.io/game-fps-browser-based/operators.html?op=slate&weapon=0#model). Use the selector in the top left and drag to rotate. The models and buy illustrations are original game art. Prices, damage, capacity and timing are game balance values.

The five gunshots come from Ben Jaszczak’s [Free Firearms SFX Library](https://github.com/buddingmonkey/FreeFirearmsSFXLibrary) under [CC0](https://creativecommons.org/publicdomain/zero/1.0/). The AK uses a recording of the named model. The other four recordings are stand-ins from the same weapon classes.

| In game | Recording | Source take |
| --- | --- | --- |
| AK-47 | AK-47 | C_28P.wav |
| MP5 | Carl Gustav M45 | G_31P.wav |
| AWP | Tikka T3 | W_29P.wav |
| Remington 870 | Winchester Model 12 | K_22P.wav |
| Glock 17 | Walther PPQ | X_39P.wav |

Mechanical clicks and action sounds use SpringySpringo’s [Gun reload sounds](https://opengameart.org/content/gun-reload-sounds), CC0 airsoft foley (`shotguncock_0.wav`). The combat knife retains its swish. Bot shots follow the listener’s heading and distance.

The trimmed and leveled MP3 clips are bundled in `src/recordings.js` for offline play. To rebuild the bank, put the six original WAV files in one directory and run `python3 tools/pack-shots.py /path/to/directory` with FFmpeg installed.

The AWP uses a separate first-person mix. It filters low-frequency rumble from the Tikka recording, layers a short Model 12 transient, and adds stereo outdoor reflections. Other players keep the directional field recording. The action clicks are edited from the same CC0 mechanical foley. Run `python3 tools/mix-sniper.py` after packing the shots to rebuild `src/sniper.js` (NumPy, SciPy and FFmpeg).

## Project layout

- `index.html` and `style.css` define the menus and touch controls.
- `src/app.js` handles input, settings, recorded shots, interface audio, menus and the frame loop.
- `src/match.js` contains the simulation, navigation, bot decisions, equipment and round rules.
- `src/render.js` contains the WebGL and CPU renderers and procedural textures.
- `src/port.js` builds both maps and their collision geometry.
- `src/models.js` and `src/viewarms.js` draw the first-person weapons, gloves and animations.
- `src/rig.js` controls the walk cycle, continuous arm meshes, contact shadows and distant models.
- `src/kite.js` and `src/slate.js` build the animated operator models. The viewer in `operators.html` displays the close-up rigs.
- `src/buy.js` and `src/buy.css` provide the radial armory and inventory.
- `art/` holds the full-resolution character sheets. The viewer loads smaller WebP files from `assets/`.
- `src/hud.js` renders the radar, score, crosshair and status indicators.
- `assets/` contains the original generated title art and locally hosted fonts with their licenses.

Run the checks with Node.js from the repository root. These cover movement, reloads, match logic, purchasing, animated geometry and startup recovery.

```sh
for test in tests/*.cjs; do node "$test" || exit 1; done
```
