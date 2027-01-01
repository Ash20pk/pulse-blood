import { useEffect, useRef, useState } from "react"
import type { CSSProperties } from "react"
import { LiquidSwitch } from "pulse-blood-ui/react"
import { Creature } from "./creature-view"
import { GALLERY } from "./gallery"
import type { Piece } from "./gallery"
import "./style.css"

const COUNT = GALLERY.reduce((n, g) => n + g.pieces.length, 0)

function Copy({ text, label }: { text: string; label: string }) {
  const [said, setSaid] = useState<"" | "Copied" | "Press Ctrl or Cmd C">("")
  const spare = useRef<HTMLTextAreaElement>(null)
  useEffect(() => {
    if (!said) return
    const id = setTimeout(() => setSaid(""), 1800)
    return () => clearTimeout(id)
  }, [said])
  return <>
    <button className="copy" type="button" aria-label={label} onClick={async () => {
      try { await navigator.clipboard.writeText(text); setSaid("Copied") }
      catch { spare.current?.select(); setSaid("Press Ctrl or Cmd C") }
    }}>{said || "Copy code"}</button>
    <span className="unseen" role="status">{said}</span>
    <textarea ref={spare} className="unseen" readOnly tabIndex={-1} aria-hidden="true" value={text} />
  </>
}

function Specimen({ piece }: { piece: Piece }) {
  const { name, line, Example, code, full } = piece
  return <article className="card" id={name} data-piece={name} style={{ "--span": piece.span } as CSSProperties}>
    <div className="stage"><Example /></div>
    <div className="about">
      <div className="name"><h3>{name}</h3><Copy text={full} label={`Copy the code for ${name}`} /></div>
      <p>{line}</p>
      <pre tabIndex={0} aria-label={`Code for ${name}`}><code>{code}</code></pre>
    </div>
  </article>
}

function Film() {
  const [on, setOn] = useState(false)
  const video = useRef<HTMLVideoElement>(null)
  return <div className="film">
    <Creature hide={on} />
    <div className="screen">
      <video ref={video} src="/pulse-film.mp4" poster="/film-cover.jpg" preload="none" playsInline controls={on} aria-label="The Pulse film" onEnded={() => { setOn(false); video.current?.load() }} />
      {on ? null : <button type="button" className="play" onClick={() => { setOn(true); video.current?.play().catch(() => {}); video.current?.focus() }}>
        <svg viewBox="0 0 40 40" aria-hidden="true"><path d="M11 6 34 20 11 34Z" /></svg>Play the film<span>1:12, with sound</span>
      </button>}
    </div>
  </div>
}

export default function Page() {
  const [paper, setPaper] = useState(false)
  return <>
    <title>Pulse, an animated UI kit</title>
    <meta name="description" content={`${COUNT} animated charts, inputs, sliders, switches, tabs and more for React. Part of Pulse, a UI kit of 219 pieces written in Blood.`} />
    <meta name="theme-color" content="#8d0b14" />
    <link rel="icon" href="/pulse.svg" />
    <link rel="preload" href="/type/poster.woff2" as="font" type="font/woff2" crossOrigin="" />
    <header className="hero">
      <nav aria-label="Main">
        <a className="mark" href="/">Pulse</a>
        <a href="#gallery">Pieces</a>
        <a href="#setup">Set up</a>
        <a href="https://github.com/Ash20pk/pulse-blood">GitHub</a>
      </nav>
      <div className="open">
        <div className="pitch">
          <h1>A UI kit with a pulse</h1>
          <p>Pulse is 219 animated pieces for whole apps, from forms and charts to navigation and chat, written in Blood. {COUNT} of them work in React today. Those are below, and they are all live, so go and poke them.</p>
          <a className="go" href="#gallery">Play with the pieces</a>
        </div>
        <Film />
      </div>
      <svg className="drips" viewBox="0 0 1600 150" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0H1600V30C1580 30 1572 44 1571 62 1569 90 1531 90 1529 62 1528 42 1516 32 1490 32H1420C1396 32 1388 46 1387 78V112C1385 146 1335 146 1333 112V74C1332 46 1322 34 1296 34H1190C1168 34 1160 42 1159 54 1156 78 1118 78 1116 54 1115 42 1104 34 1084 34H940C914 34 906 48 905 70V92C902 122 858 122 855 92V66C854 46 842 34 818 34H700C676 34 668 44 667 58 664 82 622 82 619 58 618 44 608 34 586 34H480C452 34 444 48 443 80V116C440 148 392 148 389 116V74C388 46 376 34 350 34H240C218 34 210 44 209 56 206 80 170 80 167 56 166 44 158 34 136 34H98C76 34 70 48 69 72 67 98 31 98 29 72 28 46 20 30 0 30Z" /></svg>
    </header>
    <main id="gallery" className={paper ? "paper" : undefined}>
      {GALLERY.map((g, i) => <section key={g.id} id={g.id} className={`shelf ${g.id}`}>
        <div className="wrap">
          <div className="head">
            <h2>{g.title}</h2>
            {i ? null : <div className="flip"><span>Show them on white</span><LiquidSwitch label="Show the pieces on white" on={paper} onChange={setPaper} scale={0.55} /></div>}
          </div>
          <div className="cards">{g.pieces.map(p => <Specimen key={p.name} piece={p} />)}</div>
        </div>
      </section>)}
      <section id="setup" className="shelf setup">
        <div className="wrap">
          <div className="head"><h2>Set up</h2></div>
          <ol>
            <li><h3>Start a Vessel app</h3><p>Skip this if you have one.</p><pre tabIndex={0}><code>npx create-vessel-app my-app</code></pre></li>
            <li><h3>Add Pulse</h3><p>It brings its own font and needs nothing else.</p><pre tabIndex={0}><code>npm install pulse-blood-ui</code></pre></li>
            <li><h3>Use a piece</h3><p>Paste this in, or copy any example above.</p><pre tabIndex={0}><code>{`import { VoltButton } from "pulse-blood-ui/react"\n\n<VoltButton onPress={save}>Save</VoltButton>`}</code></pre></li>
          </ol>
          <dl>
            <div><dt>Small downloads</dt><dd>The first piece on a page brings a shared core of about 69 KB. Most pieces after that add 2 to 3 KB.</dd></div>
            <div><dt>Rests when you do</dt><dd>Pieces stop drawing when nothing moves or they scroll away, and hold still for people who ask for less motion.</dd></div>
            <div><dt>Works without a mouse</dt><dd>Buttons, switches, sliders and fields are real ones underneath, so the keyboard works on all of them.</dd></div>
          </dl>
        </div>
      </section>
    </main>
    <footer>
      <div className="wrap">
        <p>Pulse is written in Blood and runs in <a href="https://vesseljs.com">Vessel</a>, as does this page. It is <a href="https://github.com/Ash20pk/pulse-blood">open source on GitHub</a>, and you can <a href="https://github.com/Ash20pk/pulse-blood/blob/main/docs/pieces.md">see all 219 pieces there</a>.</p>
        <p>Film music: “Guess Who” and “MTA” by Kevin MacLeod (<a href="https://incompetech.com">incompetech.com</a>), licensed under <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>, edited with added drums.</p>
      </div>
    </footer>
  </>
}
