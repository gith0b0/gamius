"use strict";
const $ = (s) => document.querySelector(s),
  T = THREE,
  pi = Math.PI,
  tau = 2 * pi,
  sin = Math.sin,
  cos = Math.cos,
  hyp = Math.hypot;
const scene = new T.Scene(),
  camera = new T.OrthographicCamera(-13, 13, 7.8, -7.8, 0.1, 100),
  renderer = new T.WebGLRenderer({ canvas: $("canvas"), antialias: true });
renderer.setSize(1200, 720, false);
camera.position.set(0, 27, 22);
camera.lookAt(0, 0, 0);
const hemi = new T.HemisphereLight(0xfffaff, 0x83aacc, 2.1),
  sun = new T.DirectionalLight(0xfff5dc, 2.15);
sun.position.set(-7, 15, 7);
scene.add(hemi, sun);
const mats = new Map(),
  sphere = new T.SphereGeometry(1, 16, 12),
  cube = new T.BoxGeometry();
function group(parent = scene, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  parent.add(g);
  g.position.set(x, y, z);
  return g;
}
function mesh(g, geo, col, x, y, z, w, h, d) {
  if (!mats.has(col))
    mats.set(col, new T.MeshStandardMaterial({ color: col, roughness: 0.65 }));
  let m = new T.Mesh(geo, mats.get(col));
  g.add(m);
  m.position.set(x, y, z);
  m.scale.set(w, h, d);
  return m;
}
const ball = (g, col, ...v) => mesh(g, sphere, col, ...v),
  box = (g, col, ...v) => mesh(g, cube, col, ...v);
const navy = 0x17223e,
  white = 0xfffaf1,
  orange = 0xff8a16,
  pink = 0xff3559,
  mint = 0x14cf91,
  paint = [pink, mint];
function penguin(i) {
  let g = group(),
    b = group(g, 0, 0.84),
    wings = [],
    feet = [];
  ball(b, navy, 0, -0.08, 0, 0.69, 0.8, 0.59);
  ball(b, white, 0, -0.14, 0.24, 0.56, 0.67, 0.43);
  ball(b, navy, 0, 0.42, 0, 0.71, 0.67, 0.63);
  for (let s of [-1, 1]) {
    ball(b, white, s * 0.21, 0.41, 0.39, 0.34, 0.41, 0.28);
    ball(b, 0x111124, s * 0.245, 0.46, 0.645, 0.075, 0.105, 0.05);
    ball(b, white, s * 0.245 - 0.02, 0.5, 0.684, 0.021, 0.027, 0.02);
    ball(b, 0xff909e, s * 0.39, 0.32, 0.605, 0.085, 0.045, 0.03);
    wings.push(ball(b, navy, s * 0.65, -0.08, 0, 0.17, 0.48, 0.26));
    feet.push(ball(b, orange, s * 0.26, -0.75, 0.19, 0.22, 0.11, 0.34));
  }
  ball(b, orange, 0, 0.33, 0.693, 0.17, 0.088, 0.145);
  ball(b, paint[i], 0, 0.04, 0, 0.735, 0.145, 0.69);
  ball(b, paint[i], 0, 0.89, -0.04, 0.61, 0.41, 0.56);
  ball(b, paint[i], 0, 0.81, 0.01, 0.725, 0.155, 0.67);
  ball(b, white, 0, 1.34, -0.07, 0.2, 0.2, 0.2);
  const shadow = ball(g, 0x83c9e6, 0, 0.035, 0, 0.8, 0.02, 0.58);
  let ring = mesh(
    g,
    new T.TorusGeometry(0.86, 0.045, 6, 64),
    paint[i],
    0,
    0.07,
    0,
    1,
    1,
    1,
  );
  ring.rotation.x = pi / 2;
  const balloon = group(g, 0, 2.9);
  ball(balloon, 0xff5588, 0, 0, 0, 0.4, 0.55, 0.4);
  box(balloon, white, 0, -0.75, 0, 0.022, 0.65, 0.022);
  const bomb = group(g, 0, 2.85);
  box(bomb, pink, 0, 0, 0, 0.43, 0.84, 0.43);
  ball(bomb, orange, 0, 0.53, 0, 0.14, 0.21, 0.14);
  return { g, b, wings, feet, ring, shadow, balloon, bomb };
}
const models = [penguin(0), penguin(1)];
scene.background = new T.Color(0x107db7);
const ocean = box(scene, 0x0079b0, 0, -1.23, 0, 50, 0.1, 50);
const waves = [];
for (let j = 0; j < 175; j++) {
  let x = Math.random() * 30 - 15,
    z = Math.random() * 22 - 11;
  waves.push(
    ball(
      scene,
      j % 3 ? 0x2d99ca : 0x63cade,
      x,
      -1.16,
      z,
      0.1 + Math.random() * 0.56,
      0.035,
      0.038,
    ),
  );
}
for (let s of [-1, 1])
  for (let j = 0; j < 8; j++) {
    let g = group(scene, s * (9 + Math.random() * 5), -1.19, j * 2.9 - 11);
    let size = 0.35 + Math.random() * 1.25;
    mesh(
      g,
      new T.CylinderGeometry(size, size * 1.25, 0.48, 6),
      0x6ac9ec,
      0,
      0,
      0,
      1,
      1,
      1,
    );
    mesh(
      g,
      new T.CylinderGeometry(size * 0.91, size, 0.15, 6),
      0xdfebff,
      0,
      0.31,
      0,
      1,
      1,
      1,
    );
    if (j % 3 === 0)
      mesh(
        g,
        new T.ConeGeometry(size * 0.77, size * 1.55, 5),
        0xb2eaff,
        0,
        0.3 + size * 0.7,
        0,
        1,
        1,
        1,
      );
  }
