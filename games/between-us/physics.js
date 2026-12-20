const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function hit(p, [a, b]) {
  let u = Math.max(
    0,
    Math.min(
      1,
      ((p.x - a.x) * (b.x - a.x) + (p.y - a.y) * (b.y - a.y)) /
        (distance(a, b) ** 2 || 1),
    ),
  );
  return distance(p, { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u });
}
function move(dt, players, keys) {
  players.forEach((p, i) => {
    let [l, r, u, d] = i
      ? ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"]
      : ["KeyA", "KeyD", "KeyW", "KeyS"];
    let dx = keys.has(r) - keys.has(l),
      dy = keys.has(d) - keys.has(u),
      v = 125 / Math.max(1, Math.hypot(dx, dy));
    p.vx = p.lock ? 0 : p.vx + (dx * v - p.vx) * dt * 14;
    p.vy = p.lock ? 0 : p.vy + (dy * v - p.vy) * dt * 14;
    p.x = Math.max(-211, Math.min(211, p.x + p.vx * dt));
    p.y = Math.max(-78, Math.min(86, p.y + p.vy * dt));
  });
  let [a, b] = players,
    d = distance(a, b);
  if (d > 258) {
    let x = (b.x - a.x) * (1 - 258 / d),
      y = (b.y - a.y) * (1 - 258 / d);
    if (!a.lock) {
      a.x += x * (b.lock ? 1 : 0.5);
      a.y += y * (b.lock ? 1 : 0.5);
    }
    if (!b.lock) {
      b.x -= x * (a.lock ? 1 : 0.5);
      b.y -= y * (a.lock ? 1 : 0.5);
    }
  }
}

if (typeof module !== "undefined") module.exports = { distance, hit, move };
