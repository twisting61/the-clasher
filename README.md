# The Clasher

A 3D browser game. Pick a hero, build an army, drive tanks and fly jets, and fight zombies, rescue people and beat 20 levels up to the Zombie King.

You can play the game here: [PLAY](https://twisting61.github.io/the-clasher/)

## Play

The game works with no internet connection.

- **On a computer:** press **Download game** on the first screen of the game to get it as one file, `The-Clasher.html`. Put it on your desktop and double-click it to play.
- **From a web link (GitHub Pages):** open the link once while online. The game saves itself on the device and works offline after that. On a phone, use "Add to Home Screen" to get it as an app.

## Easy and Hard

Choose the mode on the Levels screen before any battle. The numbers for each mode are in `MODES` in `js/data.js`.

## Controls

| Action | Keyboard | Phone |
| --- | --- | --- |
| Move | WASD or arrow keys | Drag on the left side |
| Aim | Automatic, or hold the mouse button | Automatic |
| Dash | Space | Arrow button |
| Hero power | 1 or E | Button |
| Prize powers | 2 to 5 | Buttons |
| Vehicle | V or F | Button |
| Army order | Q | Button |
| Big map | M | Tap the small map |
| Pause | Esc or P | Pause button |

## Code

| File | What it does |
| --- | --- |
| `index.html` | Page layout and styles |
| `js/data.js` | Heroes, gear, vehicles, army, beasts, levels and prizes. Change numbers here to tune the game |
| `js/sim.js` | Battle rules: movement, damage, enemies, bosses, goals and rewards |
| `js/models.js` | Opens the 3D models and animates them on the graphics card: walking, attacking, wings, capes |
| `js/models-data.js` | The finished 3D models. Made by `tools/`, so don't edit it by hand |
| `tools/people.js` | The human body: faces, hands, clothes and army gear |
| `tools/town.js` | Cars, factories and street lights |
| `tools/` | The sculpting code for every model. Only needed to change a model: run `npm install three@0.128.0 meshoptimizer@0.22` and then `node tools/build-models.js` |
| `js/render.js` | Land, light, glow, smoke, camera and effects |
| `js/story.js` | The opening film: scenes, camera moves and captions |
| `js/film-sound.js` | Music and voices for the film. Made by `tools/film-voice.py` (Kokoro voices) and `tools/film-score.py` (the music, written in code) |
| `js/app.js` | Menus, controls, sound and saving |
| `sw.js` | Saves the game on the device for offline play. If you add a file to the game, add it to the list in here |
| `download/` | The whole game as one file. Made from the other files, so build it again after each change |
| `lib/` | three.js r128, the 3D library (MIT license) |
| `fonts/` | Teko and Barlow (SIL Open Font License) |

The scripts share one global scope and must load in the order above. Progress is saved in the browser with `localStorage`.
