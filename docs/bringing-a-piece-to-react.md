# Bringing a piece to React

192 pieces have no React component yet. Here is what one takes, using `buttons/flood` as the example.

First run `./setup.sh web` and `cd web && npm ci && npm run build`, to see that everything builds before you change anything.

1. **List it.** Add a line to `web/blood/pieces.txt`: a short name and its type.

   ```
   flood pulse.buttons.Flood
   ```

2. **Say what can be set.** Add a `Knobs` block to `web/blood/knobs.blood`. `words` sets text, `numbers` sets values, and `state` returns up to two numbers for the page to read back.

   ```blood
   impl pulse.web.Knobs for pulse.buttons.Flood {
       fn words(mut s: pulse.buttons.Flood, at: u32, text: str) { s.label = text.clone() }
       fn numbers(mut s: pulse.buttons.Flood, what: u32, v: [f32]) {}
       fn state(s: pulse.buttons.Flood) -> (f32, f32) { (0.0, 0.0) }
   }
   ```

3. **Write the component** in `web/react/src/index.tsx`. Start from the closest one there. A button is one line once it uses `Press`, and a switch once it uses `Toggle`. Add a line above it that says what it does.

4. **Show it.** Add it to `web/demo/app/page.tsx`. Then add an example in `web/site/app/examples` and a line in `web/site/tools/gallery.json`.

5. **Test it.** Add what a person would do with it to `web/tests/walk.py`, with a mouse and with the keyboard. Both `walk.py` and `site.py` wait for 27 pictures, so raise that number.

6. **Document it** in `docs/react.md`.

Before you open a pull request, check that it:

- works with only a keyboard
- lands at once when reduced motion is on
- reads well on a white page as well as a dark one
- stops drawing when nothing moves
