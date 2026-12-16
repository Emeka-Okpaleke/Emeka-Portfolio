# Olisemeka Okpaleke, portfolio

My personal site. Instead of only describing my work, it lets visitors try small versions of it.

![Opening section](media/preview.jpg)

## What's inside

| Section | What it does |
| --- | --- |
| Splash | Many versions of my name merge into the one on the page. Plays once per visit and any input skips it. |
| EnvisionIt | 1,000 made-up items merge as you change the similarity threshold. Go too low and different items merge by mistake. |
| Inkreel | Real videos made with [Inkreel](https://getinkreel.com), loaded only when played. |
| AuditClip | Real results from the app, plus a drawing of how the crop follows the speaker. |
| Arena | A 3D seat picker in Three.js, loaded only when opened. |
| Experience | A career line that draws itself as you scroll, with a plain list view. |

## How it's built

Plain HTML, CSS and JavaScript modules. There is no framework and no build step, because the page is static and should open fast on a phone: about 0.3 MB before anything is played or opened.

- `index.html` and `styles.css`: content and design
- `js/`: one module per section, with shared helpers in `util.js`
- `arena/`: the 3D seat picker, with its own copy of Three.js
- `media/`: videos and screenshots

Visitors who have reduced motion turned on get a still version with the same content.

## Run it

```bash
npx serve .
```

## Deploy

Vercel serves the files as they are. `vercel.json` turns off the install and build steps.

## Credits

[Archivo](https://fonts.google.com/specimen/Archivo) (SIL Open Font License) and [Three.js](https://threejs.org) (MIT).
