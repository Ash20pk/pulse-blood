# Pulse for React

```sh
npm install pulse-blood-ui
```

```tsx
import { DayNightSwitch } from "pulse-blood-ui/react"
```

Every component is a client component and needs React 18 or later. On the server it renders the real control underneath, and the drawing starts in the browser.

## In Next.js

Install it and import it. There is nothing to configure, and the package marks itself as client code, so a server component can use it directly:

```tsx
// app/page.tsx
import { LiquidBars } from "pulse-blood-ui/react"

export default async function Page() {
  const data = await getSales()
  return <LiquidBars title="Sales" data={data} />
}
```

A server component can't pass functions, so anything with `onChange` or `onPress` goes in a file that starts with `"use client"`. That is a Next.js rule for every library.

Tested with Next.js 16 (Turbopack and webpack) and Next.js 14 with React 18, using the app router.

## Content security policy

If your site sends a `Content-Security-Policy` with a `script-src`, add `'wasm-unsafe-eval'` to it. It allows WebAssembly and nothing else. Without it, people get the plain controls, which still work.

## Options every component takes

| Option | What it does |
|---|---|
| `width`, `height` | Size in points. The piece keeps its own proportions inside. |
| `scale` | Makes the whole piece larger or smaller. |
| `look` | Colours, as any CSS colour. Words that sit on the page turn dark by themselves on a light page. |
| `demo` | Plays by itself until someone touches it. For showcases. |
| `className`, `style` | As usual. |

Controls with a value work both ways, like a normal React input. Give `value` (or `on`, or `selected`) to control it yourself, or `defaultValue` (`defaultOn`, `defaultSelected`) and let it keep its own.

`label` is what a screen reader says. Give a `name` and the value is sent with a form.

## Buttons

All take the words as children, `onPress` and `disabled`.

| Component | What it does | Also takes |
|---|---|---|
| `FloodButton` | Liquid pours in from wherever the pointer enters | |
| `MagnetButton` | Filings turn to the pointer and the button leans after it | |
| `VoltButton` | Current crawls round the edge. Keep the label short | |
| `BlackHoleButton` | Hold to feed it. `onPress` runs on letting go | |
| `SlideButton` | Drag the knob all the way across. Enter does the whole slide | `done`, the words at the end |
| `HoldButton` | Fills while you hold, then bursts. `onPress` runs when full | `done`, `seconds` (1.1) |
| `MorphButton` | Button, then loader, then tick | Return a promise from `onPress` and it spins until that settles. If it fails, it goes back to a button |

```tsx
<MorphButton onPress={() => fetch("/pay", { method: "POST" })}>Pay $24</MorphButton>
```

`fetch` only fails when the network does, so throw on a bad status yourself if the button should go back.

## Switches

All take `on`, `defaultOn`, `onChange(on)`, `label`, `disabled` and `name`.

| Component | What it does | Also takes |
|---|---|---|
| `LiquidSwitch` | The knob stretches across, then snaps together | |
| `DayNightSwitch` | The moon slides over the sun. On means night | |
| `InkCheckbox` | Ink floods the box, then the tick is drawn | |
| `VoiceOrb` | Tap to wake it | `level` from a microphone, 0 to 1; `idle` and `awake`, its words |

## Choices

Both take `items`, `selected`, `defaultSelected`, `onSelect(index)`, `label`, `disabled` and `name`.

| Component | What it does |
|---|---|
| `OrbitRadio` | The dot leaps between choices, moons in tow. Always three items |
| `StretchTabs` | One end of the pill races ahead and pulls the other. Best with short words |

## Numbers and typing

| Component | What it does | Takes |
|---|---|---|
| `ElasticSlider` | The track gives way under the knob | `value` 0 to 100, `defaultValue`, `onChange`, `label`, `disabled`, `name` |
| `Dial` | Drag sideways to turn | the same |
| `RangeSlider` | Two thumbs in one skin | `value` as `[low, high]`, `defaultValue`, `onChange`, `max` (100), `unit`, `label`, `disabled` |
| `Stepper` | The digits spin like a counter | the slider options, `max` (999). Whole numbers from 0 |
| `CodeInput` | Six digits, each with a thud | `value`, `onChange`, `onComplete(code)`, `label`, `name`, `disabled`, `autoFocus` |

## Charts

| Component | What it does | Takes |
|---|---|---|
| `Donut` | Slices step forward as you pass | `data` as `{ label, value, color }[]`, up to eight; `label`, `selected`, `onSelect` |
| `LiveCandles` | Prices arrive while you watch | `bars` as `{ open, close, high, low }[]`, oldest first, the last 34 are shown; `label` |
| `LiquidBars` | Bars of liquid that slosh | `data` as `{ label, value }[]`, up to twelve; `title`, `highlight`, `max` |
| `LiquidGauge` | A glass that fills to your number | `value` 0 to 100, `label` |
| `SignalGlobe` | Drag to spin it. For show, the signals are not data | `label` |

## Waiting and words

| Component | What it does | Takes |
|---|---|---|
| `PulseLoader` | A heartbeat for anything still working | `label` |
| `MoltenProgress` | White hot at the tip | `value` 0 to 100, `label` |
| `LiveTotal` | Every digit has weight | `value` up to 99,999, `sign` (`$`), `label` |
| `SplitFlap` | Every letter clatters into place | The text as children, up to thirteen capitals |

A complete example of each one is in [`web/site/app/examples`](../web/site/app/examples). They are the same files the website runs.
