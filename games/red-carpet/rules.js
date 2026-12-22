"use strict";
const Carpet = (() => {
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x)),
    poses = ["Улыбка", "Поцелуй", "Прыжок", "Шпагат"],
    pranks = ["Щекотка", "Рожки", "Шляпа прочь!"];
  const takes = [
    [500, 0, 660],
    [335, 0, 530],
    [680, 0, 560],
    [510, 165, 620],
    [412, -105, 540],
    [625, 100, 500],
    [500, -198, 600],
    [520, 140, 490],
    [500, 0, 550],
  ];
  function camera(n, time) {
    const [x, d, w] = takes[n],
      duration = n === 0 ? 7 : 5.8;
    return {
      x: x + d * (1 - 2 * clamp(time / duration, 0, 1)),
      w,
      roll: [0, -0.07, 0.045, 0, 0.077, -0.09, 0, 0.12, 0][n],
      y: 280,
      h: w * 0.75,
      duration,
    };
  }
  function cast() {
    return [0, 1].map((i) => ({
      i,
      x: 385 + 230 * i,
      y: 420,
      score: 0,
      dir: i ? -1 : 1,
      walk: 0,
      stride: 0,
      variant: 0,
      tickles: 0,
      lift: 0,
      recover: 0,
      expression: 0,
      pose: 0,
      style: 0,
      wind: 0,
      hit: 0,
      trick: 0,
      success: 0,
      miss: 0,
      cd: 0,
      safe: 0,
      attack: 0,
    }));
  }
  function strength(p) {
    return p.hit || p.miss
      ? 0
      : clamp(Math.min((1.28 - p.pose) / 0.32, p.pose / 0.36), 0, 1);
  }
  function choose(a, b) {
    return Math.abs(a.y - b.y) < 42 ? 0 : a.y < b.y ? 1 : 2;
  }
  function close(a, b) {
    return Math.hypot(a.x - b.x, (a.y - b.y) * 1.3) <= 185;
  }
  function act(players, j, k, dir = 1) {
    const p = players[j],
      b = players[1 - j];
    if (p.wind || p.hit || p.miss || p.success) return;
    if (k === 4) {
      if (p.cd || p.pose) return;
      p.wind = 0.35;
      p.cd = 2.5;
      p.attack = choose(p, b);
      p.dir = Math.sign(b.x - p.x) || 1;
    } else if (!p.pose) {
      p.pose = 1.28;
      p.style = k;
      p.expression++;
      p.dir = dir;
    }
  }
  function tick(players, axes, dt) {
    const strikes = [];
    players.forEach((p, j) => {
      let [dx, dy] = axes[j],
        s =
          ((265 * dt) / Math.max(1, Math.hypot(dx, dy))) *
          (p.wind ? 0.42 : p.hit ? 0.8 : p.pose ? 0.52 : 1);
      if (dx && !p.pose && !p.wind && !p.success && !p.hit)
        p.dir = Math.sign(dx);
      p.stride += ((dx || dy ? 1 : 0) - p.stride) * Math.min(1, dt * 15);
      p.walk += p.stride * dt * 14;
      if (p.hit > 0 && p.hit <= dt) {
        p.recover = 0.38;
      }

      p.x = clamp(p.x + dx * s, 80, 920);
      p.y = clamp(p.y + dy * s, 326, 485);
      for (let k of ["pose", "cd", "safe", "success", "miss", "hit", "recover"])
        p[k] = Math.max(0, p[k] - dt);
      if (p.wind) {
        p.wind = Math.max(0, p.wind - dt);
        if (!p.wind) strikes.push(j);
      }
    });
    let [a, b] = players,
      dx = b.x - a.x,
      dy = b.y - a.y;
    if (Math.abs(dy) < 40 && Math.abs(dx) < 143) {
      let d = ((143 - Math.abs(dx)) * (dx < 0 ? -1 : 1)) / 2;
      a.x = clamp(a.x - d, 80, 920);
      b.x = clamp(b.x + d, 80, 920);
    }
    for (const j of strikes) {
      let p = players[j],
        q = players[1 - j];
      if (q.safe || !close(p, q) || (q.style >= 2 && strength(q) > 0.27)) {
        p.miss = 0.55;
        continue;
      }
      p.success = q.hit = 0.65;
      q.safe = 1.5;
      q.pose = 0;
      q.trick = p.attack;
      if (!q.trick) {
        q.variant = q.tickles++ % 3;
      }
      q.recover = 0;
    }
  }
  function points(p, visibility, offset, victimVisible) {
    const visible = Math.round(4 * visibility),
      pose = Math.round(3 * strength(p) * visibility),
      composition =
        visibility > 0.4 ? (offset < 0.15 ? 2 : offset < 0.34 ? 1 : 0) : 0,
      prank = +(p.success > 0 && visibility > 0.25 && victimVisible > 0.25);
    return [visible, pose, composition, prank];
  }
  return {
    camera,
    cast,
    strength,
    close,
    choose,
    act,
    tick,
    points,
    poses,
    pranks,
    clamp,
  };
})();
if (typeof module !== "undefined") module.exports = Carpet;
