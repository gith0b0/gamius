"use strict";
const [menu, play, help, bar, titleBox, sound, full, waves, hud, panel] = [
  "menu",
  "play",
  "help",
  "bar",
  "titleBox",
  "sound",
  "full",
  "waves",
  "hud",
  "panel",
].map((id) => document.getElementById(id));

const canvas = document.querySelector("canvas"),
  c = canvas.getContext("2d"),
  tau = 2 * Math.PI;
let W,
  H,
  S,
  X,
  Y,
  t = 0,
  seed = 1,
  bg = document.createElement("canvas");
function random() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}
function box(x, y, w, h, color) {
  c.fillStyle = color;
  c.fillRect(Math.round(x), Math.round(y), w, h);
}
function glow(x, y, r, color) {
  let g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, color.slice(0, 7) + "00");
  box(x - r, y - r, r * 2, r * 2, g);
}
function resize() {
  S = Math.min(innerWidth / 480, innerHeight / 300);
  W = canvas.width = Math.round(innerWidth / S);
  H = canvas.height = Math.round(innerHeight / S);
  X = W / 2;
  Y = H / 2;
  seed = 91;
  let sky = c.createLinearGradient(0, 0, 0, H);
  [
    "#0c102c",
    "#28205b",
    "#604594",
    "#ed8ba5",
    "#453b85",
    "#181632",
    "#0c0d21",
  ].forEach((v, i) => sky.addColorStop(i / 6, v));
  box(0, 0, W, H, sky);
  for (let i = 0; i < W; i++) {
    let x = random() * W,
      y = random() * H * 0.52;
    box(x, y, 1, 1, "#ffedff88");
    if (i % 20 === 0 && (y > H * 0.35 || Math.abs(x - X) > W * 0.26)) {
      box(x - 1, y, 3, 1, "#fff1cc");
      box(x, y - 2, 1, 5, "#fff1cc");
      glow(x, y, 7, "#ffc5ff66");
    }
  }
  const mx = W * 0.84,
    my = H * 0.22;
  glow(mx, my, 53, "#fff4bc44");
  for (let a = -16; a <= 16; a++)
    for (let b = -16; b <= 16; b++)
      if (a * a + b * b < 250 && (a - 7) ** 2 + (b + 6) ** 2 > 210)
        box(mx + a, my + b, 1, 1, "#ffeaba");
  for (let i = 0; i < 48; i++) {
    let x = random() * W,
      y = (0.34 + random() * 0.17) * H;
    for (let j = 0; j < 8; j++)
      box(
        x + j * 6,
        y - random() * 4,
        random() * 48,
        1 + random() * 3,
        "#ffb7de24",
      );
  }
  for (let k = 0; k < 3; k++) {
    let color = ["#765096", "#463673", "#282453"][k],
      noise = 0;
    for (let x = 0; x < W; x++) {
      noise = noise * 0.9 + random() * 3 - 1.5;
      let y =
        H * (0.45 + 0.046 * k) +
        Math.sin(x * 0.041 + k * 5) * 9 +
        Math.sin(x * 0.093 + k) * 5 +
        noise;
      box(x, y, 1, Math.ceil(H * 0.62 - y), color);
      if (k === 2 && random() < 0.28) pine(x, y, random() * 14 + 4, color);
    }
  }
  for (let i = 0; i < 1600; i++)
    box(
      random() * W,
      H * (0.62 + random() * 0.35),
      random() * 14,
      1,
      "#ac8df82b",
    );
  for (let i = 0; i < 200; i++)
    box(
      X + (random() - 0.5) * 110,
      H * 0.62 + random() * 48,
      random() * 13,
      1,
      "#ffc0ca42",
    );
  for (let k = 0; k < 2; k++)
    for (let x = 0; x < W; x += 2) {
      let f = Math.abs(x - X) / X,
        y = H * (0.95 - 0.32 * f * f + k * 0.1) + random() * 10,
        color = k ? "#0b0c20" : "#191838";
      box(x, y, 2, H, color);
      if (random() < 0.45) pine(x, y, 10 + random() * f * f * 95, color);
    }
  bg.width = W;
  bg.height = H;
  bg.getContext("2d").drawImage(canvas, 0, 0);
}
function pine(x, y, h, color) {
  box(x - 1, y - h, 2, h + 12, color);
  for (let i = 1; i < h; i++) {
    let r = Math.floor(i * 0.16 * (0.5 + (i % 9) / 15));
    box(x - r, y - h + i, r * 2 + 1, 2, color);
  }
}
onresize = resize;
resize();
const colors = ["#51ffe0", "#ff9c47"];
function island(x, y, color) {
  for (let i = -57; i <= 57; i++) {
    let h = (58 - Math.abs(i)) * 0.67 + random() * 5 + 6 * Math.sin(i * 0.34);
    box(x + i, y, 1, Math.max(4, h), "#100f2b");
    box(x + i, y, 1, Math.max(3, h * 0.55), i % 13 < 5 ? "#282048" : "#372754");
    box(x + i, y, 1, random() * 6 + 3, "#674682");
    box(x + i, y - 2, 1, 3, color);
    if (random() < 0.22) box(x + i, y - 2, 1, random() * 15, color + "88");
    if (Math.abs(i) > 21) box(x + i, y - random() * 6, 1, 5, color);
  }
}
function spirit(x, y, i, locked) {
  let color = colors[i];
  glow(x, y, 33, color + "77");
  c.save();
  c.translate(Math.round(x), Math.round(y));
  c.scale(i ? -1 : 1, 1);
  const rows = [
    "  ##      ##  ",
    "  ###    ###  ",
    "  ##########  ",
    " ############ ",
    "##############",
    "##############",
    "####  ####  ##",
    "####  ####  ##",
    "####  ####  ##",
    "##############",
    " ############ ",
    "  ##########  ",
    "  ###    ###  ",
  ];
  rows.forEach((row, j) =>
    [...row].forEach((a, k) => {
      if (a === "#")
        box(
          k - 7,
          j - 6,
          1,
          1,
          j < 3 ? "#fff5ce" : j > 10 ? (i ? "#ff673c" : "#21b5cf") : color,
        );
      else if (j >= 6 && j <= 8) box(k - 7, j - 6, 1, 1, "#191633");
    }),
  );
  if (locked) box(-9, 8, 18, 2, "white");
  c.restore();
}
function thread(a, b, sag) {
  for (let j = 0; j < 3; j++) {
    let g = c.createLinearGradient(a.x, a.y, b.x + 0.01, b.y);
    g.addColorStop(0, colors[0]);
    g.addColorStop(0.5, "#fff9fe");
    g.addColorStop(1, colors[1]);
    c.strokeStyle = g;
    c.lineWidth = j ? 1 : 4;
    c.globalAlpha = [0.2, 1, 0.6][j];
    c.beginPath();
    for (let k = 0; k <= 160; k++) {
      let u = k / 160;
      c.lineTo(
        a.x + (b.x - a.x) * u,
        a.y +
          (b.y - a.y) * u +
          sag *
            Math.sin(Math.PI * u) *
            (1 + 0.34 * Math.sin(14 * u + t * 3 + j * 3)),
      );
    }
    c.stroke();
  }
  c.globalAlpha = 1;
}
let audio,
  muted = false,
  active = false,
  level,
  players,
  targets,
  keys = new Set(),
  clock,
  historyLine,
  charge,
  hp,
  cool,
  delay;
