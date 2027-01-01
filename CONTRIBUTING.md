# Contributing

Thanks for wanting to help. Bug reports, fixes, new pieces and better docs are all welcome.

## Good places to start

- **Bring a piece to React.** 192 are waiting, and [the guide](docs/bringing-a-piece-to-react.md) lists the steps.
- **Try it somewhere we haven't**: a phone, a screen reader, Next.js, a Linux window. Tell us what broke.
- Issues marked [good first issue](https://github.com/Ash20pk/pulse-blood/labels/good%20first%20issue).

For a new piece or a bigger change, open an issue first so nobody builds the same thing twice.

## Set up

You need a Mac with Apple silicon, or Linux. The Blood compiler goes into `~/.cache/pulse-blood`, and nothing is installed system-wide. Set `PULSE_BLOOD_HOME` to keep it somewhere else.

```sh
./setup.sh                                 # the kit
cd blood
./blood --all-errors check                 # compiles
./blood test --release --timeout 300       # the tests
./blood run --release pulse.gallery.main   # the gallery, in a window
```

For the React package you also need Node 22.18 or later, Python 3, and LLVM's linker (`brew install lld` or `apt install lld`).

```sh
./setup.sh web
cd web
npm ci
npm run build
npm run demo       # every component, on http://localhost:4317
npm start          # the website, on http://localhost:4318
```

To run the browser tests:

```sh
python3 -m venv .venv && . .venv/bin/activate
pip install playwright && playwright install chrome firefox webkit
npm run demo &
python tests/walk.py http://localhost:4317/ /tmp/pulse chrome      # or firefox, webkit
python tests/plain.py http://localhost:4317/ /tmp/pulse chrome     # the same page without WebGL
```

On Linux without a graphics chip, put `xvfb-run -a` in front of the Firefox ones.

## Pull requests

1. Fork, and branch from `main`.
2. Keep it to one thing. A fix and a new piece are two pull requests.
3. Add a test when you fix a bug, if there is a way to.
4. For anything you can see, attach a short recording or a picture.
5. Add a line under "Unreleased" in `CHANGELOG.md` if people using Pulse will notice.

GitHub runs the same checks on every pull request.

Draw your own ideas. Please don't bring in artwork, characters or code you don't have the rights to. What you contribute is shared under the [MIT licence](LICENSE).

Be kind. The [code of conduct](CODE_OF_CONDUCT.md) applies everywhere here.
