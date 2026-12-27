// Turns the built modules and the font into small text files, then bundles the components.
import { build } from 'esbuild'
import { gzipSync } from 'node:zlib'
import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
const kit = process.env.PULSE_KIT ?? '../../blood'
mkdirSync('src/data', { recursive: true })
const put = (name, bytes) => {
  const z = gzipSync(bytes, { level: 9 })
  writeFileSync(`src/data/${name}.js`, `export default "${z.toString('base64')}"\n`)
  writeFileSync(`src/data/${name}.d.ts`, 'declare const packed: string\nexport default packed\n')
  console.log(name.padEnd(8), (z.length / 1024).toFixed(1), 'KB')
}
for (const f of readdirSync('wasm')) put(f.replace('.wasm', ''), readFileSync('wasm/' + f))
const faces = [...readFileSync(`${kit}/kit/core/geist.blood`, 'utf8').matchAll(/= r#"([^]*?)"#/g)].map(m => m[1])
if (faces.length !== 3) throw new Error('expected three faces')
put('font', Buffer.from(faces.join('') + faces.slice(0, 2).map(f => String(f.length).padStart(6, '0')).join('')))
rmSync('dist', { recursive: true, force: true })
await build({ entryPoints: ['src/index.tsx'], outdir: 'dist', bundle: true, splitting: true, format: 'esm', target: 'es2022', jsx: 'automatic', external: ['react', 'react/jsx-runtime'], minifySyntax: true, minifyWhitespace: true, banner: { js: '"use client";' } })
execFileSync('npx', ['tsc', '-p', '.'], { stdio: 'inherit' })
