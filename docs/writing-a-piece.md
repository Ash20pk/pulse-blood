# Writing a piece

A piece is one struct in one file. It keeps its own springs and sparks, and once per frame it reads the input and paints itself.

```blood
namespace pulse.toggles

/// Liquid switch: the knob stretches across, then snaps together.
pub struct Tog { pub on: bool = false, a: pulse.Spring = pulse.Spring {}, b: pulse.Spring = pulse.Spring {} }

impl pulse.Piece for Tog {
    fn frame(mut s: Tog, mut p: pulse.Pen, f: pulse.Frame) -> pulse.Out {
        let hit = f.click && f.hit(136.0, 72.0)
        if hit || f.cue { s.on = !s.on }
        let to: f32 = if s.on { 32.0 } else { -32.0 }
        let a = s.a.go(f, to, 330.0, 21.0)
        let b = s.b.go(f, to, 90.0, 13.0)
        let u = pulse.unit((a + 32.0) / 64.0)
        p.box(f.cx - 66.0, f.cy - 34.0, 132.0, 68.0, 34.0, pulse.mix(pulse.hex(0x2a2430), p.theme.accent, u))
        p.link(pulse.pt(f.cx + a, f.cy), pulse.pt(f.cx + b, f.cy), 26.0, pulse.hex(0xffffff))
        if hit { pulse.Out.On { on: s.on } } else { .Idle }
    }
}
```

## Rules

1. Every field has a default, so `Tog {}` works. Fields an app should set are `pub`: labels, items, the current value, colours that carry meaning.
2. Brand colours come from `p.theme` (`accent`, `bright`, `glow`, `good`, `text`, `muted`, `raised`, `quiet`, `card`). Colours that belong to the drawing itself can be literals.
3. It works with a mouse and with a keyboard. Space and Enter arrive as a click in the middle, with `f.key` set. Anything with several choices also takes the arrow keys. Anything dragged also takes Left and Right.
4. It works with reduced motion. Springs land at once when `f.still` is set and `Burst.boom` does nothing. Timed scenes must jump to the end, never get stuck half way. Drift driven by `f.t` stops by itself, because `f.t` is held still.
5. It shows itself off only on `f.cue` (once every 1.5 seconds, counted by `f.beat`) or while `f.demo()` is true. In an app both are always false.
6. It answers what the app needs to know: `Fired`, `On`, `Value` or `Pick`, and only when a person did it, never for the demo.
7. No allocation per frame where it can be helped. Keep vectors in the struct and `truncate` or `clear` them. Never build a `Vec` inside a loop.
8. Chance comes from a `pulse.Dice` held in the struct, so a piece looks the same in every test.
9. Helpers several pieces on a page share go in that folder's `shared.blood`. Private helper names are shared by the whole folder, so give them a name that says what they do.
10. Never read past a list the app can change: guard with its length, and handle it being empty.

## Colour and light

Blending happens in linear light, so a translucent light colour over a dark one looks stronger than the same number in a browser. When porting from CSS or canvas, start at about 0.6 of the original opacity for white and pale overlays. Set `p.add = true` for light that adds up (sparks crossing, neon), and set it back after.

There is no blur. Use `p.glow` (round), `p.haze` (stretched), `p.shadow` (rounded boxes) and `p.halo` (any smooth path) instead.

## Drawing order and cost

Paint order is call order. `p.save()` and `p.restore()` must balance. A clip made from a rounded box or a circle is cheap; a clip made from text or a dented path costs one test per triangle per part, so put little inside it. Keep a piece under about 12,000 triangles.

## Adding it to the gallery

Add a line to `blood/pieces.tsv` (page, file, struct, name, hint, `wide` or `-`), then run `./pulse index` in the `blood` folder.

Keep helpers that two pieces share in `shared.blood`, never inside another piece's file. `pulse add` copies one piece at a time, so a helper in a neighbour's file goes missing. `examples/check.sh yourpiece` checks this.
