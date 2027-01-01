# Changelog

## Unreleased

- React: no more thin lines past sharp corners. They showed above full bars in `LiquidBars`, and as stray dots around letters in most pieces.

## 0.1.2

- Pulse is on Blood 0.0.30. If you copied pieces into a Blood app, add `Dep { name: "ui.tokens", source: .Blood }` to its `package.blood` when you move. On a Mac, Blood now needs Apple Clang 17 or newer.
- React: smaller downloads. The first piece on a page brings about 69 KB instead of 71, and most pieces after that add 2 to 3 KB instead of 3 to 4.
- React: if the Blood module ever crashes, the pieces on the page fall back to their plain controls and keep working.

## 0.1.1

- `LiquidBars` now writes each bar's label under it. Before, only screen readers got them.
- Tested in Next.js: 16 with Turbopack and with webpack, and 14 with React 18. The guide has a short section on it, and on content security policies.
- The README and package page now describe the whole kit, with a picture of every category in `docs/pieces.md`.

## 0.1.0

The first release.

- 219 pieces in 20 categories for Blood apps, from forms, charts and tables to navigation, dialogs, chat and website sections. The `pulse add` command copies them into a project.
- 27 of them as React components: five charts, five number and code inputs, four switches, two choices, two loaders, two text pieces and seven buttons.
