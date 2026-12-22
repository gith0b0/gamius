const test = require("node:test"),
  assert = require("node:assert/strict"),
  G = require("../games/red-carpet/rules");
const still = [
  [0, 0],
  [0, 0],
];
function wait(p, n) {
  for (let j = 0; j < n; j++) G.tick(p, still, 1 / 100);
}
test("9 кадров остаются внутри сцены", () => {
  for (let n = 0; n < 9; n++)
    for (let t = 0; t <= 7; t += 0.05) {
      let { x, y, w, h } = G.camera(n, t);
      assert.ok(
        x >= w / 2 && x + w / 2 <= 1000 && y >= h / 2 && y + h / 2 <= 540,
      );
    }
});
test("пик четырёх поз, выход, обрезка и бонус", () => {
  for (let k = 0; k < 4; k++) {
    let p = G.cast();
    G.act(p, 0, k);
    wait(p, 50);
    assert.deepEqual(G.points(p[0], 1, 0, 1), [4, 3, 2, 0]);
    assert.deepEqual(G.points(p[0], 0, 0, 1), [0, 0, 0, 0]);
    wait(p, 80);
    assert.equal(G.strength(p[0]), 0);
  }
});
test("замах, три реакции, очки только в кадре, защита и откат", () => {
  [0, -60, 60].forEach((d, j) => {
    let p = G.cast();
    p[0].y += d;
    p[0].x += 120;
    G.act(p, 0, 4);
    wait(p, 30);
    assert.equal(p[1].hit, 0);
    wait(p, 10);
    assert.ok(p[1].hit);
    assert.equal(p[1].trick, j);
    assert.equal(G.points(p[0], 1, 0, 1)[3], 1);
    assert.equal(G.points(p[0], 1, 0, 0)[3], 0);
    wait(p, 65);
    assert.equal(p[1].hit, 0);
    assert.ok(p[1].safe);
    G.act(p, 0, 4);
    assert.equal(p[0].wind, 0);
  });
});
test("прыжок, шпагат и дистанция спасают", () => {
  for (let k of [2, 3, 4]) {
    let p = G.cast();
    if (k !== 4) {
      p[0].x += 120;
      G.act(p, 1, k);
    }
    G.act(p, 0, 4);
    wait(p, 40);
    assert.ok(p[0].miss);
    assert.equal(p[1].hit, 0);
  }
});
const V = require("../games/red-carpet/venue");
test("Края наклонного видоискателя не выходят за сцену", () => {
  for (let n = 0; n < 9; n++)
    for (let t = 0; t <= 7; t += 0.05) {
      let { x, y, w, h, roll } = G.camera(n, t);
      let r = Math.abs(Math.sin(roll)),
        k = Math.abs(Math.cos(roll)),
        a = (w * k + h * r) / 2,
        b = (w * r + h * k) / 2;
      assert.ok(
        Math.min(x, 1000 - x) >= a && Math.min(y, 540 - y) >= b,
        String(n),
      );
    }
});
test("Ступени, ленты, рельсы и подъёмник влияют на позицию героев", () => {
  let p = G.cast()[0];
  p.x = 650;
  p.y = 370;
  assert.equal(V.lift(2, p), 49);
  assert.equal(V.lift(0, p), 0);
  assert.equal(V.drift(3, 350, 1), -V.drift(3, 460, 1));
  p.x = 382;
  p.y = 422;
  V.move(p, 1, 0, 0.01);
  assert.equal(p.x, 448);
  p.x = 500;
  p.y = 393;
  assert.notEqual(V.lift(8, p, 0), V.lift(8, p, 1));
});
test("Три щекотки подряд вызывают разные реакции и восстановление", () => {
  let p = G.cast();
  p[1].x = 535;
  for (let j = 0; j < 3; j++) {
    G.act(p, 0, 4);
    wait(p, 50);
    assert.equal(p[1].variant, j);
    assert.ok(p[1].hit);
    wait(p, 60);
    assert.ok(p[1].recover);
    wait(p, 165);
    assert.equal(p[1].recover, 0);
  }
});