const floe = group(),
  walrus = group(),
  whale = group();
ball(walrus, 0xab644a, 0, 0.52, 0, 1.34, 0.9, 1.32);
for (let s of [-1, 1]) {
  ball(walrus, navy, s * 0.45, 1.17, 0.54, 0.11, 0.13, 0.11);
  ball(walrus, 0xe89c63, s * 0.23, 0.87, 1.01, 0.36, 0.33, 0.34);
  ball(walrus, white, s * 0.32, 0.54, 1.18, 0.096, 0.46, 0.095);
  ball(whale, 0x3371a6, s * 1.15, 0, -7.9, 1.5, 0.4, 0.85).rotation.y =
    -s * 0.48;
  ball(whale, navy, s * 1.5, -0.27, 7.22, 0.19, 0.18, 0.19);
}
ball(walrus, navy, 0, 1.06, 1.23, 0.2, 0.14, 0.14);
ball(whale, 0x478cc8, 0, -0.74, 0, 7.53, 0.81, 7.5);
const names = [
  "Хрустящий круг",
  "Два берега",
  "Дырявый бублик",
  "Сонный кит",
  "Дядя Морж",
];
function build(id) {
  for (let m of [...floe.children]) {
    if (m.geometry !== cube && m.geometry !== sphere) m.geometry.dispose();
    floe.remove(m);
  }
  walrus.visible = id === 4;
  whale.visible = id === 3;
  let sh = new T.Shape();
  if (id === 1) {
    for (let [x, z] of [
      [-8, -4],
      [-1.6, -4],
      [-1.6, -1.55],
      [1.6, -1.55],
      [1.6, -4],
      [8, -4],
      [8, 4],
      [1.6, 4],
      [1.6, 1.55],
      [-1.6, 1.55],
      [-1.6, 4],
      [-8, 4],
    ]) {
      if (x === -8 && z === -4) sh.moveTo(x, z);
      else sh.lineTo(x, z);
    }
    sh.closePath();
  } else {
    sh.absarc(0, 0, 7.25, 0, tau, false);
    if (id === 2) {
      let hole = new T.Path();
      hole.absarc(0, 0, 1.95, 0, tau, true);
      sh.holes.push(hole);
    }
  }
  for (let [y, depth, col] of [
    [-0.19, 0.72, 0x53bde7],
    [0, 0.2, 0xb4e3fa],
  ]) {
    let m = mesh(
      floe,
      new T.ExtrudeGeometry(sh, {
        depth,
        bevelEnabled: false,
        curveSegments: 32,
      }),
      col,
      0,
      y - depth,
      0,
      1,
      1,
      1,
    );
    m.rotation.x = -pi / 2;
  }
  for (let i = 0; i < 28; i++) {
    let a = (i * tau) / 28,
      r = 6.9;
    if (id === 1) break;
    box(
      floe,
      i % 2 ? white : 0x72bfe9,
      sin(a) * r,
      0.01,
      cos(a) * r,
      0.55,
      0.018,
      0.13,
    ).rotation.y = a;
    if (i % 3 === 0)
      box(
        floe,
        0x81cee9,
        sin(a) * 5.8,
        0.01,
        cos(a) * 5.8,
        0.045,
        0.016,
        2.4,
      ).rotation.y = a + 0.29;
  }
}
const items = [
  "Рыба",
  "Масло",
  "Вантуз",
  "Шарик",
  "Перчатка",
  "Птенец",
  "Динамит",
];
const present = group(),
  baby = penguin(1),
  oil = group();
