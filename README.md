# Pulse

A complete animated UI kit written in [Blood](https://github.com/anomalyco/blood). Forms, charts, tables, navigation, dialogs, chat, media and whole website sections: 219 pieces in 20 categories, for building real apps that feel alive.

![Pieces from across the kit: forms, charts, pricing, navigation, media, chat and more](docs/media/kit.jpg)

**[See all 219 pieces](docs/pieces.md)** | [Watch the film](https://github.com/Ash20pk/pulse-blood/releases/tag/film-1) (1:12, with sound)

## What's in it

| For | Categories | Some of what you get |
|---|---|---|
| **Forms and inputs** | [Inputs](docs/pieces.md#inputs) 12, [toggles and choices](docs/pieces.md#toggles-and-choices) 14, [sliders and pickers](docs/pieces.md#sliders-and-pickers) 11, [forms](docs/pieces.md#forms) 7, [buttons](docs/pieces.md#buttons) 24 | Card checkout, seat picker, calendar, code entry, signature |
| **Data** | [Charts](docs/pieces.md#charts) 11, [lists and tables](docs/pieces.md#lists-and-tables) 8, [cards](docs/pieces.md#cards) 11 | Live candles, heat calendar, sortable table, kanban, file tree |
| **Getting around** | [Navigation](docs/pieces.md#navigation) 13, [menus and commands](docs/pieces.md#menus-and-commands) 9 | Tab bar, sidebar, dock, breadcrumbs, command palette |
| **Feedback** | [Dialogs and overlays](docs/pieces.md#dialogs-and-overlays) 11, [notifications](docs/pieces.md#notifications) 10, [loaders and progress](docs/pieces.md#loaders-and-progress) 11 | Sheets, toasts, tooltips, guided tour, skeletons |
| **Content** | [Text effects](docs/pieces.md#text-effects) 13, [accordions and content](docs/pieces.md#accordions-and-content) 10, [media](docs/pieces.md#media) 8, [avatars, badges and tags](docs/pieces.md#avatars-badges-and-tags) 10 | Code block, tabs, audio scrubber, before and after |
| **Whole areas** | [Website sections](docs/pieces.md#website-sections) 8, [heroes and backgrounds](docs/pieces.md#heroes-and-backgrounds) 8, [chat and voice](docs/pieces.md#chat-and-voice) 10 | Pricing, testimonials, footer, message composer, calls |

Pieces move with springs, react to the pointer, and hold still for people who ask for less motion.

| | |
|---|---|
| ![Forms](docs/media/kit/forms.jpg) | ![Lists and tables](docs/media/kit/lists.jpg) |
| ![Menus and commands](docs/media/kit/menus.jpg) | ![Chat and voice](docs/media/kit/chat.jpg) |

## Two ways to use it

| | Blood apps | React apps |
|---|---|---|
| Pieces | All 219 | 27 so far, and growing |
| How | Copied into your project, so you own the code | `npm install pulse-blood-ui` |
| Guide | [docs/blood.md](docs/blood.md) | [docs/react.md](docs/react.md) |

### In a Blood app

```sh
git clone https://github.com/Ash20pk/pulse-blood
cd pulse-blood && ./setup.sh
cd blood
./pulse list
./pulse add tab ccard candle --to ~/my-app
```

To see the whole kit move, run `./blood run --release pulse.gallery.main`.

### In React

```sh
npm install pulse-blood-ui
```

```tsx
import { useState } from "react"
import { LiquidBars, StretchTabs } from "pulse-blood-ui/react"

const SALES = [{ label: "Jan", value: 42 }, { label: "Feb", value: 66 }, { label: "Mar", value: 50 }]

export default function Page() {
  const [view, setView] = useState(0)
  return <>
    <StretchTabs label="Period" items={["Day", "Week", "Month"]} selected={view} onSelect={setView} />
    <LiquidBars title="Sales" data={SALES} max={100} />
  </>
}
```

The React side has charts, sliders, a range, a dial, a stepper, a code field, switches, tabs, radios, buttons, loaders and text. They are real controls underneath, so keyboards and forms work. It needs React 18 or later, and works in [Vessel](https://vesseljs.com), where we build it, and in Next.js.

## Good to know

- **It is young.** Blood is at 0.0.30 and Pulse is pinned to that version.
- **Tested in** Chrome, Firefox and WebKit (Safari's engine) on a Mac. The React side also works in Next.js 14 and 16. Not tested yet: real phones, screen readers. Reports are very welcome.
- **Size.** The first piece on a page brings a shared core and font of about 69 KB. Most pieces after that add 2 to 3 KB.
- **Browsers.** It needs WebGL2, WebAssembly and `DecompressionStream`, which every current browser has. Without WebGL, plain controls show and still work.

## Help out

The kit is much bigger than its React side: 192 pieces are still waiting to be brought over, and that is a good first contribution. Start with [CONTRIBUTING.md](CONTRIBUTING.md).

- [How it works](docs/how-it-works.md)
- [Writing a piece](docs/writing-a-piece.md)
- [Bringing a piece to React](docs/bringing-a-piece-to-react.md)

## Licence

[MIT](LICENSE). The Geist typeface is under the [SIL Open Font License](blood/fonts/OFL.txt), and so is the poster lettering on the website, cut from Archivo. Film music: "Guess Who" and "MTA" by Kevin MacLeod ([incompetech.com](https://incompetech.com)), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), edited with added drums.
