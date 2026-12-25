# The Clasher

A 3D browser game. Pick a hero, build an army, drive tanks and fly jets, and fight demons and beasts through 20 levels up to the Demon King.

You can play the game here: [PLAY](https://twisting61.github.io/the-clasher/)

## Play

Open `index.html` in a browser. There is nothing to install or build. You need an internet connection, because three.js and the fonts load from the web.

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
| Pause | Esc or P | Pause button |

## Code

| File | What it does |
| --- | --- |
| `index.html` | Page layout and styles |
| `js/data.js` | Heroes, gear, vehicles, army, beasts, levels and prizes. Change numbers here to tune the game |
| `js/sim.js` | Battle rules: movement, damage, enemies, bosses, goals and rewards |
| `js/models.js` | The 3D models, built from simple shapes |
| `js/render.js` | Drawing, camera and effects |
| `js/app.js` | Menus, controls, sound and saving |

The scripts share one global scope and must load in the order above. Progress is saved in the browser with `localStorage`.
