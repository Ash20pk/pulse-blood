"""Writes app/gallery.ts: every example as a component and as the text people copy, so the two never differ."""
import json, os, re
here = os.path.dirname(os.path.abspath(__file__)); app = here + '/../app'
groups = json.load(open(here + '/gallery.json')); out = ['// Written by tools/gather.py from app/examples. Do not edit.', 'import type { ComponentType } from "react"']
rows = []
for g in groups:
    cells = []
    for p in g['pieces']:
        n = p['name']; text = open(f'{app}/examples/{n}.tsx').read(); out.append(f'import {n} from "./examples/{n}"')
        jsx = re.search(r'return \(\n(.*)\n  \)\n}', text, re.S).group(1); jsx = '\n'.join(l[4:] for l in jsx.split('\n'))
        cells.append(f'    {{ name: {json.dumps(n)}, span: {p["span"]}, line: {json.dumps(p["line"])}, Example: {n}, code: {json.dumps(jsx)}, full: {json.dumps(text)} }},')
    rows.append(f'  {{ id: {json.dumps(g["id"])}, title: {json.dumps(g["title"])}, pieces: [\n' + '\n'.join(cells) + '\n  ] },')
out += ['', 'export interface Piece { name: string; span: number; line: string; Example: ComponentType; code: string; full: string }',
        'export const GALLERY: { id: string; title: string; pieces: Piece[] }[] = [', *rows, ']', '']
open(app + '/gallery.ts', 'w').write('\n'.join(out))
