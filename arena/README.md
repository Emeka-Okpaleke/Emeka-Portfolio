# Arena seat view

A 3D ticketing demo. Choose a section, step in, and see the court from the seat you would be buying.

![View from a seat](preview.jpg)

## What you can do

- Hover over a section to light it, then click to move closer
- Pick a seat to see the court from it, and drag to look around
- Jump to any section from the menu, which also works with a keyboard

The venue, sections and prices are samples.

## How it's built

Plain JavaScript and [Three.js](https://threejs.org) 0.170, with no build step. The whole arena is generated in code, and the seats are drawn with instancing so that thousands of them stay fast.

- `index.html`: page and controls
- `arena.js`: geometry, camera moves and seat picking
- `arena.css`: interface styles
- `vendor/`: Three.js and its MIT licence

## Run it

```bash
npx serve .
```
