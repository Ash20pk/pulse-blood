# Everything in the kit

219 pieces on 20 pages. All of them work in Blood apps. The last column names the 27 that are also React components.

Copy any of them into your project by its short name, for example `./pulse add tab ccard candle --to ~/my-app`. [How that works](blood.md).

[Buttons](#buttons) | [Inputs](#inputs) | [Toggles and choices](#toggles-and-choices) | [Sliders and pickers](#sliders-and-pickers) | [Forms](#forms) | [Cards](#cards) | [Lists and tables](#lists-and-tables) | [Charts](#charts) | [Navigation](#navigation) | [Menus and commands](#menus-and-commands) | [Dialogs and overlays](#dialogs-and-overlays) | [Notifications](#notifications) | [Loaders and progress](#loaders-and-progress) | [Text effects](#text-effects) | [Avatars, badges and tags](#avatars-badges-and-tags) | [Accordions and content](#accordions-and-content) | [Media](#media) | [Chat and voice](#chat-and-voice) | [Heroes and backgrounds](#heroes-and-backgrounds) | [Website sections](#website-sections)

## Buttons

![Buttons: all 24 pieces](media/kit/buttons.jpg)

| Piece | Short name | What it does | In React |
|---|---|---|---|
| Flood | `flood` | Liquid enters where you do | [`FloodButton`](react.md) |
| Magnet | `magnet` | It leans toward you | [`MagnetButton`](react.md) |
| Shatter | `shatter` | Click to break it |  |
| Paper plane | `plane` | Click to send it |  |
| Black hole | `hole` | Hold, then let go | [`BlackHoleButton`](react.md) |
| Slide to pay | `slide` | Drag it across | [`SlideButton`](react.md) |
| Jelly | `jelly` | Poke it |  |
| Gravity download | `load` | The arrow has weight |  |
| High voltage | `volt` | Touch it to draw the current | [`VoltButton`](react.md) |
| Lit fuse | `fuse` | Click to light it |  |
| Play and pause | `playb` | The shape never breaks |  |
| Touch to verify | `scan` | Press and hold |  |
| Cell division | `split` | One button becomes two |  |
| Shape shifter | `pay` | Button, loader, done | [`MorphButton`](react.md) |
| Heartburst | `love` | Tap it a lot |  |
| Hold to launch | `burst` | Fills with liquid, then bursts | [`HoldButton`](react.md) |
| Zipper | `zip` | Run along it to open |  |
| Domino | `domino` | The label tumbles over |  |
| Comet border | `comet` | It speeds up near you |  |
| Ink drop | `ink` | Recolours the room |  |
| Real key | `key` | It has weight |  |
| Letter roll | `roll` | Every letter has its own spring |  |
| Living glass | `glass` | Light bends behind it |  |
| Glitch | `glitch` | Signal lost on hover |  |

## Inputs

![Inputs: all 12 pieces](media/kit/inputs.jpg)

| Piece | Short name | What it does | In React |
|---|---|---|---|
| Aurora prompt | `askf` | It wakes up when you do |  |
| Leaping label | `float` | Letters jump aside |  |
| Living email | `mailf` | The border reads along |  |
| Rising note | `area` | It fills as you write |  |
| Password strength | `pass` | Fills as it gets safer |  |
| Spark field | `spark` | Type and it throws sparks |  |
| Popping chips | `chips` | Type a word and press Enter. Click a chip to pop it |  |
| Sonar search | `seek` | Click the icon |  |
| Voice field | `mic` | Tap to talk |  |
| Echo field | `echo` | Your words leave a trail |  |
| Code entry | `otp` | Each digit lands with a thud | [`CodeInput`](react.md) |
| Upload vortex | `drop` | Click to feed it |  |

## Toggles and choices

![Toggles and choices: all 14 pieces](media/kit/toggles.jpg)

| Piece | Short name | What it does | In React |
|---|---|---|---|
| Day and night | `sun` | The moon slides over the sun | [`DayNightSwitch`](react.md) |
| Liquid switch | `tog` | It stretches, then snaps | [`LiquidSwitch`](react.md) |
| Breaker | `lever` | Throw it and the lamp wakes |  |
| Orbit radio | `orad` | The dot leaps between options | [`OrbitRadio`](react.md) |
| Ink checkbox | `inkb` | The ink floods in, then ticks | [`InkCheckbox`](react.md) |
| Watchful eye | `eye` | It looks back |  |
| Padlock | `lock` | The shackle has a spring |  |
| Mode ribbon | `fader` | It twists through every state |  |
| Power core | `power` | Press to bring it alive |  |
| Seesaw choice | `tilt` | The ball rolls to your pick |  |
| Drop rating | `rate` | Fills drop by drop |  |
| Pull cord | `cord` | Tug it for light |  |
| Sound toggle | `mute` | The waves snap flat |  |
| Splash checklist | `check` | Tick them off |  |

## Sliders and pickers

![Sliders and pickers: all 11 pieces](media/kit/pickers.jpg)

| Piece | Short name | What it does | In React |
|---|---|---|---|
| Elastic slider | `bend` | The track gives way | [`ElasticSlider`](react.md) |
| Dial | `dial` | Drag sideways to turn | [`Dial`](react.md) |
| Membrane range | `range` | Two thumbs, one skin | [`RangeSlider`](react.md) |
| Mood slider | `mood` | From bad day to best day |  |
| Colour ring | `hue` | Drag for a new blood type |  |
| Gravity pad | `pad` | One drag, two values |  |
| Sweep clock | `clock` | Drag around the hour |  |
| Rolling stepper | `count` | Digits spin like a counter | [`Stepper`](react.md) |
| Ripple calendar | `dates` | The month feels your pick |  |
| Momentum wheel | `wheel` | Drag it or use the arrows |  |
| Shape the sound | `eq` | Paint across the bars |  |

## Forms

![Forms: all 7 pieces](media/kit/forms.jpg)

| Piece | Short name | What it does | In React |
|---|---|---|---|
| Card that fills itself in | `ccard` | Type and it writes. The code field flips it over |  |
| Shy sign-in | `owl` | It reads along, and covers its eyes for the password |  |
| Living signature | `sign` | Sign with your pointer, the ink pools and dries |  |
| Seat picker | `seats` | Your row feels you sit down |  |
| Prove you are human | `puzz` | Slide the piece home |  |
| Type to delete | `delt` | Every letter cracks it further |  |
| Parcel tracker | `ship` | It rides through every stop |  |

## Cards

![Cards: all 11 pieces](media/kit/cards.jpg)

| Piece | Short name | What it does | In React |
|---|---|---|---|
| Foil card | `foil` | Tilt it to catch the light |  |
| Tear-off ticket | `ticket` | Click to tear it |  |
| Card to screen | `open` | One piece, two sizes |  |
| Throw stack | `throw` | Fling the top card away |  |
| Edge light | `edge` | Borders glow near your pointer |  |
| X-ray card | `xray` | See the build underneath |  |
| Cube card | `cube` | Four cards in one |  |
| Melting card | `melt` | It drips while you hover |  |
| Depth card | `deep` | A small world behind glass |  |
| Card fan | `hand` | Click the deck |  |
| Flip card | `flip` | It turns with a spring |  |

## Lists and tables

![Lists and tables: all 8 pieces](media/kit/lists.jpg)

| Piece | Short name | What it does | In React |
|---|---|---|---|
| Flying table | `sortr` | Click a column and every row finds its place |  |
| Weighty list | `dragl` | Drag a row, the rest make way |  |
| Swipe to delete | `swipe` | Liquid gives, then goes |  |
| Fisheye rows | `lensr` | The row under your pointer grows |  |
| Living file tree | `tree` | Open one, watch it grow |  |
| Leaderboard race | `race` | They overtake live |  |
| Tossed cards | `kanban` | Click a card to throw it to the next column |  |
| Charged timeline | `times` | Energy jumps between moments |  |

## Charts

![Charts: all 11 pieces](media/kit/charts.jpg)

| Piece | Short name | What it does | In React |
|---|---|---|---|
| Data terrain | `terra` | Your pointer raises the ground |  |
| Breathing donut | `donut` | Slices step forward | [`Donut`](react.md) |
| Liquid gauge | `orb` | Click to refill | [`LiquidGauge`](react.md) |
| Live candles | `candle` | Prices arrive while you watch | [`LiveCandles`](react.md) |
| Liquid bars | `slosh` | Swipe across to make them slosh | [`LiquidBars`](react.md) |
| Signal globe | `globe` | Drag to spin it | [`SignalGlobe`](react.md) |
| Skill web | `radarc` | The shape has skin, not lines |  |
| Elastic chart | `rope` | Pull the line, let it ring |  |
| Heat calendar | `heat` | Warm a year with your hand |  |
| Bubble pack | `bubblec` | Shove them around |  |
| Needle gauge | `gauge` | Click for a new reading |  |

## Navigation

![Navigation: all 13 pieces](media/kit/navigation.jpg)

| Piece | Short name | What it does | In React |
|---|---|---|---|
| Liquid tab bar | `tab` | The bar catches the drop |  |
| Stretch tabs | `pill` | The pill pulls itself across | [`StretchTabs`](react.md) |
| Elastic breadcrumbs | `crumb` | They make room |  |
| Magnetic dock | `dock` | Slide across the icons |  |
| Constellation menu | `stars` | Pages drift, links hold them together |  |
| Flow sidebar | `side` | The marker pours itself down |  |
| Shrinking header | `header` | Scroll the page inside |  |
| Elastic drawer | `drawer` | The edge overshoots |  |
| Tide bar | `foota` | The active tab rides the wave |  |
| Leaping dots | `page` | It jumps to the next page |  |
| Page peel | `peel` | Lift the corner, click to turn |  |
| Scroll river | `river` | Reading progress that flows |  |
| Current stepper | `step` | Energy races to the next step |  |

## Menus and commands

![Menus and commands: all 9 pieces](media/kit/menus.jpg)

| Piece | Short name | What it does | In React |
|---|---|---|---|
| Orbit menu | `orbit` | Click a planet to bring it forward |  |
| Liquid menu | `drops` | It splits like a droplet |  |
| Radial menu | `radial` | Slices reach for your pointer |  |
| Unfurling select | `unfurl` | Opens like a folded map |  |
| Spotlight commands | `cmd` | The light follows you |  |
| Tag sphere | `sphere` | Spin a whole menu |  |
| Melting filters | `filt` | Chosen filters pool together |  |
| Rubber list | `rubber` | Items bulge under your pointer |  |
| Letter wave | `az` | Slide down the alphabet |  |

## Dialogs and overlays

![Dialogs and overlays: all 11 pieces](media/kit/dialogs.jpg)

| Piece | Short name | What it does | In React |
|---|---|---|---|
| Portal dialog | `portal` | It tears open from the button |  |
| Unscrew to dismiss | `knob` | Click to take it off |  |
| Balloon popover | `balloon` | Click to pop it |  |
| Curtain dialog | `drape` | For the big reveal |  |
| Elastic sheet | `sheet` | Pull it up, or tap |  |
| Dripping tooltip | `drip` | A drop breaks free |  |
| Spotlight tour | `tour` | The light walks you through |  |
| Honest cookie | `cookie` | Every click takes a bite |  |
| Tug of war | `confirm2` | Yes and no pull on each other |  |
| Frosted lightbox | `frost` | Wipe the glass with your pointer |  |
| Warp transition | `warp` | Between any two screens |  |

## Notifications

![Notifications: all 10 pieces](media/kit/alerts.jpg)

| Piece | Short name | What it does | In React |
|---|---|---|---|
| Dust toasts | `toast` | Click one and it turns to dust |  |
| Ringing bell | `bell` | Click to ring it |  |
| Sticky badge | `badge` | Drag it until it snaps |  |
| Status beacon | `beacon` | Each state has a rhythm |  |
| Seismic alert | `quake` | The needle jumps when something breaks |  |
| Ribbon banner | `strip` | Announcements that wave |  |
| Burning undo | `undo` | The fuse is your time left |  |
| Notification pile | `pile` | Open the pile with a click |  |
| Morphing island | `isle` | One shape, many states |  |
| Rising bubbles | `bubs` | Pop them to clear |  |

## Loaders and progress

![Loaders and progress: all 11 pieces](media/kit/loaders.jpg)

| Piece | Short name | What it does | In React |
|---|---|---|---|
| Pulse loader | `ecg` | For anything still working | [`PulseLoader`](react.md) |
| Newton loader | `newton` | Energy in, energy out |  |
| Boiling percent | `boil` | The number fills itself |  |
| Merging drops | `metab` | They meet, melt and part |  |
| Falling time | `hourg` | It turns itself over |  |
| Helix loader | `helix` | For the long waits |  |
| Molten bar | `molten` | White hot at the tip | [`MoltenProgress`](react.md) |
| Atom loader | `atom` | Three orbits, one core |  |
| Scanning skeleton | `skel` | Content appears under the beam |  |
| Tumbling block | `tumbl` | It walks while you wait |  |
| Particle success | `done` | A tick made of sparks |  |

## Text effects

![Text effects: all 13 pieces](media/kit/text.jpg)

| Piece | Short name | What it does | In React |
|---|---|---|---|
| Filling headline | `fillt` | Words with a tide inside |  |
| Split-flap | `flap` | Every letter clatters into place | [`SplitFlap`](react.md) |
| Tall letters | `tall` | They stretch up to meet you |  |
| Highlighter | `mark` | It underlines what matters |  |
| Live total | `tickr` | Every digit has weight | [`LiveTotal`](react.md) |
| Echo headline | `stackt` | Layers that follow with a delay |  |
| Speed marquee | `marq` | Push it and it leans into the wind |  |
| Word by word | `blurw` | Each word comes into focus |  |
| Typewriter | `hammer` | Each key hits the page |  |
| Decoding text and light borders | `code` | For headlines and key actions |  |
| Spinning seal text | `ringt` | Faster up close |  |
| Liquid chrome | `chrome` | Metal that will not sit still |  |
| Neon sign | `neon` | Click to flick the switch |  |

## Avatars, badges and tags

![Avatars, badges and tags: all 10 pieces](media/kit/avatars.jpg)

| Piece | Short name | What it does | In React |
|---|---|---|---|
| Story rings | `story` | Tap one and it spins open |  |
| Elastic crowd | `crowd` | It fans out for you |  |
| Verified seal | `verif` | Tap to stamp it |  |
| Level crest | `level` | Tap for experience |  |
| Tag pile | `tags` | Real weight. Click to pour them again |  |
| Live presence | `pres` | Everyone in the room, moving |  |
| Magnetic avatars | `cluster` | Push the crowd around |  |
| Living avatar | `blob` | It never holds the same shape |  |
| Streak flame | `flame` | Tap to keep it alive |  |
| Swinging price tag | `swing` | Flick it |  |

## Accordions and content

![Accordions and content: all 10 pieces](media/kit/content.jpg)

| Piece | Short name | What it does | In React |
|---|---|---|---|
| Liquid accordion | `liqacc` | They squeeze apart |  |
| Paper accordion | `fold` | It folds like a letter |  |
| Living code | `codeb` | It types itself, then lights the line that matters |  |
| Dissolving read more | `more` | It forms from dust |  |
| Plucked dividers | `harp` | Run through them |  |
| Shortcut keys | `keys` | They really travel |  |
| Empty state | `empty` | The box is lonely. Tap it |  |
| Growing steps | `steps2` | Each step builds on the last |  |
| Sliding panels | `tabsc` | Tabs pull content |  |
| Peeling note | `note2` | Click to stick it down |  |

## Media

![Media: all 8 pieces](media/kit/media.jpg)

| Piece | Short name | What it does | In React |
|---|---|---|---|
| Cover flow | `cover` | Slide through, the middle one steps out |  |
| Before and after | `ba` | A liquid edge between two moments |  |
| Liquid lens | `lensz` | Glass that magnifies |  |
| Audio scrubber | `audio` | The wave swells at the playhead |  |
| Vinyl player | `vinyl` | Lift the arm to play |  |
| Pixel reveal | `pix` | Detail arrives in waves |  |
| Rippling photo | `ripp` | Touch the water |  |
| Film strip | `tape` | Drag the reel, it keeps rolling |  |

## Chat and voice

![Chat and voice: all 10 pieces](media/kit/chat.jpg)

| Piece | Short name | What it does | In React |
|---|---|---|---|
| Thinking stream | `think` | Words condense out of thought |  |
| Typing blob | `typing` | Three dots become a message |  |
| Voice orb | `voice` | Tap to wake it | [`VoiceOrb`](react.md) |
| Bouncing messages | `bubb` | New ones push up |  |
| Reaction fountain | `react` | Let a feeling fly |  |
| Launching composer | `compose` | Type, send, and watch it become a bubble |  |
| Voice note | `vnote` | Hold the wave in your hand |  |
| Living call | `calls` | Whoever speaks gets the room |  |
| Read receipts | `ticks` | Sent, delivered, seen |  |
| Live translation | `trans` | Words swap live |  |

## Heroes and backgrounds

![Heroes and backgrounds: all 8 pieces](media/kit/heroes.jpg)

| Piece | Short name | What it does | In React |
|---|---|---|---|
| Particle type | `word` | Push it. Click to blow it apart |  |
| Shockwave field | `field` | Click anywhere |  |
| Silk ribbons | `silk` | They part around your pointer |  |
| Torch reveal | `torch` | Sweep the light across the headline |  |
| Falling headline | `tumble` | Kick the letters. Click to drop them again |  |
| Meteor shower | `meteor` | They bend toward you |  |
| Ripple tunnel | `rings` | Depth that follows you |  |
| Pulse horizon | `grid3` | A road that beats like a heart |  |

## Website sections

![Website sections: all 8 pieces](media/kit/sections.jpg)

| Piece | Short name | What it does | In React |
|---|---|---|---|
| Pricing that weighs up | `price` | Flip the switch, the digits roll |  |
| Breathing bento | `bento` | Tiles make room for the one you want |  |
| Testimonial orbit | `quotes` | Voices circle, one steps forward |  |
| Logo wall | `logos` | A wave turns every tile over |  |
| Converging call to action | `cta` | Every line leads to the button |  |
| Flying newsletter | `news` | Your address leaves in an envelope |  |
| Rolling stats | `stats` | Numbers land like dice |  |
| Rising footer | `foot` | The page ends in a tide |  |
