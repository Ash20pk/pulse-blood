# Pulse in a Blood app

All [219 pieces](pieces.md) work here. They are copied into your project, so you can change anything. You need Blood 0.0.30, and on a Mac Apple Clang 17 or newer. Window apps are tested on macOS; Linux should work but nobody has tried it yet.

## Add pieces

From a clone of this repository:

```sh
./setup.sh                                 # once
cd blood
./pulse list buttons                       # what there is
./pulse add volt tog --to ~/my-app         # copies them to ~/my-app/pulse
```

Files you already have are left alone, so your changes are safe if you add more pieces later.

Pulse draws through Blood's own UI package. Add it to your `package.blood`:

```blood
    deps: [
        Dep { name: "ui", source: .Blood, allow_ffi: true, allow_callbacks: ["blood_ui_live_relayout_cb"] }
        Dep { name: "motion", source: .Blood }
        Dep { name: "ui.tokens", source: .Blood }
    ]
```

Then run `blood pkg lock`.

## Put them in a window

[`examples/hello/main.blood`](../examples/hello/main.blood) is a whole app with a button and a switch.

![The example app](media/hello.png)

There are four steps:

1. Hold each piece in a `pulse.Live` in your app's state.
2. Once per frame, call `step` on it. The answer says what happened: `Fired`, `On`, `Value` or `Pick`.
3. In `draw`, call `slot.show` to place it.
4. When its message comes back, pass the touch to `slot.feel`.

Settings are the public fields on `piece`, such as `s.save.piece.label = "Saved"`. Open the file in your `pulse` folder to see them.

## Colours

`Pen.new()` starts with the Pulse theme. Change `pen.theme` (`accent`, `bright`, `glow`, `text`, `muted`, `raised`, `card`, `page` and the rest in `pulse/core/theme.blood`) and every piece follows.