function beep(f) {
  if (muted || !window.AudioContext) return;
  audio ??= new AudioContext();
  let o = audio.createOscillator(),
    g = audio.createGain();
  o.frequency.value = f;
  o.connect(g);
  g.connect(audio.destination);
  g.gain.value = 0.08;
  g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 0.45);
  o.start();
  o.stop(audio.currentTime + 0.46);
}
sound.onclick = () => {
  muted = !muted;
  waves.style.opacity = muted ? 0 : 1;
  beep(500);
  sound.blur();
};
full.onclick = () => {
  document.fullscreenElement
    ? document.exitFullscreen()
    : document.documentElement.requestFullscreen();
  full.blur();
};
const names = [
  "Первая искра",
  "Синхронность",
  "Встречный поток",
  "Созвездия",
  "Зеркало",
];
function start(n) {
  active = true;
  level = n;
  menu.hidden = titleBox.hidden = true;
  hud.hidden = bar.hidden = false;
  panel.close();
  keys.clear();
  clock = charge = cool = delay = 0;
  hp = 3;
  historyLine = [];
  players = [-65, 65].map((x) => ({ x, y: 54, vx: 0, vy: 0, lock: false }));
  targets = [
    [
      [0, 0],
      [-125, -50],
      [125, -50],
    ],
    [
      [-66, -42],
      [66, 42],
    ],
    [
      [-140, 0],
      [0, -52],
      [140, 0],
      [0, 52],
    ],
    [
      [-110, 42],
      [-35, -42],
      [35, -42],
      [110, 42],
    ],
    [[0, 0]],
  ][n].map(([x, y]) => ({ x, y }));
  beep(392);
}
function home() {
  active = false;
  panel.close();
  menu.hidden = titleBox.hidden = false;
  hud.hidden = bar.hidden = true;
}
function popup(label, content, action, fn) {
  keys.clear();
  panel.innerHTML =
    "<h2>" +
    label +
    "</h2><p>" +
    content +
    '</p><button class="play">' +
    action +
    "</button><br><button>В меню</button>";
  panel.children[2].onclick = fn;
  panel.lastChild.onclick = home;
  panel.showModal();
}
function instructions() {
  popup(
    active ? "Пауза" : "Как играть",
    "Бирюзовый — WASD, оранжевый — стрелки.<br>Q и Enter закрепляют и отпускают героя.<br><br>Разойдитесь, пока нить не выпрямится. Проведите лучом через ромбы. Если партнёр закрепился, можно описать дугу вокруг него.<br><br>Берегите обоих героев от красных шипов и призрачного луча. Сблизьтесь, чтобы замедлить опасность.",
    active ? "Продолжить" : "Играть",
    () => (active ? panel.close() : start(0)),
  );
}
play.onclick = () => start(0);
help.onclick = instructions;
panel.oncancel = (e) => {
  e.preventDefault();
  if (active && delay) return;
  panel.close();
};
onblur = () => {
  keys.clear();
  if (active && !panel.open) instructions();
};
onkeyup = (e) => keys.delete(e.code);
onkeydown = (e) => {
  if (panel.open) return;
  if (!active) {
    if (e.code === "Enter" && document.activeElement === document.body)
      start(0);
    return;
  }
  e.preventDefault();
  if (e.repeat) return;
  if (e.code === "Escape") return instructions();
  let i = ["KeyQ", "Enter"].indexOf(e.code);
  if (i >= 0) {
    players[i].lock = !players[i].lock;
    beep(260);
  }
  keys.add(e.code);
};
function diamond(p, color, size, spin = 0) {
  c.save();
  c.translate(p.x, p.y);
  glow(0, 0, 22, color + "77");
  c.rotate(Math.PI / 4 + spin);
  box(-size, -size, size * 2, size * 2, color);
  box(1 - size, 1 - size, size * 2 - 2, size * 2 - 2, "#382546");
  box(-2, -2, 4, 4, color);
  c.restore();
}
function game(dt) {
  c.translate(X, Y);
  box(-W, -H, W * 2, H * 2, "#09082399");
  c.strokeStyle = "#cec1ff55";
  c.strokeRect(-222, -89, 444, 186);
  if (dt) move(dt, players, keys);
  let [a, b] = players,
    d = distance(a, b),
    laser = d >= 160;
  clock += dt * (d < 70 ? 0.32 : 1);
  cool = Math.max(0, cool - dt);
  let danger = false;
  if (level === 4) {
    let boss = targets[0];
    boss.x = 97 * Math.sin(clock * 0.62);
    boss.y = 39 * Math.cos(clock * 1.1);
    if (dt)
      historyLine.push({
        time: clock,
        line: players.map(({ x, y }) => ({ x, y })),
      });
    while (historyLine.length > 1 && historyLine[1].time <= clock - 5)
      historyLine.shift();
    if (clock >= 5) {
      let line = historyLine[0].line;
      c.strokeStyle = "#ff476d";
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(line[0].x, line[0].y);
      c.lineTo(line[1].x, line[1].y);
      c.stroke();
      danger = players.some((p) => hit(p, line) < 7);
    }
  }
  for (let i = 0; i < (level === 2 ? 3 : level === 3 ? 2 : 0); i++) {
    let p = {
      x: (i - 1) * 115 + 55 * Math.sin(clock + i),
      y: 70 * Math.cos(clock * 1.6 + i),
    };
    diamond(p, "#ff335f", 7, clock);
    diamond(p, "#ff335f", 6, clock + 0.8);
    if (players.some((q) => distance(p, q) < 15)) danger = true;
  }
  if (danger && !cool && dt) {
    hp--;
    cool = 1.6;
    beep(100);
  }
  thread(a, b, laser ? 0 : Math.min(13, (160 - d) / 3));
  players.forEach((p, i) => {
    if (!cool || Math.floor(t * 9) % 2) spirit(p.x, p.y, i, p.lock);
  });
  let paired = level === 1 || level === 3;
  let group = targets.slice(0, paired ? 2 : targets.length);
  for (let p of targets) {
    p.lit = laser && hit(p, players) < 10;
    diamond(
      p,
      !group.includes(p) ? "#8884aa" : p.lit ? "#63ffbe" : "#ffdc68",
      level === 4 ? 10 : 6,
    );
    if (level === 4) {
      box(p.x - 5, p.y - 3, 10, 5, "#240f36");
      box(p.x - 2, p.y - 3, 4, 5, "#ff4267");
    }
  }
  if (dt) {
    if (paired || level === 4) {
      charge = group.every((p) => p.lit)
        ? charge + dt
        : Math.max(0, charge - dt * (paired ? 2 : 0.04));
      if (charge >= (paired ? 0.6 : 4)) {
        targets.splice(0, 2);
        charge = 0;
        beep(840);
      }
    } else
      targets = targets.filter((p) => {
        if (p.lit) beep(680);
        return !p.lit;
      });
  }
  let goal = paired
    ? "Соедините оба золотых ромба на 0,6 с"
    : level === 4
      ? "Держите луч на глазу · красное эхо через 5 с"
      : "Проведите натянутой нитью через ромбы";
  hud.innerHTML =
    "<b>0" + (level + 1) + " / 05　" + names[level] + "</b><br>" + goal;
  c.textAlign = "center";
  c.font = "bold 7px sans-serif";
  c.fillStyle = laser ? "#8bffdc" : "#ffdc79";
  c.fillText(
    (laser ? "ЛУЧ АКТИВЕН" : d < 70 ? "ЗАМЕДЛЕНИЕ" : "РАЗОЙДИТЕСЬ") +
      (level >= 2 ? "    ♥ " + hp : "") +
      (paired || level === 4
        ? "    " + Math.floor((charge / (paired ? 0.6 : 4)) * 100) + "%"
        : ""),
    0,
    111,
  );
  if (dt && (!hp || !targets.length)) {
    delay = 1;
    let end = level === 4;
    popup(
      !hp ? "Связь прервалась" : end ? "Вы прошли игру!" : "Уровень пройден",
      !hp
        ? "Избегайте красных объектов вместе."
        : end
          ? "Все пять испытаний позади."
          : "Дальше — «" + names[level + 1] + "»",
      !hp ? "Повторить" : end ? "Сначала" : "Дальше",
      () => start(!hp ? level : (level + 1) % 5),
    );
  }
}
let last = performance.now();
function frame(now) {
  let dt = Math.min(0.04, (now - last) / 1000);
  last = now;
  t += dt;
  c.drawImage(bg, 0, 0);
  c.save();
  seed = 341;
  if (active) game(panel.open ? 0 : dt);
  else {
    let pair = colors.map((color, i) => {
      let x = Math.round(X + (i ? 1 : -1) * 142),
        y = Math.round(Y + 26);
      island(x, y, color);
      c.fillStyle = color;
      c.font = "bold 8px monospace";
      c.textAlign = "center";
      c.fillText(i ? "← ↑ ↓ →" : "W A S D", x, y - 34);
      return { x, y: y - 13 + Math.sin(t * 2 + i) * 2 };
    });
    thread(...pair, 15);
    pair.forEach((p, i) => {
      c.save();
      c.translate(p.x, p.y);
      c.scale(1.6, 1.6);
      spirit(0, 0, i, false);
      c.restore();
    });
  }
  c.restore();
  for (let i = 0; i < 85; i++) {
    let x = random() * W + 6 * Math.sin(t + i),
      y = H * (0.4 + random() * 0.6) + 8 * Math.cos(t + i);
    c.globalAlpha = 0.5 + 0.45 * Math.sin(i + t * 2);
    glow(x, y, 4, "#ffbc5866");
    box(x, y, 1, 1, "#fff8ab");
  }
  c.globalAlpha = 1;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
