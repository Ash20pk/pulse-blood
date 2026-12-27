type Pose = { look?: [number, number]; jaw?: number; mad?: number; blink?: number; foot?: number; drip?: number }
export function use(ctx: CanvasRenderingContext2D, t: number): void
export function slime(x: number, y: number, scale: number | [number, number], turn: number, t: number, pose?: Pose): void
export function reach(from: [number, number], to: [number, number], o?: { w?: number; bend?: number; sag?: number; hand?: number }): void
