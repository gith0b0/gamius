"use strict";
const { Engine, Bodies, Body, Composite, Query } = Matter;
const c = document.querySelector("canvas").getContext("2d"),
  button = document.querySelector("#play"),
  sound = document.querySelector("#audio");
const ink = "#202638",
  gold = "#ffca34",
  red = "#ff6049",
  cream = "#fff7dd",
  blue = "#49baf4";
const goods = [
  [138, 44, "#e88c48", "Ящик"],
  [110, 52, "#ffca34", "Автобус"],
  [78, 62, "#ff949d", "Хрюшка"],
  [54, 99, "#c2f4f4", "Холодильник"],
  [88, 63, "#ffdf42", "Утка"],
  [116, 48, "#ba8bfd", "Диван"],
  [94, 48, "#81e4ff", "Лёд"],
  [108, 42, "#92a3b5", "Бетон"],
  [80, 55, "#8bec9b", "Желе"],
];
const attacks = [
  ["Ветер", 20],
  ["Тряска", 30],
  ["Кирпичи", 35],
  ["Антигравитация", 60],
];
let mode = "intro",
  time = 0,
  anim = 0,
  players = [],
  queue = [],
  keys = new Set(),
  deck = [],
  zoom = 1,
  silent = false,
  ctx,
  particles = [];
