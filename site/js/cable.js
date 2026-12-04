// The hero cable. The main span's low point leans toward the active side (idea 1).
// Geometry in the SVG's 0–1000 × 0–100 box; towers at x = 250 and 750.

const REST = { x: 500, y: 170 };
const LEAN = { luso: { x: 420, y: 188 }, nusa: { x: 580, y: 188 } };
const pathFor = ({ x, y }) => `M2 96 L250 14 Q${x.toFixed(1)} ${y.toFixed(1)} 750 14 L998 96`;

let current = { ...REST }, raf = 0;

// onFrame runs after every redraw of the line, so anything riding the cable (the sun) moves with it.
export function leanCable(path, side, instant = false, onFrame = () => {}) {
  if (!path) return;
  const target = LEAN[side] || REST;
  cancelAnimationFrame(raf);
  if (instant) { current = { ...target }; path.setAttribute('d', pathFor(current)); onFrame(); return; }
  const step = () => {
    current.x += (target.x - current.x) * 0.18;
    current.y += (target.y - current.y) * 0.18;
    path.setAttribute('d', pathFor(current));
    onFrame();
    if (Math.abs(target.x - current.x) > 0.3 || Math.abs(target.y - current.y) > 0.3) raf = requestAnimationFrame(step);
    else { current = { ...target }; path.setAttribute('d', pathFor(current)); onFrame(); }
  };
  step();
}
