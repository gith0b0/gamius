const test = require("node:test");
const assert = require("node:assert/strict");
const { move, distance, hit } = require("../games/between-us/physics");
test("Луч ограничен героями и работает при совпадении координат", () => {
  const a = { x: 0, y: 0 },
    b = { x: 10, y: 0 };
  assert.equal(hit({ x: 4, y: 3 }, [a, b]), 3);
  assert.equal(hit({ x: 15, y: 0 }, [a, b]), 5);
  assert.equal(hit(b, [a, a]), 10);
});
test("Якорь держит героя при натяжении нити", () => {
  const a = { x: -100, y: 0, lock: true },
    b = { x: 158, y: 0, vx: 0, vy: 0 };
  move(0.03, [a, b], new Set(["KeyD", "ArrowRight"]));
  assert.equal(a.x, -100);
  assert.equal(distance(a, b), 258);
});