const bindings = [
  ["KeyA", "KeyD", "KeyW", "KeyS", "KeyQ", "KeyE"],
  ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "ShiftRight", "Enter"],
];
function tone(f, d = 0.16) {
  if (silent || !window.AudioContext) return;
  ctx ??= new AudioContext();
  const o = ctx.createOscillator(),
    g = ctx.createGain();
  o.connect(g);
  g.connect(ctx.destination);
  o.type = "triangle";
  o.frequency.value = f;
  o.frequency.exponentialRampToValueAtTime(f * 0.45, ctx.currentTime + d);
  g.gain.value = 0.25;
  g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + d);
  o.start();
  o.stop(ctx.currentTime + d);
}
sound.onclick = () => {
  silent = !silent;
  sound.textContent = silent ? "Звук выкл." : "Звук вкл.";
  tone(700);
  sound.blur();
};
function rect(x, y, w, h, col, r = 0, l = 0) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fillStyle = col;
  c.fill();
  if (l) {
    c.strokeStyle = ink;
    c.lineWidth = l;
    c.stroke();
  }
}
function line(x, y, a, b, col = ink, l = 3) {
  c.strokeStyle = col;
  c.lineWidth = l;
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(a, b);
  c.stroke();
}
function txt(s, x, y, size, col = ink, stroke = 0) {
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.font = "1000 " + size + "px Arial, sans-serif";
  if (stroke) {
    c.strokeStyle = ink;
    c.lineWidth = stroke;
    c.lineJoin = "round";
    c.strokeText(s, x, y);
  }
  c.fillStyle = col;
  c.fillText(s, x, y);
}
function dot(x, y, r, col = ink) {
  c.beginPath();
  c.arc(x, y, r, 0, 7);
  c.fillStyle = col;
  c.fill();
}
function sky() {
  let g = c.createLinearGradient(0, 0, 0, 600);
  g.addColorStop(0, "#4bb9ef");
  g.addColorStop(1, "#ffefb1");
  rect(0, 0, 1200, 700, g);
  dot(900, 168, 96, "#ffffff42");
  dot(900, 168, 76, "#fff7b4");
  for (let i = 0; i < 10; i++) {
    let x = ((i * 403 + anim * 9) % 1450) - 130,
      y = 96 + ((i * 79) % 300);
    for (let j = 0; j < 4; j++)
      dot(x + j * 34, y, 24 + (j % 3) * 10, "#fffdf0");
    rect(x - 17, y, 148, 24, "#fffdf0", 12);
  }
  for (let k = 0; k < 2; k++)
    for (let i = 0; i < 22; i++) {
      let y = 344 + k * 95 + Math.sin(17 * i + k) * 73,
        x = i * 62 - k * 26,
        color = k ? "#75a9c0" : "#a4cdd4";
      rect(x, y, 57, 600 - y, color);
      rect(x + 10, y - 10, 26, 12, color);
      for (let j = y + 10; j < 590; j += 19)
        for (let z = 0; z < 3; z++)
          rect(
            x + 7 + z * 16,
            j,
            10,
            10,
            (i + z) % 4 ? "#ffffff40" : "#fffbc689",
          );
    }
  rect(0, 597, 1200, 103, ink);
}
function crane(i, x, y, w, h) {
  let col = i ? red : gold;
  c.save();
  if (i) {
    c.translate(1200, 0);
    c.scale(-1, 1);
    x = 1200 - x;
  }
  rect(25, 75, 42, 523, col, 0, 4);
  for (let j = 93; j < 574; j += 40) {
    rect(32, j, 28, 32, "#729fbd", 0, 2);
    line(32, j, 60, j + 32, col, 5);
  }
  line(47, 25, 386, 80);
  line(47, 25, 47, 90, col, 12);
  rect(-10, 74, 575, 25, col, 4, 4);
  for (let j = 7; j < 535; j += 34) {
    line(j, 78, j + 16, 95);
    line(j + 16, 95, j + 32, 78);
  }
  rect(16, 94, 84, 61, col, 7, 4);
  rect(50, 101, 42, 34, "#264660", 4, 3);
  dot(70, 122, 10, cream);
  rect(57, 110, 26, 9, col, 4);
  dot(73, 123, 2);
  dot(78, 123, 2);
  if (y) {
    rect(x - 25, 93, 50, 16, col, 4, 3);
    line(x, 109, x, y - h / 2 - 18);
    line(x, y - h / 2 - 20, x - w * 0.38, y - h / 2);
    line(x, y - h / 2 - 20, x + w * 0.38, y - h / 2);
    dot(x, y - h / 2 - 20, 7);
  }
  c.restore();
}
function item(id, x, y, angle = 0, s = 1) {
  let [w, h, col] = goods[id];
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(s, s);
  c.translate(-w / 2, -h / 2);
  rect(0, 0, w, h, col, id === 4 ? 21 : 7, 4);
  rect(5, 4, w - 10, 6, "#ffffff60", 3);
  rect(4, h - 10, w - 8, 7, "#68163233", 3);
  if (id === 0) {
    for (let k of [9, 93]) {
      line(k, 6, k + 34, h - 6, "#8d462e", 6);
      line(k, h - 6, k + 34, 6, "#8d462e", 6);
    }
  }
  if (id === 1) {
    for (let j = 0; j < 4; j++) rect(7 + 25 * j, 7, 21, 22, "#40546c", 3, 2);
    for (let k of [21, 87]) {
      dot(k, 46, 9);
      dot(k, 46, 4, cream);
    }
    rect(94, 34, 13, 7, cream, 3);
    rect(4, 34, 12, 7, red, 3);
  } else {
    if (id === 3) {
      line(1, 36, w, 36);
      rect(6, 43, 5, 26, ink, 2);
    }
    if (id === 5) {
      for (let k of [0, w - 21]) rect(k, 18, 21, 31, col, 7, 3);
      line(21, 32, w - 21, 32);
    }
    if (id === 6) line(7, 32, 27, 9, "#fff", 4);
    if (id === 7) for (let k of [10, w - 10]) dot(k, 12, 4, "#627488");
    const a = w / 2,
      b = id === 3 ? 19 : h * 0.44;
    for (let k of [-12, 12]) {
      dot(a + k, b, 4);
      dot(a + k + 1, b - 1, 1, "white");
    }
    if (id === 2) {
      rect(a - 15, b + 5, 30, 17, "#f96983", 8, 2);
      dot(a - 6, b + 13, 3);
      dot(a + 6, b + 13, 3);
    } else if (id === 4) rect(a - 18, b + 4, 36, 13, "#ff8533", 6, 3);
    else {
      c.beginPath();
      c.arc(a, b + 4, 5, 0, Math.PI);
      c.strokeStyle = ink;
      c.lineWidth = 3;
      c.stroke();
    }
  }
  c.restore();
}
function base(x, i) {
  rect(x - 133, 557, 266, 40, "#51607a", 5, 4);
  rect(x - 139, 557, 278, 16, i ? red : gold, 2, 3);
  for (let j = -124; j < 130; j += 26)
    line(x + j, 559, x + j - 10, 571, ink, 9);
}
function intro() {
  for (let i = 0; i < 2; i++) {
    let x = i ? 984 : 216;
    base(x, i);
    let y = 555;
    for (let id of i ? [0, 5, 2, 1] : [7, 1, 0, 4]) {
      y -= goods[id][1] * 0.75;
      item(id, x + Math.sin(y) * 14, y, 0.045 * Math.sin(y), 1.5);
      y -= goods[id][1] * 0.75 + 3;
    }
    let id = i ? 4 : 2,
      py = 167 + 6 * Math.sin(anim * 2 + i);
    crane(i, x, py, 105, 80);
    item(id, x, py, 0.09 * Math.sin(anim * 2 + i), 1.3);
  }
  rect(333, 149, 534, 372, cream, 30, 7);
  txt("G A M I U S    /    2 ИГРОКА", 600, 188, 17);
  txt("БЮРО", 600, 251, 85, gold, 10);
  txt("КАТАСТРОФ", 600, 327, 68, red, 9);
  txt("Строй выше. Вреди соседу.", 600, 384, 24);
  txt("Через 20 секунд пакость вернётся к тебе.", 600, 418, 19);
}
function start() {
  time = 0;
  zoom = 1;
  queue = [];
  particles = [];
  keys.clear();
  deck = [
    0,
    1,
    2,
    3,
    4,
    5,
    6,
    7,
    8,
    ...Array.from({ length: 220 }, () => Math.floor(Math.random() * 9)),
  ];
  players = [0, 1].map((i) => {
    const engine = Engine.create({
      positionIterations: 10,
      velocityIterations: 8,
    });
    const ground = Bodies.rectangle(0, 20, 264, 40, {
      isStatic: true,
      friction: 1,
    });
    Composite.add(engine.world, ground);
    Matter.Events.on(engine, "collisionStart", ({ pairs }) => {
      for (let pair of pairs) {
        let { bodyA: a, bodyB: b } = pair;
        if (Math.abs(a.velocity.y - b.velocity.y) < 4) continue;
        tone(110 + Math.random() * 100);
        let { x, y } = pair.collision.supports[0];
        for (let j = 0; j < 7; j++)
          particles.push({
            i,
            x,
            y,
            dx: Math.random() * 140 - 70,
            dy: -Math.random() * 130,
            life: 0.5,
          });
      }
    });
    return {
      i,
      engine,
      ground,
      x: 0,
      angle: 0,
      n: 0,
      height: 0,
      energy: 40,
      sel: 0,
      next: 0,
      effects: [],
      blocks: [],
      notice: "",
      until: 0,
    };
  });
  mode = "play";
  button.hidden = true;
  tone(800);
}
function body(p, id, x, y, angle, scale = 1) {
  let [w, h] = goods[id];
  let b = Bodies.rectangle(x, y, w * scale, h * scale, {
    angle,
    friction: id === 6 ? 0.02 : 1,
    restitution: id === 8 ? 0.78 : 0.02,
    density: id === 7 ? 0.002 : 0.001,
  });
  b.kind = id;
  b.scale = scale;
  p.blocks.push(b);
  Composite.add(p.engine.world, b);
}
function held(p) {
  let id = deck[p.n],
    [w, h] = goods[id];
  if (p.angle % 2) [w, h] = [h, w];
  let scale = eventName() === "Гигантомания" ? 1.35 : 1;
  return {
    id,
    w: w * scale,
    h: h * scale,
    scale,
    y: Math.min(-335 / zoom, -p.height - (h * scale) / 2 - 32),
  };
}
function eventName() {
  if (time < 40 || time >= 180 || time % 40 >= 12) return "";
  return ["", "Лунная стройка", "Гигантомания", "Гололёд", "Лунная стройка"][
    Math.floor(time / 40)
  ];
}
function attack(p, id) {
  p.effects.push({ id, end: time + [1.7, 1.25, 2, 0.56][id] });
  if (id === 2)
    for (let j = -1; j <= 1; j++)
      body(
        p,
        7,
        j * 76,
        -p.height - 235 + Math.random() * 95,
        Math.random(),
        0.47,
      );
  tone(65, 0.6);
}
function act(p, k) {
  if (time >= 180) return;
  if (k === 2) p.angle = (p.angle + 1) % 4;
  if (k === 3 && time >= p.next) {
    const a = held(p);
    body(p, a.id, p.x, a.y, (p.angle * Math.PI) / 2, a.scale);
    p.angle = 0;
    p.n++;
    p.next = time + 2.3;
    tone(370);
  }
  if (k === 4) {
    p.sel = (p.sel + 1) % attacks.length;
    tone(520);
  }
  if (k === 5) {
    let cost = attacks[p.sel][1];
    if (time >= 160 || p.energy < cost) {
      p.notice = time >= 160 ? "Атаки закрыты" : "Мало энергии";
      p.until = time + 1;
      return;
    }
    p.energy -= cost;
    attack(players[1 - p.i], p.sel);
    queue.push({ p, id: p.sel, at: time + 20 });
  }
}
// Count only the connected component supported by the foundation.
function measure(p) {
  const connected = new Set([p.ground]);
  for (const b of connected) {
    const near = Query.region(p.blocks, {
      min: { x: b.bounds.min.x - 1, y: b.bounds.min.y - 1 },
      max: { x: b.bounds.max.x + 1, y: b.bounds.max.y + 1 },
    });
    for (const q of near) {
      if (connected.has(q)) continue;
      if (Matter.Collision.collides(b, q)) connected.add(q);
    }
  }
  let top = 0;
  for (const b of connected) {
    if (b === p.ground) continue;
    if (!b.paid && b.scale >= 1) {
      p.energy = Math.min(100, p.energy + 10);
      b.paid = true;
    }
    top = Math.max(top, ...b.vertices.map((v) => -v.y));
  }
  p.height = top;
}
function step() {
  const dt = 1 / 60;
  time += dt;
  while (queue.length && queue[0].at <= time) {
    let e = queue.shift();
    attack(e.p, e.id);
  }
  for (const p of players) {
    for (const [when, id] of [
      [180, 0],
      [183, 1],
      [186, 2],
    ])
      if (time >= when && time - dt < when) attack(p, id);
    let [l, r] = bindings[p.i];
    p.x = Math.max(
      -138,
      Math.min(138, p.x + (keys.has(r) - keys.has(l)) * dt * 165),
    );
    p.effects = p.effects.filter((e) => e.end > time);
    let effect = (id) => p.effects.some((e) => e.id === id);
    p.engine.gravity.y = effect(3)
      ? -1.1
      : eventName() === "Лунная стройка"
        ? 0.35
        : 1;
    p.engine.gravity.x = effect(0)
      ? 0.23 * (p.i ? 1 : -1)
      : effect(1)
        ? 1.35 * Math.sin(time * 25)
        : 0;
    for (let b of p.blocks)
      b.friction = eventName() === "Гололёд" || b.kind === 6 ? 0.02 : 1;
    Engine.update(p.engine, 1000 / 60);
    p.blocks = p.blocks.filter((b) => {
      if (b.position.y > 260 || Math.abs(b.position.x) > 490) {
        Composite.remove(p.engine.world, b);
        return false;
      }
      return true;
    });
    measure(p);
  }
  for (let a of particles) {
    a.x += a.dx * dt;
    a.y += a.dy * dt;
    a.dy += 240 * dt;
    a.life -= dt;
  }
  particles = particles.filter((a) => a.life > 0);
  zoom +=
    (Math.min(1, 295 / (Math.max(...players.map((p) => p.height)) || 1)) -
      zoom) *
    0.09;
  if (time >= 192) {
    mode = "end";
    button.textContent = "Ещё смена";
    button.hidden = false;
    tone(1000, 0.8);
  }
}
function score(p) {
  return Math.round(p.height / 10);
}
function drawPlayer(p) {
  const i = p.i,
    x = i ? 900 : 300,
    col = i ? red : gold,
    a = held(p),
    ready = time >= p.next && time < 180;
  c.save();
  c.beginPath();
  c.rect(i * 600, 0, 600, 597);
  c.clip();
  let px = x + p.x * zoom,
    py = 557 + a.y * zoom;
  crane(i, px, ready ? py : 0, a.w * zoom, a.h * zoom);
  c.save();
  c.translate(x, 557);
  c.scale(zoom, zoom);
  if (ready) {
    c.setLineDash([7, 7]);
    line(p.x, a.y, p.x, 0, "#20263866", 2 / zoom);
    c.setLineDash([]);
  }
  for (let b of p.blocks)
    item(b.kind, b.position.x, b.position.y, b.angle, b.scale);
  for (let f of particles)
    if (f.i === i) dot(f.x, f.y, f.life * 13, "#fffae1ad");
  if (ready) item(a.id, p.x, a.y, (p.angle * Math.PI) / 2, a.scale);
  c.restore();
  c.save();
  c.translate(x, 557);
  c.scale(zoom, 1);
  c.translate(-x, -557);
  base(x, i);
  c.restore();
  if (!ready && time < 180 && !p.effects.length)
    txt("Груз через " + Math.ceil(p.next - time) + " с", x, 142, 19, cream, 5);
  if (p.effects.some((e) => e.id === 0)) {
    for (let j = 0; j < 23; j++) {
      let wx = ((j * 109 + time * 630) % 680) - 340,
        wy = 166 + ((j * 77) % 370);
      line(x + (i ? wx : -wx), wy, x + (i ? wx : -wx) + 40, wy, "#ffffffe0", 3);
    }
  }
  if (p.effects.length)
    txt(p.effects.map((e) => attacks[e.id][0]).join(" + "), x, 143, 24, red, 6);
  c.restore();
  rect(x - 180, 13, 360, 49, cream, 14, 4);
  rect(x - 177, 16, 130, 43, col, 11);
  txt("ИГРОК " + (i + 1), x - 112, 38, 19);
  txt(score(p) + " м", x + 12, 38, 25);
  txt("⚡ " + p.energy, x + 120, 38, 22);
  let debts = queue.filter((e) => e.p === p);
  debts.forEach((e, j) =>
    txt(
      "↩ " + attacks[e.id][0] + "   " + Math.ceil(e.at - time) + " с",
      i ? 1093 : 107,
      205 + j * 25,
      16,
      cream,
      5,
    ),
  );
  let [name, cost] = attacks[p.sel];
  txt(
    p.until > time
      ? p.notice
      : time >= 160
        ? "Приём пакостей закрыт"
        : name + "   ⚡ " + cost,
    x,
    621,
    22,
    col,
  );
}
function overlay(title, sub) {
  rect(320, 205, 560, 310, cream, 25, 6);
  txt(title, 600, 292, 42);
  txt(sub, 600, 369, 20);
}
function render() {
  sky();
  if (mode === "intro") intro();
  else {
    players.forEach(drawPlayer);
    let left = Math.ceil(time < 180 ? 180 - time : 192 - time);
    rect(531, 10, 138, 56, ink, 14);
    txt(
      Math.floor(left / 60) + ":" + String(left % 60).padStart(2, "0"),
      600,
      40,
      30,
      cream,
    );
    let caption = time >= 180 ? "Проверка на прочность" : eventName() || "";
    if (caption) txt(caption, 600, 132, 24, cream, 6);
    else {
      txt("Esc • пауза", 600, 116, 15);
      txt(time < 160 ? "+10 за груз" : "Финал через", 600, 553, 16, cream, 4);
      txt(time < 160 ? "↩ через 20 с" : left + " с", 600, 575, 16, cream, 4);
    }
    if (mode === "pause") overlay("Перекур", "Время остановлено. Башни тоже.");
    if (mode === "end") {
      let [a, b] = players.map(score);
      overlay(
        a === b ? "Ничья!" : "Победил игрок " + (a > b ? 1 : 2),
        a + " м   •   " + b + " м     /     Смена окончена",
      );
    }
  }
  if (mode === "intro")
    txt(
      "3 минуты стройки   •   Выиграет самая высокая башня после финальной проверки",
      600,
      624,
      20,
      cream,
    );
  txt(
    "A D  кран     W  поворот     S  сброс     Q  выбор     E  атака",
    300,
    667,
    17,
    gold,
  );
  txt(
    "← →  кран     ↑  поворот     ↓  сброс     Shift  выбор     Enter  атака",
    900,
    667,
    16,
    red,
  );
}
function pause() {
  keys.clear();
  if (mode === "play") {
    mode = "pause";
    button.textContent = "Продолжить";
    button.hidden = false;
  } else if (mode === "pause") {
    mode = "play";
    button.hidden = true;
  }
}
button.onclick = () => (mode === "pause" ? pause() : start());
window.onblur = () => {
  if (mode === "play") pause();
};
window.onkeydown = (e) => {
  if (e.code === "Escape" && !e.repeat) {
    pause();
    return;
  }
  if (mode !== "play") return;
  e.preventDefault();
  if (e.repeat) return;
  keys.add(e.code);
  players.forEach((p) =>
    act(
      p,
      bindings[p.i].indexOf(e.code === "ShiftLeft" ? "ShiftRight" : e.code),
    ),
  );
};
window.onkeyup = (e) => keys.delete(e.code);
let last = performance.now(),
  carry = 0;
function frame(now) {
  let dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  anim += dt;
  if (mode === "play") carry += dt;
  while (carry >= 1 / 60 && mode === "play") {
    step();
    carry -= 1 / 60;
  }
  render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
