# pulse-blood-ui

The React side of [Pulse](https://github.com/Ash20pk/pulse-blood), a complete animated UI kit written in [Blood](https://github.com/anomalyco/blood). 27 components so far: charts, sliders, inputs, switches, tabs, buttons, loaders and text. The full kit has [219 pieces](https://github.com/Ash20pk/pulse-blood/blob/main/docs/pieces.md) for Blood apps, and more are coming to React.

![Charts from Pulse](https://raw.githubusercontent.com/Ash20pk/pulse-blood/main/docs/media/charts.jpg)

```sh
npm install pulse-blood-ui
```

```tsx
import { LiquidBars, ElasticSlider, DayNightSwitch } from "pulse-blood-ui/react"

<LiquidBars title="Sales" data={[{ label: "Jan", value: 42 }, { label: "Feb", value: 66 }]} max={100} />
<ElasticSlider label="Volume" defaultValue={40} />
<DayNightSwitch label="Night mode" defaultOn />
```

They are real controls underneath, so keyboards and forms work, and they hold still for people who ask for less motion. The first piece on a page brings about 69 KB, most others add 2 to 3 KB.

It needs React 18 or later, and works in Vessel and Next.js. In Next.js, server components can use it directly.

[Every component and its options](https://github.com/Ash20pk/pulse-blood/blob/main/docs/react.md) | [Source, and how to help](https://github.com/Ash20pk/pulse-blood)

MIT. Contains the Geist typeface (SIL Open Font License) and parts of Blood (MIT); see THIRD-PARTY-NOTICES.md.
