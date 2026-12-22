"use strict";
const root = document.querySelector("canvas"),
  ctx = root.getContext("2d"),
  N = "#21152a",
  W = "#fff2d2",
  Y = "#ffcf65",
  M = "#65ead7",
  R = "#e23749",
  colors = [M, Y],
  { sin, cos, PI } = Math;
let c = ctx;
function surface(w, h) {
  let s = document.createElement("canvas");
  s.width = w;
  s.height = h;
  return s;
}
function withCtx(s, k, fn) {
  let prev = c;
  c = s.getContext("2d");
  c.save();
  c.setTransform(k, 0, 0, k, 0, 0);
  fn();
  c.restore();
  c = prev;
}
function fill(f, s, w) {
  if (f) {
    c.fillStyle = f;
    c.fill();
  }
  if (s) {
    c.lineWidth = w || 2;
    c.strokeStyle = s;
    c.stroke();
  }
}
function rect(x, y, w, h, f, r = 0, s, d) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  fill(f, s, d);
}
function dot(x, y, r, f, h = r, s, w) {
  c.beginPath();
  c.ellipse(x, y, r, h, 0, 0, 7);
  fill(f, s, w);
}
function path(d, f, s, w = 3) {
  const p = new Path2D(d);
  if (f) {
    c.fillStyle = f;
    c.fill(p);
  }
  if (s) {
    c.strokeStyle = s;
    c.lineWidth = w;
    c.stroke(p);
  }
}
function at(x, y, r, fn, k = 1) {
  c.save();
  c.translate(x, y);
  c.rotate(r);
  c.scale(k, k);
  fn();
  c.restore();
}
function line(x, y, a, b, w, s) {
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(a, b);
  fill(null, s, w);
}
function text(t, x, y, n, f = W, align = "center", font = "Arial", max = 1350) {
  c.textAlign = align;
  c.textBaseline = "middle";
  c.fillStyle = f;
  c.font = "bold " + n + "px " + font;
  c.fillText(t, x, y, max);
}
function grad(x, y, a, b, ...stops) {
  let g = c.createLinearGradient(x, y, a, b);
  stops.forEach((v, i) => g.addColorStop(i / (stops.length - 1), v));
  return g;
}
function spark(x, y, r, f = W) {
  at(
    x,
    y,
    0,
    () => path("M0 -17 Q2 -2 12 0 Q2 2 0 17 Q-2 2 -12 0 Q-2 -2 0 -17", f),
    r / 16,
  );
}
const back = surface(2000, 1080);
withCtx(back, 2, () => {
  rect(0, 0, 1000, 540, "#50122c");
  for (let i = 0; i < 26; i++)
    rect(
      i * 40,
      0,
      41,
      310,
      grad(
        i * 40,
        0,
        i * 40 + 41,
        0,
        "#410f29",
        "#91213a",
        "#5a102c",
        "#380f28",
      ),
    );
  for (let j = 0; j < 5; j++)
    at(j * 250, 0, 0, () => {
      path("M-150 0Q0 162 150 0", "#72152e", Y, 4);
      path("M-140 0Q0 125 140 0", "#a72538", "#e76d52", 4);
      dot(0, 83, 6, Y);
    });
  for (let j = 0; j < 3; j++)
    at(150 + j * 350, 172, 0, () => {
      for (let d = 0; d < 3; d++)
        rect(
          -121 + d * 9,
          -115 + d * 9,
          242 - 18 * d,
          242 - 18 * d,
          "#281933",
          68 - 8 * d,
          d % 2 ? Y : "#c38344",
          3,
        );
      for (let a = 0; a < 28; a++) {
        let r = (a * PI) / 14;
        line(0, 8, 87 * cos(r), 8 + 87 * sin(r), 1, "#67504c");
      }
      dot(0, 8, 64, "#321e39", 64, Y);
      text("G", 0, 7, 87, Y, "center", "Georgia,serif");
      spark(43, -33, 14);
      for (let i = 0; i < 13; i++) {
        dot(-90 + i * 15, -100, 3, W);
        dot(-90 + i * 15, 116, 3, W);
      }
    });
  for (let i = 0; i < 18; i++)
    at(25 + i * 58, 270 + sin(i * 13) * 12, sin(i * 3) * 0.15, () => {
      dot(0, 17, 38, "#191326", 42);
      dot(0, -25, 21, "#be795a");
      rect(-22, -52, 44, 22, N, 7);
      rect(-31, -34, 62, 6, N, 3);
      rect(-25, -24, 50, 30, "#372e46", 5, N);
      dot(-2, -10, 14, N, 14, "#b58d73", 3);
      dot(-5, -14, 5, "#929dc0");
      rect(9, -39, 18, 14, W, 3, N);
    });
  rect(
    0,
    296,
    1000,
    244,
    grad(0, 296, 0, 540, "#401229", "#a31739", "#d83e48", "#aa1734"),
  );
  for (let j of [-1, 1]) {
    line(500 + j * 354, 298, 500 + j * 480, 540, 5, Y);
    line(500 + j * 368, 298, 500 + j * 494, 540, 2, Y);
  }
  for (let i = 0; i < 9; i++)
    at(4 + i * 124, 310, 0, () => {
      path("M0 -54 Q62 4 124 -54", null, "#45122b", 12);
      path("M0 -57 Q62 -4 124 -57", null, "#ce3943", 6);
      dot(0, 0, 17, Y, 5);
      rect(-5, -64, 10, 64, grad(-5, 0, 5, 0, "#b77137", W, "#da9240"));
      dot(0, -64, 10, Y, 10, N);
      dot(-3, -68, 4, W);
    });
});
function set(t) {
  c.drawImage(back, 0, 0, 1000, 540);
  for (let j of [-1, 1])
    at(500 + j * 325, -40, j * 0.45 + sin(t * 1.2) * 0.3, () =>
      path("M0 0 L-170 560H170Z", grad(0, 0, 0, 530, "#fff3d542", "#fffdda09")),
    );
  for (let i = 0; i < 18; i++) {
    let v = Math.max(0, sin(i * 186 + t * 5) - 0.94) * 16;
    if (v) spark(37 + i * 58, 231 + sin(i * 13) * 12, 24 * v);
  }
  for (let i = 0; i < 60; i++)
    spark(
      (i * 193) % 1000,
      (i * 53 + t * 12) % 537,
      2.8 + sin(t * 2 + i) * 2,
      "#ffe6aa90",
    );
}
