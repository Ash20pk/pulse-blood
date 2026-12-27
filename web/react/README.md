# pulse-blood-ui

Animated buttons, switches, charts and loaders for React, written in [Blood](https://github.com/anomalyco/blood).

![Buttons from Pulse](https://raw.githubusercontent.com/Ash20pk/pulse-blood/main/docs/media/buttons.jpg)

```sh
npm install pulse-blood-ui
```

```tsx
import { VoltButton, DayNightSwitch } from "pulse-blood-ui/react"

<VoltButton onPress={save}>Save</VoltButton>
<DayNightSwitch label="Night mode" defaultOn />
```

27 components. They are real controls underneath, so keyboards and forms work, and they hold still for people who ask for less motion. The first piece on a page brings about 71 KB, most others add 3 to 4 KB.

[Every component and its options](https://github.com/Ash20pk/pulse-blood/blob/main/docs/react.md) | [Source, and how to help](https://github.com/Ash20pk/pulse-blood)

MIT. Contains the Geist typeface (SIL Open Font License) and parts of Blood (MIT); see THIRD-PARTY-NOTICES.md.
