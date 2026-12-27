# Pulse

Buttons with a pulse. An animated UI kit written in [Blood](https://github.com/anomalyco/blood), for React apps on the web and for Blood apps with a window of their own.

![The Pulse website: a red creature hangs over the film](docs/media/hero.jpg)

A button that bends space until you let go. A switch where the moon slides over the sun. A code field where every digit lands with a thud. They are real controls underneath, so they work with a keyboard and hold still for people who ask for less motion.

[Watch the film](https://github.com/Ash20pk/pulse-blood/releases/tag/film-1) (1:12, with sound)

## Use it in React

27 pieces, as React components.

```sh
npm install pulse-blood-ui
```

```tsx
import { VoltButton } from "pulse-blood-ui/react"

export default function Page() {
  return <VoltButton onPress={() => console.log("saved")}>Save</VoltButton>
}
```

It needs React 18 or later. We build and test it in [Vessel](https://vesseljs.com). [All 27 components and their options](docs/react.md).

![Buttons](docs/media/buttons.jpg)

## Use it in a Blood app

219 pieces, copied into your project so you own the code.

```sh
git clone https://github.com/Ash20pk/pulse-blood
cd pulse-blood && ./setup.sh
cd blood
./pulse list
./pulse add volt tog --to ~/my-app
```

[Putting them in a window](docs/blood.md). To see all of them move, run `./blood run --release pulse.gallery.main`.

| Page | Pieces | Page | Pieces |
|---|---|---|---|
| Buttons | 24 | Dialogs and overlays | 11 |
| Inputs | 12 | Notifications | 10 |
| Toggles and choices | 14 | Loaders and progress | 11 |
| Sliders and pickers | 11 | Text effects | 13 |
| Forms | 7 | Avatars, badges and tags | 10 |
| Cards | 11 | Accordions and content | 10 |
| Lists and tables | 8 | Media | 8 |
| Charts | 11 | Chat and voice | 10 |
| Navigation | 13 | Heroes and backgrounds | 8 |
| Menus and commands | 9 | Website sections | 8 |

![Charts](docs/media/charts.jpg)

## Good to know

- **It is young.** Blood is at 0.0.24 and Pulse is pinned to that version.
- **Tested in** Chrome, Firefox and WebKit (Safari's engine) on a Mac. Not tested yet: real phones, screen readers, Next.js. Reports are very welcome.
- **Size.** The first piece on a page brings a shared core and font of about 71 KB. Most pieces after that add 3 to 4 KB.
- **Browsers.** It needs WebGL2, WebAssembly and `DecompressionStream`, which every current browser has. Without WebGL, plain controls show and still work.

## Help out

192 pieces are still waiting to be brought to React, and that is a good first contribution. Start with [CONTRIBUTING.md](CONTRIBUTING.md).

- [How it works](docs/how-it-works.md)
- [Writing a piece](docs/writing-a-piece.md)
- [Bringing a piece to React](docs/bringing-a-piece-to-react.md)

## Licence

[MIT](LICENSE). The Geist typeface is under the [SIL Open Font License](blood/fonts/OFL.txt), and so is the poster lettering on the website, cut from Archivo. Film music: "Guess Who" and "MTA" by Kevin MacLeod ([incompetech.com](https://incompetech.com)), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), edited with added drums.
