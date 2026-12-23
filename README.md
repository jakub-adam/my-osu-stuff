# my osu! stuff

My osu! skin and the OBS overlays I use for my videos. Everything is free to use.

YouTube: [@jasqwerosu](https://www.youtube.com/@jasqwerosu)

## Skin: Jasqwer Neon City v2.1

A neon city version of the BTMC Freedom Dive skin, for osu! stable, with a little sign robot instead of the planet.

![Song select](images/skin-song-select.jpg)
![Results](images/skin-results.jpg)
![Mods](images/skin-mods.jpg)
![Pause](images/skin-pause.jpg)

**Install**

1. Download [Jasqwer Neon City v2.1.osk](skin/Jasqwer%20Neon%20City%20v2.1.osk) (click the file, then the download button).
2. Double-click it.
3. In osu!, go to Options, Skin, and pick **Jasqwer Neon City v2.1**.

The skin's own main menu background only shows with osu!supporter.

## OBS overlays (v1.6)

Live overlays for [tosu](https://github.com/tosuapp/tosu): combo, pp, accuracy, map info, keys and hit error bar.

**PC, 1920x1080**

![PC overlay](images/overlay-pc.jpg)

**Shorts, 1080x1920**

![Shorts overlay](images/overlay-shorts.jpg)

**Install**

1. Download [Jasqwer overlays v1.6.zip](overlays/Jasqwer%20overlays%20v1.6.zip) and unzip it.
2. Put both folders into the `static` folder inside your tosu folder.
3. Start tosu and osu!.
4. In OBS, add a Browser source with one of these links:

| Overlay | Link | Size |
|---|---|---|
| PC | `http://127.0.0.1:24050/Jasqwer%20PC%20by%20Jasqwer/` | 1920 x 1080 |
| Shorts | `http://127.0.0.1:24050/Jasqwer%20Shorts%20by%20Jasqwer/` | 1080 x 1920 |

Add `?demo=1` to the end of a link to see it move without playing. The title text and the hand cam window can be changed in tosu's settings page. My name is written in `index.html`, so change it there if you want your own.

## Credits

- The skin is based on the BTMC Freedom Dive skin by BTMC / JesusOmega / MyniMyxii / Tofumang / Kazu. The hitsounds, cursor, circles, sliders, numbers and music are theirs.
- Fonts in the overlays: Tilt Neon, Varela Round and Anton (SIL Open Font License, see `overlays/font-licenses`).
- If you made something in here and want it credited differently or removed, open an issue.
