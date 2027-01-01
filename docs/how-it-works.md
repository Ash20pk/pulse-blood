# How it works

```
blood/      the kit: 219 pieces, the drawing code, a gallery, the `pulse` command
web/
  blood/    the thin layer between the pieces and a web page
  react/    the npm package, pulse-blood-ui
  demo/     a plain page with all 27 components, used by the tests
  site/     the website
  tests/    tests that use the pages like a person would
examples/   a small Blood app
docs/       you are here
```

## A piece

A piece is one struct in one file. Once per frame it reads the input, moves its own springs and sparks, and paints itself with a `Pen`. The pen turns shapes, light and text into triangles. There is no browser or toolkit in there, which is why the same file runs in a window and on a web page.

## On the web

1. `web/build.sh` copies the kit, adds the web layer, and compiles all the pieces into one WebAssembly module.
2. `web/split.py` cuts that module up. Code that only one piece uses goes into that piece's file, and everything else stays in a shared core.
3. `web/react/pack.mjs` compresses the files into the JavaScript bundle, so there is nothing to host separately.

In the browser, `stage.ts` loads the core once and a small file for each kind of piece. The whole page shares one core, one pen and one animation loop. `paint.ts` draws the triangles with WebGL2 and copies each picture to its own canvas. A piece that has stopped moving, or has scrolled away, costs nothing.

`index.tsx` holds the components. Each has a real button, checkbox, slider or field under the picture. That is what the keyboard, forms and screen readers talk to.
