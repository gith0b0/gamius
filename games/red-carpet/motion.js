"use strict";
const Motion = (() => {
  const bound = (v) => Math.min(1, Math.max(0, v));
  const ease = (v) => {
    v = bound(v);
    return v * v * (3 - 2 * v);
  };
  const windowed = (a, b, d, e, v) =>
    ease((v - a) / (b - a)) * ease((e - v) / (e - d));
  function sample(p, t) {
    const age = 1.28 - p.pose,
      impact = 0.65 - p.hit,
      follow = 0.38 - p.recover;
    let pose = p.pose ? windowed(0.09, 0.39, 0.89, 1.28, age) : 0;
    let prep = p.pose ? windowed(0, 0.105, 0.105, 0.275, age) : 0;
    let bounce =
      pose *
      (1 +
        0.065 *
          sin((age - 0.29) * 18) *
          Math.exp(-4 * Math.max(0, age - 0.29)));
    let wind = p.wind ? windowed(0, 0.17, 0.19, 0.35, 0.35 - p.wind) : 0;
    let shock = p.hit ? windowed(0, 0.085, 0.105, 0.29, impact) : 0;
    let laugh = p.hit
      ? ease(impact / 0.12)
      : p.recover
        ? 1 - ease(follow / 0.38)
        : 0;
    let phase = p.hit ? impact : 0.65 + follow;
    let shake = sin(phase * 31) * laugh,
      beat = sin(t * 3.4 + p.i * 2.1);
    let jump = p.style === 2 ? bounce : 0,
      split = p.style === 3 ? bounce : 0,
      kiss = p.style === 1 ? bounce : 0,
      smile = p.style === 0 ? bounce : 0;
    let twist =
      p.hit || p.recover
        ? (!p.trick
            ? [0.28, -0.33, 0.15][p.variant]
            : p.trick === 1
              ? -0.16
              : 0.21) * laugh
        : 0;
    let walk = p.stride * (1 - pose) * (1 - laugh);
    let face = p.miss
      ? "grimace"
      : p.wind
        ? "peek"
        : p.success
          ? "sly"
          : p.hit
            ? p.trick === 0
              ? ["laugh", "tears", "hiccup"][p.variant]
              : p.trick === 1
                ? "blush"
                : "shock"
            : p.recover
              ? p.trick === 2
                ? "adjust"
                : "blush"
              : pose > 0.16
                ? ["smile", "kiss", "wink", "star"][p.style]
                : Math.sin(t * 1.72 + p.i * 4) > 0.87
                  ? "peek"
                  : "idle";
    return {
      phase,
      walk,
      pose,
      wind,
      shock,
      laugh,
      shake,
      jump,
      split,
      kiss,
      smile,
      prep,
      beat,
      face,
      twist,
      y:
        p.y -
        p.lift -
        56 * jump +
        prep * 13 +
        beat * 1.8 -
        5 * Math.abs(sin(p.walk)) * walk +
        shake * 4,
      lean:
        kiss * 0.29 +
        twist -
        0.17 * wind +
        0.06 * walk +
        shock * 0.18 +
        (p.miss ? 0.35 * sin((PI * p.miss) / 0.55) : 0),
    };
  }
  return { sample, ease, windowed };
})();