box(present, 0xffbb1b, 0, 0, 0, 0.98, 0.93, 0.98);
box(present, pink, 0, 0, 0, 0.22, 0.97, 1);
box(present, pink, 0, 0.41, 0, 1.02, 0.16, 1.02);
for (let i of [-1, 1])
  ball(present, pink, i * 0.17, 0.6, 0, 0.22, 0.125, 0.11).rotation.z = i * 0.6;
baby.g.scale.setScalar(0.52);
baby.balloon.visible = baby.bomb.visible = false;
ball(oil, 0xffd75d, 0, 0.056, 0, 1.5, 0.04, 1.5);
const spray = Array.from({ length: 34 }, () =>
  ball(scene, white, 0, -10, 0, 0.1, 0.1, 0.1),
);
let state,
  paused = false,
  score,
  players,
  level,
  round,
  time,
  size,
  wait,
  clock = 0,
  notice = "",
  ttl = 0,
  grab,
  loot,
  chick,
  grease,
  blast,
  splash,
  muted = false,
  audio,
  next,
  hitLock;
const keys = new Set(),
  controls = [
    ["KeyA", "KeyD", "KeyW", "KeyS", "KeyF", "KeyG"],
    ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "KeyK", "KeyL"],
  ];
const dist = (a, b) => hyp(a.x - b.x, a.z - b.z),
  down = (p, k) => keys.has(controls[p.i][k]);
