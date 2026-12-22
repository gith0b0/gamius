"use strict";
// All dimensions are in stage coordinates. Occluders are rendered once and the
// same alpha mask is used by the shutter when calculating the shot score.
const Venue = (() => {
  const clamp = (x) => Math.max(0, Math.min(1, x));
  const names = [
    "Премьера",
    "Кинохроника",
    "Пьедестал",
    "Бегущая дорожка",
    "Кинохроника",
    "Пьедестал",
    "Бегущая дорожка",
    "Кинохроника",
    "Гала-финал",
  ];
  const hints = [
    "Встаньте рядом и попробуйте щекотку",
    "Обходите камеру спереди или сзади. Она закрывает часть кадра.",
    "Поднимитесь на звёздную тумбу, чтобы выглянуть из-за соперника.",
    "Ленты в двух рядах везут в разные стороны. Смените ряд!",
    "Операторы заняли места. Встаньте в просвет между ними.",
    "На заднем плане две ступени. На верхней видно дальше.",
    "Ленты сменили направление. За секунду до вспышки они ускорятся.",
    "Следите за оператором на рельсах и держитесь в свободной части кадра.",
    "Тумба поднимается, камера движется. Выберите момент для прыжка!",
  ];
  function pedestal(n, time = 0) {
    return n === 2
      ? [[650, 370, 138, 56, 49]]
      : n === 5
        ? [
            [640, 393, 194, 72, 30],
            [640, 357, 121, 36, 36],
          ]
        : n === 8
          ? [[500, 392, 128, 48, 32 + 22 * Math.sin(time * 2.4)]]
          : [];
  }
  function lift(n, p, time) {
    return pedestal(n, time).reduce(
      (z, [x, y, w, h, a]) =>
        z +
        a *
          clamp((w - Math.abs(x - p.x)) / 22) *
          clamp((h - Math.abs(y - p.y)) / 18),
      0,
    );
  }
  function tracks(n, time) {
    return n === 1
      ? [382]
      : n === 4
        ? [337, 718]
        : n === 7
          ? [500 + 190 * Math.sin(time * 1.2)]
          : n === 8
            ? [500 + 217 * Math.sin(time * 1.5)]
            : [];
  }
  function drift(n, y, time) {
    return n === 3 || n === 6
      ? (n === 6 ? -1 : 1) *
          (y < 400 ? -1 : 1) *
          (n === 6 && time > 4.8 ? 175 : 100)
      : 0;
  }
  function move(p, n, time, dt) {
    p.x = Math.max(80, Math.min(920, p.x + drift(n, p.y, time) * dt));
    for (let x of tracks(n, time)) {
      let dx = p.x - x,
        dy = (p.y - 422) * 1.8,
        l = Math.hypot(dx, dy);
      if (l < 66) {
        if (!l) {
          dx = 1;
          l = 1;
        }
        p.x = x + (dx * 66) / l;
        p.y = 422 + (dy * 66) / l / 1.8;
      }
    }
    p.lift = lift(n, p, time);
  }
  return { move, lift, tracks, drift, pedestal, names, hints };
})();
if (typeof module !== "undefined") module.exports = Venue;
