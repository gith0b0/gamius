"use strict";
const frontMask = surface(2000, 1080);
function floorDecor(n, time) {
  for (let [x, y, w, h, a] of Venue.pedestal(n, time)) {
    let base = n === 5 && w === 121 ? 30 : 0;
    at(x, y - base, 0, () => {
      rect(-w, -h - a, 2 * w, 2 * h + a, "#681839", 13, Y, 3);
      rect(-w, -h - a, 2 * w, 2 * h, "#a42344", 13, Y, 4);
      rect(-w + 10, -h - a + 8, 2 * w - 20, 2 * h - 16, null, 9, "#ea965d", 1);
      for (let j = -w + 18; j < w - 5; j += 22) dot(j, h - a / 2, 4, W, 4, Y);
      for (let j = -2; j <= 2; j++)
        spark((j * w) / 3, -a, j === 0 ? 25 : 14, Y);
    });
  }
  if (n === 3 || n === 6)
    for (let y of [359, 449]) {
      let d = Venue.drift(n, y, time),
        s = Math.sign(d);
      rect(20, y - 43, 960, 86, "#461931", 16, Y, 2);
      rect(36, y - 32, 928, 64, "#8d2443", 10);
      for (let j = 0; j < 14; j++)
        at(
          70 +
            (j * 63 +
              (((time * 100 + Math.max(0, time - 4.8) * (n === 6 ? 75 : 0)) *
                s) %
                63)),
          y,
          0,
          () => {
            c.scale(s, 1);
            path("M-12 -19 L10 0 L-12 19", null, "#ffbb70a6", 9);
          },
        );
    }
  if (Venue.tracks(n, time).length) {
    for (let y of [414, 433]) {
      line(45, y, 955, y, 7, N);
      line(45, y - 2, 955, y - 2, 2, "#cf9762");
    }
  }
}
function lensRig(x) {
  at(x, 421, 0, () => {
    dot(0, 4, 67, "#2b0e2380", 14);
    for (let d of [-1, 0, 1]) {
      line(0, -93, 46 * d, 6, 10, N);
      line(0, -93, 46 * d, 6, 3, "#99795e");
      dot(46 * d, 5, 9, N, 7, Y);
    }
    rect(-47, -151, 94, 74, "#322538", 8, Y, 3);
    for (let j of [-1, 1]) {
      dot(j * 27, -164, 27, N, 27, "#c39064", 3);
      for (let i = 0; i < 5; i++)
        dot(
          j * 27 + 16 * cos(i * 1.257 + t * 0.7),
          -164 + 16 * sin(i * 1.257 + t * 0.7),
          5,
          "#916656",
        );
    }
    rect(-38, -142, 76, 54, "#191428", 4, "#806155");
    dot(0, -115, 19, "#4f557a", 19, Y, 3);
    dot(0, -115, 13, "#171532");
    dot(-5, -120, 6, W);
    dot(28, -133, 4, R);
    for (let j of [-1, 1]) rect(j * 47 - 6, -126, 12, 28, "#b77848", 4);
  });
}
function foreground(n, time) {
  withCtx(frontMask, 2, () => {
    c.clearRect(0, 0, 1000, 540);
    for (let x of Venue.tracks(n, time)) lensRig(x);
  });
  c.drawImage(frontMask, 0, 0, 1000, 540);
}