function noise(f, end, d = 0.16) {
  if (muted || !window.AudioContext) return;
  audio ??= new AudioContext();
  const a = audio.createOscillator(),
    v = audio.createGain();
  a.type = "triangle";
  a.connect(v);
  v.connect(audio.destination);
  a.frequency.value = f;
  a.frequency.exponentialRampToValueAtTime(end, audio.currentTime + d);
  v.gain.value = 0.26;
  v.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + d);
  a.start();
  a.stop(audio.currentTime + d);
}
function say(s, d = 1) {
  notice = s;
  ttl = d;
}
function init() {
  time = 0;
  size = 1;
  wait = 1.35;
  next = 3;
  hitLock = 0;
  ttl = 0;
  grab = loot = chick = grease = blast = splash = null;
  players = [0, 1].map((i) => ({
    i,
    x: i ? 3.9 : -3.9,
    z: 0,
    v: 0,
    w: 0,
    a: i ? -pi / 2 : pi / 2,
    cd: 0,
    dash: 0,
    stun: 0,
    fake: 0,
    guard: 0,
    light: 0,
    glove: 0,
    out: false,
  }));
  level = round % 5;
  build(level);
  keys.clear();
}
function panel(title, sub, label) {
  $("section").hidden = false;
  $("h1").textContent = title;
  $("#sub").textContent = sub;
  $("#go").textContent = label;
  $("#back").hidden = state === "menu";
}
function menu() {
  paused = false;
  round = 0;
  score = [0, 0];
  init();
  state = "menu";
  panel(
    "ТОНКИЙ ЛЁД!",
    "Два пингвина. Одна льдина. До пяти побед.",
    "▶　Играть вдвоём",
  );
}
menu();
$("#go").onclick = () => {
  if (!paused) {
    round = 0;
    score = [0, 0];
    init();
    state = "fight";
  }
  paused = false;
  $("section").hidden = true;
  noise(220, 670);
};
$("#back").onclick = menu;
$("#help").onclick = (e) => {
  keys.clear();
  e.target.blur();
  $("dialog").showModal();
};
$("dialog button").onclick = () => $("dialog").close();
$("#sound").onclick = (e) => {
  muted = !muted;
  e.target.textContent = muted ? "Без звука" : "Звук вкл.";
  e.target.blur();
  noise(520, 760);
};
function pause() {
  if (!["fight", "fall"].includes(state)) return;
  keys.clear();
  paused = !paused;
  if (paused) panel("ПЕРЕРЫВ", "Ласты отдыхают", "Продолжить");
  else $("section").hidden = true;
}
onblur = () => {
  if (!paused && !$("dialog").open) pause();
};
onkeyup = (e) => keys.delete(e.code);
function axis(p) {
  return [down(p, 1) - down(p, 0), down(p, 3) - down(p, 2)];
}
onkeydown = (e) => {
  if ($("dialog").open || e.repeat) return;
  if (e.code === "Escape") {
    pause();
    return;
  }
  if (paused || state !== "fight") return;
  e.preventDefault();
  keys.add(e.code);
  for (let p of players) {
    if (
      !down(p, 4) ||
      !controls[p.i].slice(4).includes(e.code) ||
      wait > 0 ||
      p.stun > 0
    )
      continue;
    if (grab && grab.p !== p && p.cd <= 0) {
      grab = null;
      p.cd = 1.6;
      p.guard = 0.6;
      say("ВЫСКОЛЬЗНУЛ!");
      continue;
    }
    if (down(p, 5) && (p.cd <= 0 || p.dash > 0.29)) {
      grab = null;
      p.fake = 0.65;
      p.cd = 2;
      p.dash = 0;
      p.v = p.w = 0;
      noise(420, 80);
      continue;
    }
    if (p.cd > 0 || grab?.p === p || grab) continue;
    let [x, z] = axis(p),
      q = players[1 - p.i];
    p.a = x || z ? Math.atan2(x, z) : Math.atan2(q.x - p.x, q.z - p.z);
    p.v = sin(p.a) * 14;
    p.w = cos(p.a) * 14;
    p.cd = 1.55;
    p.dash = 0.38;
    noise(620, 130);
  }
};
function push(p, x, z, power) {
  let f = (power * (p.light > 0 ? 1.55 : 1)) / (hyp(x, z) || 1);
  p.v += x * f;
  p.w += z * f;
  p.stun = 0.21;
  p.dash = 0;
}
function inside(x, z) {
  x /= size;
  z /= size;
  if (level === 1)
    return Math.abs(x) <= 8 && Math.abs(z) <= (Math.abs(x) < 1.6 ? 1.55 : 4);
  let r = hyp(x, z);
  return r <= 7.25 && (level !== 2 || r >= 1.95);
}
function pickup(p) {
  let q = players[1 - p.i],
    id = loot.id;
  say((p.i ? "Мятный" : "Красный") + " • " + items[id] + "!");
  noise(480, 1040);
  if (id === 0) push(q, q.x - p.x, q.z - p.z, 8);
  if (id === 1) grease = { x: p.x, z: p.z, end: time + 6 };
  if (id === 2) push(q, p.x - q.x, p.z - q.z, 11);
  if (id === 3) q.light = 5;
  if (id === 4) p.glove = 7;
  if (id === 5) chick = { x: p.x, z: p.z, target: q, end: time + 7 };
  if (id === 6) blast = { p, end: time + 4 };
  loot = null;
  next = time + 5;
}
function impact() {
  let [a, b] = players,
    d = dist(a, b),
    x = (b.x - a.x) / (d || 1),
    z = (b.z - a.z) / (d || 1);
  if (grab) {
    let { p, angle, age } = grab,
      q = players[1 - p.i];
    angle += 0.099 * (p.i ? -1 : 1);
    grab.angle = angle;
    grab.age += 1 / 120;
    q.x = p.x + sin(angle) * 1.51;
    q.z = p.z + cos(angle) * 1.51;
    q.v = q.w = 0;
    p.a = angle;
    if (!down(p, 5) || age > 0.86) {
      push(q, sin(angle), cos(angle), 11);
      p.guard = q.guard = 0.65;
      grab = null;
      noise(260, 960);
    }
    return;
  }
  if (d < 1.78 && hitLock <= 0) {
    for (let p of players) {
      let q = players[1 - p.i];
      if (
        down(p, 5) &&
        p.guard <= 0 &&
        q.guard <= 0 &&
        p.stun <= 0 &&
        q.dash <= 0 &&
        q.fake <= 0 &&
        p.fake <= 0 &&
        !(down(q, 5) && !q.stun)
      ) {
        grab = { p, angle: Math.atan2(q.x - p.x, q.z - p.z), age: 0 };
        p.v = p.w = 0;
        noise(250, 510);
        return;
      }
    }
  }
  if (d >= 1.38) return;
  let gap = (1.39 - d) / 2;
  a.x -= x * gap;
  a.z -= z * gap;
  b.x += x * gap;
  b.z += z * gap;
  let relative = (a.v - b.v) * x + (a.w - b.w) * z;
  if (relative <= 0) return;
  let power = Math.max(0.91 * relative, 2);
  let force = (p) =>
    p.fake > 0 ? 1.85 : p.glove > 0 ? 1.65 : p.dash > 0 ? 1.18 : 1;
  let fa = force(a),
    fb = force(b);
  push(a, -x, -z, (power * fb) / fa);
  push(b, x, z, (power * fa) / fb);
  if (a.fake || b.fake) say("А Я ЖИВОЙ!");
  a.fake = b.fake = a.glove = b.glove = 0;
  if (hitLock <= 0) {
    noise(175, 45, 0.22);
    if (blast) {
      blast.p = players[1 - blast.p.i];
      say("ЛОВИ ПОДАРОК!", 0.5);
    }
  }
  hitLock = 0.21;
}
function tick() {
  const dt = 1 / 120;
  clock += dt;
  ttl -= dt;
  if (state === "menu" || state === "end") return;
  if (state === "fall") {
    if ((wait -= dt) <= 0) {
      if (score.includes(5)) {
        state = "end";
        panel(
          score[0] === 5 ? "КРАСНЫЙ!" : "МЯТНЫЙ!",
          "Победа　•　" + score.join(" : "),
          "Реванш",
        );
      } else {
        round++;
        init();
        state = "fight";
      }
    }
    return;
  }
  if (wait > 0) {
    wait = Math.max(0, wait - dt);
    return;
  }
  time += dt;
  hitLock -= dt;
  size = Math.max(0.13, 1 - Math.max(0, time - 9) * 0.031);
  if (level === 3) size *= 1 - 0.31 * Math.pow(Math.max(0, sin(time * 1.3)), 5);
  if (level === 1 && time > 10 && time < 11) say("МОСТ ТАЕТ!", 0.1);
  if (time > 35) say("РАСКОЛ ЧЕРЕЗ " + Math.ceil(38 - time), 0.1);
  if (time >= next && !loot) {
    let a = Math.random() * tau;
    loot = {
      id: Math.floor(Math.random() * 7),
      x: cos(a) * 3 * size,
      z: sin(a) * (level === 1 ? 1 : 3) * size,
    };
  }
  if (loot && !inside(loot.x, loot.z)) {
    loot = null;
    next = time + 1;
  }
  if (grease && time > grease.end) grease = null;
  if (blast && time >= blast.end) {
    let p = blast.p;
    push(p, p.x || 0.1, p.z, 14);
    blast = null;
    grab = null;
    say("БАБАХ!");
    noise(120, 25, 0.5);
  }
  if (chick) {
    let q = chick.target,
      d = dist(chick, q);
    if (d < 1) {
      push(q, q.x - chick.x, q.z - chick.z, 8);
      chick = null;
      noise(1350, 540);
    } else if (time > chick.end) chick = null;
    else {
      chick.x += ((q.x - chick.x) * dt * 4) / d;
      chick.z += ((q.z - chick.z) * dt * 4) / d;
    }
  }
  for (let p of players) {
    for (let k of ["dash", "fake", "light", "glove", "guard", "stun", "cd"])
      p[k] = Math.max(0, p[k] - dt);
    let [x, z] = axis(p),
      m = hyp(x, z),
      slip = grease && dist(grease, p) < 1.5;
    if (m && !p.stun && !p.dash && !p.fake && !grab) {
      p.a = Math.atan2(x, z);
      p.v += (x / m) * dt * 14;
      p.w += (z / m) * dt * 14;
    }
    let drag = slip
      ? 0.12
      : p.stun || p.dash
        ? 0.7
        : down(p, 5)
          ? 14
          : m
            ? 2.45
            : 1.55;
    p.v *= 1 - dt * drag;
    p.w *= 1 - dt * drag;
    p.x += dt * p.v;
    p.z += dt * p.w;
    if (level === 2) {
      let u = p.x;
      p.x -= p.z * dt * 0.36;
      p.z += u * dt * 0.36;
    }
    if (level === 4 && hyp(p.x, p.z) < 1.96 * size) {
      let a = Math.atan2(p.x, p.z);
      p.x = sin(a) * 2 * size;
      p.z = cos(a) * 2 * size;
      p.v = sin(a) * 7;
      p.w = cos(a) * 7;
      noise(98, 180);
    }
    if (loot && dist(p, loot) < 1) pickup(p);
  }
  impact();
  for (let p of players) p.out = time >= 38 || !inside(p.x, p.z);
  if (players.some((p) => p.out)) {
    let w = players.find((p) => !p.out);
    if (w) score[w.i]++;
    state = "fall";
    wait = 1.45;
    splash = players.find((p) => p.out);
    noise(710, 36, 0.48);
    say(
      w
        ? (w.i ? "МЯТНЫЙ" : "КРАСНЫЙ") +
            " +1　•　" +
            ["БУЛЬК!", "ЛАСТЫ ВВЕРХ!", "НА РЫБАЛКУ!"][round % 3]
        : "ОБА В ВОДЕ!",
      1.45,
    );
  }
}
function render() {
  let intro = state === "menu" || state === "end",
    hidden = intro || paused;
  $("#score").hidden = hidden;
  $("#score").textContent =
    "🔴 " + score[0] + "　 " + names[level] + "　 " + score[1] + " 🟢";
  const msg =
    ttl > 0
      ? notice
      : wait > 0
        ? "На старт!"
        : blast
          ? "Динамит • " + Math.ceil(blast.end - time)
          : loot
            ? items[loot.id]
            : time > 9
              ? "Лёд тает!"
              : "";
  $("#banner").hidden = hidden || !msg;
  $("#banner").textContent = msg;
  floe.scale.set(size, 1, size);
  floe.rotation.y = level === 2 ? -time * 0.36 : 0;
  whale.scale.set(size, 1, size);
  walrus.scale.setScalar(size);
  floe.visible = level !== 3;
  waves.forEach((v, i) => (v.position.y = -1.16 + 0.044 * sin(i + clock * 2)));
  for (let p of players) {
    let m = models[p.i],
      speed = hyp(p.v, p.w),
      k = p.i ? 1 : -1;
    m.g.position.set(
      intro ? k * 4.85 : p.x,
      intro ? 0.15 : p.out ? -Math.min(5, (1.45 - wait) * 4) : 0,
      intro ? 2 : p.z,
    );
    m.g.scale.setScalar(intro ? 2.16 : 1);
    m.g.rotation.y = intro ? -k * 0.37 : p.a;
    m.b.rotation.x = intro ? -0.68 : p.dash ? 1.32 : p.fake ? -1.4 : -0.24;
    m.b.rotation.z =
      p.out && !intro
        ? clock * 9
        : sin(clock * (intro ? 3 : 12)) *
          (intro ? 0.1 : Math.min(0.13, speed * 0.025));
    m.b.position.y = 0.84 + (intro ? 0.085 * sin(clock * 4 + k) : 0);
    m.wings.forEach(
      (w, i) =>
        (w.rotation.z =
          (i ? 1 : -1) *
          (0.4 + (intro || p.stun ? 1 + 0.7 * sin(clock * 9) : speed * 0.06))),
    );
    m.feet.forEach(
      (f, i) =>
        (f.position.z =
          0.19 + sin(clock * 18 + i * pi) * Math.min(0.12, speed * 0.03)),
    );
    m.balloon.visible = !intro && p.light > 0;
    m.bomb.visible = !intro && blast?.p === p;
    m.ring.visible = !intro && !p.out;
    m.shadow.visible = !p.out || intro;
    m.ring.geometry.setDrawRange(
      0,
      Math.floor(64 * (1 - Math.min(1, p.cd / 1.55))) * 36,
    );
    m.ring.material = mats.get(p.glove ? orange : paint[p.i]);
  }
  present.visible = !!loot && !intro;
  if (loot) {
    present.position.set(loot.x, 0.72 + sin(clock * 4) * 0.1, loot.z);
    present.rotation.y = clock * 2;
  }
  baby.g.visible = !!chick && !intro;
  if (chick) baby.g.position.set(chick.x, 0.15, chick.z);
  oil.visible = !!grease && !intro;
  if (grease) oil.position.set(grease.x, 0, grease.z);
  spray.forEach((v, i) => {
    v.visible = !!splash && state === "fall";
    if (v.visible) {
      let t = 1.45 - wait;
      v.position.set(
        splash.x + sin(i * 4) * t * 3,
        (5 + (i % 6)) * t - 12 * t * t - 0.7,
        splash.z + cos(i * 4) * t * 3,
      );
    }
  });
  renderer.render(scene, camera);
}
let last = performance.now(),
  carry = 0;
function frame(now) {
  if (!paused && !$("dialog").open) {
    carry += Math.min(0.1, (now - last) / 1000);
    while (carry >= 1 / 120) {
      tick();
      carry -= 1 / 120;
    }
    render();
  }
  last = now;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
