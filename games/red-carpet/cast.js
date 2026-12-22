"use strict";
const ink = "#29162a",
  ivory = "#fff6df";
function reflect(side, fn) {
  c.save();
  c.scale(side, 1);
  fn();
  c.restore();
}
function piece(d, f, w = 2.2) {
  path(d, f, ink, w);
}
// Tailored sleeves and trousers use local coordinates from joint to joint.
function cloth(x, y, b, d, a, z, colour, edge) {
  const l = Math.hypot(b - x, d - y);
  at(x, y, Math.atan2(d - y, b - x), () => {
    piece(
      "M0 " +
        -a +
        " Q " +
        l * 0.55 +
        " " +
        -a * 0.75 +
        " " +
        l +
        " " +
        -z +
        " q " +
        z * 1.35 +
        " " +
        z +
        " 0 " +
        2 * z +
        " Q " +
        l * 0.5 +
        " " +
        a +
        " 0 " +
        a +
        " Q " +
        -a * 1.25 +
        " 0 0 " +
        -a,
      grad(0, -a, 0, a, edge, colour, colour, ink),
    );
    path(
      "M2 " +
        -a * 0.65 +
        " Q " +
        l * 0.5 +
        " " +
        -a * 0.5 +
        " " +
        l * 0.86 +
        " " +
        -z * 0.67,
      null,
      "#ffffff48",
      1.3,
    );
  });
}
function glove(x, y, r, k = 1) {
  at(
    x,
    y,
    r,
    () => {
      piece(
        "M-14 3Q-17 -9 -9 -12L4 -14Q12 -15 11 -8Q20 -7 16 0Q20 7 12 10Q8 17 -2 14L-10 13Z",
        grad(0, -15, 4, 15, "#fff", ivory, "#cc947d"),
      );
      path(
        "M4 -8L11 -8M7 0L15 0M5 7L12 9M-11 -2Q-3 -8 0 -2Q2 1 -4 3",
        null,
        "#945c54",
        1.4,
      );
    },
    k,
  );
}
function shoe(x, y, r) {
  at(x, y, r, () => {
    piece(
      "M-12 -9Q-7 -14 6 -11Q15 -7 23 -8C35 -9 36 4 27 6Q10 10 -12 5Z",
      grad(0, -10, 0, 6, "#5f3c48", ink, "#100f20"),
    );
    path("M-10 3Q17 8 29 3M4 -9L1 -4", null, "#db9f58", 2);
    path("M16 -5Q22 -8 26 -5", null, ivory, 1.6);
  });
}
function tux(b, coat, dark, light) {
  piece(
    b
      ? "M-29 -49 Q-48 -42 -35 -19 L-47 27 Q-17 36 -2 14 Q27 38 44 23 L31 -12 Q48 -39 25 -49Z"
      : "M-37 -46Q-51 -42 -39 -18L-29 2L-47 48Q-14 43 -2 20Q15 28 36 17Q26 -12 41 -30Q42 -49 18 -50Z",
    grad(-40, -50, 38, 21, light, coat, coat, dark),
  );
  piece("M-22 -50Q-12 -10 3 4Q20 -15 24 -49Z", ivory, 1.6);
  piece(
    "M-20 -50L-35 -35L-21 -32L-30 -24L5 4Q-15 -24 -13 -48ZM20 -49L33 -34L23 -32L29 -23L1 5Q17 -30 13 -48Z",
    grad(-16, -48, 18, -1, light, dark, coat),
    1.6,
  );
  path("M-31 -23L1 4L28 -24M-33 9L-18 6M18 6L31 11", null, light, 1.6);
  piece("M18 -18 L22 -25 L26 -19 L30 -23 L30 -16Z", ivory, 1);
  for (let i = 0; i < 3; i++) dot(1, -22 + 9 * i, 1.8, ink);
  piece(
    "M0 -33C-24 -54 -22 -32 -19 -25Q-14 -19 1 -30Q24 -17 21 -37Q21 -48 0 -33",
    b ? "#c72355" : "#251833",
  );
  path(
    "M-13 -35L-3 -31L-13 -29M13 -35L5 -32L14 -29",
    null,
    b ? "#fa7580" : "#805166",
    1.5,
  );
  dot(1, -32, 6, b ? "#ff6869" : Y, 6, ink);
  dot(0, 12, 3, Y, 3, ink, 1);
}
function actor(p, time, other) {
  const m = Motion.sample(p, time),
    b = p.i,
    dir = p.dir,
    tickle = (p.hit || p.recover) && !p.trick ? m.laugh : 0,
    flop = p.miss ? sin((PI * p.miss) / 0.55) : 0;
  const [coat, dark, light] = b
    ? ["#f18f29", "#993841", "#ffe582"]
    : ["#057d86", "#082d49", "#61e6c7"];
  let liftFoot = [1, -1, 1][p.variant],
    hip = -69 + m.split * 51 + tickle * (p.variant === 1 ? 24 : 11) + flop * 8;
  at(p.x, m.y, 0, () =>
    reflect(dir, () => {
      if (b)
        piece(
          "M-33 " + hip + "q-29 6 -22 -10q-10 -10 3 -17q12 -16 30 4Z",
          ivory,
        );
      else
        at(-22, hip - 4, -0.13 + sin(time * 4) * 0.19 + m.shake * 0.3, () => {
          piece(
            "M0 -10C-92 25 -56 -54 -85 -49C-117 -46 -75 44 3 8Z",
            grad(-90, -44, 0, 5, "#87567a", "#392d4b", "#1a1531"),
          );
          path("M-90 -39Q-78 -44 -75 -28", null, "#d19ab1", 3);
        });
      for (let side of [-1, 1]) {
        let stride = side * sin(p.walk) * m.walk,
          knee =
            side * (23 + m.split * 39 + m.jump * 24 + stride * 10) +
            tickle * 21;
        let footX =
          side * (24 + 80 * m.split + 43 * m.jump + tickle * 10) + stride * 27;
        let footY =
          -7 -
          Math.max(0, stride) * 16 -
          m.jump * (48 + side * 20) -
          (side === liftFoot ? tickle * (32 + m.shake * 9) : 0);
        let ky = (hip + footY) / 2 - 6 - m.jump * 22 - tickle * 11;
        cloth(side * 15, hip - 6, knee, ky, 15, 11, dark, coat);
        cloth(knee, ky, footX, footY - 3, 12, 10, dark, coat);
        shoe(
          footX,
          footY,
          m.jump * side * 0.55 +
            tickle * (side === liftFoot ? -0.6 : 0) +
            m.split * (side === 1 ? -0.55 : 0.32),
        );
      }
      at(0, hip, m.lean, () => {
        function arm(side) {
          let r = side * 34,
            ex = side * 51,
            ey = -14,
            hx = side * 37,
            hy = 0;
          function to(a, b, d, e, v) {
            ex += (a - ex) * v;
            ey += (b - ey) * v;
            hx += (d - hx) * v;
            hy += (e - hy) * v;
          }
          to(side * 59, -12, side * 31, -6, m.smile);
          if (side === 1) to(50, -6, 17, -38, m.smile);
          to(
            side * 66,
            -18,
            side === 1 ? 80 : -33,
            side === 1 ? -58 : -9,
            m.kiss,
          );
          to(side * 58, -55, side * 84, -96, m.jump);
          to(side * 70, -45, side * 104, -55, m.split);
          to(side * 57, -37, side * 67, -82, flop);
          if (side === 1 && p.wind) to(56, -17, 47, -52, m.wind);
          if (side === 1 && p.success)
            to(42, -9, 53, -18, Motion.ease(p.success / 0.2));
          if (p.trick === 0)
            to(side * 41, -7, side * 9, -23 + side * 6 + m.shake * 6, tickle);
          else if (p.trick === 1) to(side * 54, -25, side * 38, -65, m.laugh);
          else to(side * 63, -34, side * 75, -66, m.laugh);
          if (p.recover && side === 1)
            to(73, -38, 47, b ? -96 : -137, sin((PI * p.recover) / 0.38));
          cloth(r, -35, ex, ey, 14, 12, coat, light);
          cloth(ex, ey, hx, hy, 11, 9, coat, light);
          at(hx, hy, Math.atan2(hy - ey, hx - ex), () => {
            rect(-12, -11, 9, 22, W, 3, N);
            dot(-8, -5, 2, Y);
            glove(3, 0, 0, 0.88);
          });
        }
        if (!tickle) arm(-1);
        tux(b, coat, dark, light);
        if (tickle) arm(-1);
        const angle =
          -m.smile * 0.15 +
          m.kiss * 0.12 +
          m.shock * 0.23 +
          m.shake * 0.12 -
          m.jump * 0.18 -
          flop * 0.3;
        at(1, -89 - 6 * m.smile + tickle * 9 + m.beat * 1.5, angle, () =>
          portrait(p, m, time),
        );
        arm(1);
      });
    }),
  );
}
function portrait(p, m, time) {
  let b = p.i,
    f = m.face,
    fur = b ? ivory : "#40324f",
    dark = b ? "#efa468" : "#231732",
    high = b ? "#fffbef" : "#776082";
  for (let side of [-1, 1])
    reflect(side, () => {
      if (b)
        at(
          24,
          -28,
          0.22 +
            sin(time * 4 + side) * 0.08 +
            m.shake * 0.28 +
            m.jump * 0.76 +
            m.shock * 0.44 +
            m.wind * 0.32,
          () => {
            piece(
              "M-15 2C-13 -26 -27 -87 -5 -91C22 -96 26 -27 13 8Z",
              grad(-16, -48, 18, -48, "#efad77", ivory, "#fff9f0"),
            );
            path(
              "M-8 -4Q-10 -81 0 -79Q15 -70 8 -5Z",
              grad(0, -77, 0, 0, "#e9657a", "#ffbd94"),
            );
          },
        );
      else
        at(35, -18, 0.06 + m.shake * 0.21, () => {
          piece("M-33 -18 Q-15 -36 12 -55 Q20 -56 21 10Z", fur);
          path("M-14 -19Q-3 -35 12 -45L15 -8Z", "#f27780");
          path("M-6 -17L10 -36L9 -14Z", "#a94062");
        });
    });
  piece(
    "M-53 -6C-52 -67 45 -72 53 -9L60 -12L55 0L64 3C57 41 20 46 -1 46Q-53 46 -61 6L-55 4L-65 -5Z",
    grad(-12, -53, 8, 51, high, fur, fur, dark),
  );
  if (!b)
    path(
      "M-28 -46Q-14 -50 -4 -30Q-10 -53 -19 -60Q-8 -58 0 -46Q0 -53 12 -54L9 -43Z",
      fur,
    );
  for (let d of [-1, 1])
    reflect(d, () => {
      path(
        "M3 11Q25 3 37 15Q44 29 15 38L-6 37L-7 10Z",
        b ? "#fffaf0" : "#f9d197",
      );
      if (!b)
        for (let j = 0; j < 3; j++)
          path(
            "M33 " +
              (18 + j * 4) +
              "Q54 " +
              (13 + j * 6) +
              " 69 " +
              (10 + j * 9),
            null,
            ivory,
            1.5,
          );
      dot(
        39,
        14,
        f === "blush" ? 18 : 10,
        f === "blush" ? "#ff5375bb" : "#f774787d",
        f === "blush" ? 11 : 6,
      );
      if (f === "blush")
        for (let x = 30; x < 48; x += 6) line(x, 10, x - 5, 18, 2, "#af2648");
    });
  let eyes = f === "shock" ? 1.22 : f === "sly" ? 0.71 : 1;
  for (let d of [-1, 1])
    at(d * 22, -6 + m.shock * -3, 0, () => {
      let brow = b ? "#97404c" : "#f4bd76";
      if (["laugh", "tears"].includes(f))
        reflect(-d, () =>
          path(
            f === "tears" ? "M-12 1Q0 -15 13 4L1 1" : "M-11 -5 L6 1L-11 6",
            null,
            b ? N : W,
            4,
          ),
        );
      else if (
        f === "grimace" ||
        (f === "wink" && d === 1) ||
        f === "kiss" ||
        (f === "adjust" && d === -1)
      )
        path("M-12 1 Q0 9 12 -2", null, b ? N : W, 4);
      else {
        let squint = f === "peek" || f === "sly",
          blink = f === "idle" && sin(time * 3 + p.i) > 0.994;
        c.save();
        c.scale(1, blink ? 0.08 : squint ? 0.65 : eyes);
        piece(
          "M-14 4Q-15 -17 0 -17Q15 -17 15 3Q9 17 -4 14Q-13 13 -14 4",
          ivory,
          2.6,
        );
        let look = squint ? 8 : f === "smile" || f === "star" ? 0 : 3;
        at(look, f === "blush" ? 5 : f === "star" ? -4 : 0, 0, () => {
          dot(
            0,
            0,
            f === "shock" ? 6 : 10,
            b ? "#903452" : "#039f91",
            f === "shock" ? 8 : 13,
            N,
            1.7,
          );
          dot(0, 0, f === "shock" ? 3 : 7, N, 9);
          if (f === "star") spark(0, -1, 10, Y);
          else {
            dot(-3, -6, 3.6, "#fff");
            dot(4, 4, 1.6, "#fff");
          }
        });
        if (squint) path("M-15 -8L15 -12Q12 -21 -3 -20Z", dark, ink, 2);
        c.restore();
      }
      at(
        0,
        -23 - (f === "shock" ? 6 : 0),
        d * (f === "sly" || f === "peek" ? -0.4 : f === "blush" ? 0.47 : 0),
        () => path("M-9 2Q0 -4 10 0", null, brow, 3.5),
      );
      if (f === "tears")
        at(d * 19, 10 + m.shake * 4, d * 0.5, () =>
          piece("M0 -5C-19 15 14 18 0 -5", "#7ce8ff", 1),
        );
    });
  piece("M-8 6Q0 2 8 6Q6 14 0 14Q-5 13 -8 6", b ? "#e9777b" : N, 1.5);
  const mouths = {
    idle: "M-13 17Q-6 24 0 16Q6 24 13 17",
    peek: "M-9 20Q4 24 12 15",
    sly: "M-16 18Q4 28 19 11",
    blush: "M-9 24Q-2 16 4 23L10 20",
    adjust: "M-10 20L10 21",
    kiss: "M-7 19Q1 14 11 19L5 22L11 25Q1 32 -7 25Z",
    smile: "M-21 15Q0 24 21 15Q2 45 -21 15Z",
    wink: "M-18 17Q4 29 20 11Q15 38 -18 17Z",
    star: "M-14 17L14 17Q0 44 -14 17Z",
    laugh: "M-25 15C-4 22 1 13 22 13C33 47 -24 54 -25 15Z",
    tears: "M-23 19Q0 10 24 19Q11 50 -14 36Z",
    grimace: "M-17 27Q-16 10 14 17L17 27Z",
  };
  if (f === "shock" || f === "hiccup")
    dot(0, 26, f === "shock" ? 10 : 6, N, 12 + m.shake * 3, R, 2);
  else if (["idle", "peek", "sly", "blush", "adjust"].includes(f))
    path(mouths[f], null, N, 2.7);
  else {
    piece(mouths[f], f === "kiss" ? R : f === "grimace" ? W : N, 2);
    if (f === "smile") path("M-15 18 Q1 23 15 18 Q3 29 -15 18", W);
    if (["laugh", "tears"].includes(f)) {
      path("M-18 18Q-3 20 17 16Q9 27 -16 22Z", W);
      path("M-14 33Q1 23 12 34Q1 42 -14 33", "#f45464");
    }
    if (f === "kiss") text("♥", 68, 11 - 12 * m.pose, 32, "#ff7585");
  }
  let toss = p.trick === 2 && p.hit ? sin((PI * m.phase) / 0.65) : 0;
  at(
    toss * 76,
    -toss * 69 + m.shake * 3 + (f === "adjust" ? 4 : 0),
    m.shake * 0.12 + toss * 0.88 + (f === "peek" ? 0.11 : 0),
    () => {
      if (b) {
        line(-6, -6, 6, -6, 4, N);
        for (let d of [-1, 1])
          at(d * 22, -5, 0, () => {
            dot(0, 0, 20, "#aa97ff22", 21, N, 3.3);
            dot(0, 0, 18, null, 19, Y, 1);
            path("M-15 -7Q-14 -13 -7 -15", null, "#fff", 2.2);
          });
      } else
        at(-5, -48, -0.12 + m.beat * 0.05, () => {
          piece(
            "M-34 0L-41 -51Q-6 -58 35 -52L30 0Z",
            grad(-42, -43, 34, -48, N, "#624764", N),
          );
          path("M-32 -48L-28 -24L-18 -24L-22 -49Z", "#ffffff20");
          dot(-3, -52, 38, "#51405b", 6, N);
          path(
            "M-36 -23Q-7 -18 32 -24L31 -8Q0 -3 -35 -9Z",
            grad(-30, -22, 35, -17, "#016b77", M, "#06817b"),
            ink,
            2,
          );
          piece("M-51 -10Q0 -4 45 -12Q58 -6 38 0Q-19 6 -52 -3Z", N, 2);
          spark(18, -15, 10, Y);
        });
    },
  );
  if (p.trick === 1 && p.hit)
    for (let d of [-1, 1])
      reflect(d, () =>
        piece("M32 -40Q33 -62 66 -75Q52 -55 56 -33Z", "#f45147"),
      );
  if (f === "wink") {
    spark(58, -25, 13);
    spark(72, -35, 7);
  }
  if (f === "hiccup")
    for (let d of [1, 2, 3])
      dot(
        37 + d * 12,
        18 - d * 10 + m.shake * 6,
        3 + d,
        "#a0edff50",
        3 + d,
        W,
        1.7,
      );
}
function contact(p, q, time) {
  if (!(p.wind || p.success || p.miss)) return;
  let m = Motion.sample(p, time),
    v = Motion.sample(q, time),
    side = Math.sign(q.x - p.x) || p.dir;
  let armX = p.x + side * 44,
    armY = m.y - 100;
  let reach = p.wind
    ? Motion.windowed(0.12, 0.35, 0.5, 0.7, 0.35 - p.wind)
    : p.success
      ? Motion.ease(p.success / 0.18)
      : Motion.ease(p.miss / 0.45);
  let x = q.x - side * (p.attack === 0 ? 29 : 12) + q.dir * 20 * v.lean,
    y = v.y - (p.attack === 0 ? 81 - 12 * v.laugh : p.attack === 1 ? 205 : 170);
  if (p.miss) {
    x = armX + side * 110;
    y = armY - 22;
  }
  if (p.attack === 0) {
    let angle = -0.55 + sin(time * 33) * 0.16 * (p.success ? 1 : 0.12),
      x0 = armX + side * 34,
      y0 = armY - 105;
    let tx = x0 + (x - x0) * reach,
      ty = y0 + (y - y0) * reach;
    let hx = armX + side * 7 * reach,
      hy = armY + 14 * reach;
    const flop = p.miss ? sin((PI * p.miss) / 0.55) : 0;
    const elbow = p.wind
      ? m.wind
      : p.success
        ? Motion.ease(p.success / 0.2)
        : flop;
    const wx = 37 + elbow * (p.wind ? 10 : p.success ? 16 : 30),
      wy = -6 - elbow * (p.wind ? 46 : p.success ? 12 : 76);
    hx = p.x + side * (wx * cos(m.lean) - wy * sin(m.lean));
    hy = m.y - 69 + wx * sin(m.lean) + wy * cos(m.lean);

    let len = Math.hypot(tx - hx, ty - hy);
    if (len > 123) {
      let ratio = 123 / len;
      tx = hx + (tx - hx) * ratio;
      ty = hy + (ty - hy) * ratio;
      len = 123;
    }
    if (len < 12) {
      hx -= side * 35;
      len = Math.hypot(tx - hx, ty - hy);
    }
    at(hx, hy, Math.atan2(ty - hy, tx - hx), () => {
      line(0, 0, len * 0.74, 0, 6, N);
      line(0, 0, len * 0.74, 0, 3, Y);
      at(
        len,
        0,
        angle + 0.55,
        () => {
          piece(
            "M0 0Q-17 -26 -33 -15L-29 -10Q-43 -15 -50 -1Q-36 13 -17 10L-20 6Q-4 9 0 0",
            grad(-46, -11, -9, 8, "#ff6b7c", "#ffbdd6", "#e92873"),
          );
          path("M-50 0Q-26 -4 0 0", null, W, 1.8);
        },
        Math.min(1.25, len / 44),
      );
    });

    if (p.success) {
      for (let s of [-1, 1])
        at(tx - side * 10, ty + 18 * s, s * 0.4, () =>
          path("M-9 0Q0 7 8 0", null, Y, 3),
        );
      spark(tx, ty, 8 + sin(time * 32) * 4);
    }
  } else if (p.success) {
    const a = Motion.windowed(0, 0.11, 0.16, 0.4, 0.65 - p.success);
    if (a) {
      let tx = armX + (x - armX) * a,
        ty = armY + (y - armY) * a;
      cloth(
        armX,
        armY,
        tx,
        ty,
        10,
        8,
        p.i ? "#f18f29" : "#057d86",
        colors[p.i],
      );
      glove(tx, ty, -1);
      spark(tx + 18, ty - 8, 14, Y);
    }
  }
}
