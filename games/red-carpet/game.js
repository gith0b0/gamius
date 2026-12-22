"use strict";
let players = Carpet.cast(),
  mode = "intro",
  paused = false,
  photos = [],
  index = 0,
  elapsed = 0,
  t = 0,
  last = 0,
  selected = 0,
  alt = false,
  cam = Carpet.camera(0, 0);
const held = new Set(),
  world = surface(2000, 1080),
  layers = [surface(2000, 1080), surface(2000, 1080)],
  sum = (a) => a.reduce((x, y) => x + y, 0);
const keys = (j) =>
  j
    ? [
        "ArrowLeft",
        "ArrowRight",
        "ArrowUp",
        "ArrowDown",
        alt ? "Numpad1" : "Enter",
        alt ? "Numpad2" : "ShiftRight",
      ]
    : [
        "KeyA",
        "KeyD",
        "KeyW",
        "KeyS",
        alt ? "KeyQ" : "KeyF",
        alt ? "KeyE" : "KeyG",
      ];
const axes = (j) => {
  let [l, r, u, d] = keys(j);
  return [+held.has(r) - held.has(l), +held.has(d) - held.has(u)];
};
function newShot() {
  players = Carpet.cast().map((p, j) => ({
    ...p,
    tickles: players[j].tickles,
    expression: players[j].expression,
    score: players[j].score,
  }));
  elapsed = 0;
  cam = Carpet.camera(index, 0);
  for (const p of players) Venue.move(p, index, 0, 0);
  mode = "live";
  paused = false;
  held.clear();
}
function start() {
  photos = [];
  players = Carpet.cast();
  index = selected = 0;
  newShot();
  scene();
}
function pause() {
  if (mode === "live" || mode === "review") {
    paused = !paused;
    held.clear();
  }
}
function shutter() {
  const ca = cos(cam.roll || 0),
    sa = sin(cam.roll || 0);
  let [a, b] = players,
    front = a.y > b.y ? 0 : 1;
  const obstruction = frontMask
    .getContext("2d")
    .getImageData(0, 0, 2000, 1080).data;
  let data = layers.map(
    (l) => l.getContext("2d").getImageData(0, 0, 2000, 1080).data,
  );
  const vis = players.map((p, j) => {
    let all = 0,
      count = 0;
    for (
      let y = Math.max(0, Math.floor(p.y - 500) * 2);
      y < Math.min(1080, (p.y + 80) * 2);
      y++
    )
      for (
        let x = Math.max(0, Math.floor(p.x - 260) * 2);
        x < Math.min(2000, (p.x + 260) * 2);
        x++
      ) {
        let k = (y * 2000 + x) * 4 + 3;
        if (data[j][k] < 128) continue;
        all++;
        if (
          Math.abs((x * 0.5 - cam.x) * ca + (y * 0.5 - cam.y) * sa) <
            cam.w / 2 &&
          Math.abs((y * 0.5 - cam.y) * ca - (x * 0.5 - cam.x) * sa) <
            cam.h / 2 &&
          obstruction[k] < 128 &&
          (j === front || data[1 - j][k] < 128)
        )
          count++;
      }
    return count / Math.max(1, all);
  });
  let pic = surface(1600, 1200);
  withCtx(pic, 1, () => crop(0, 0, 1600));
  let breakdown = players.map((p, j) =>
    Carpet.points(
      p,
      vis[j],
      Math.abs((p.x - cam.x) * ca + (p.y - p.lift - 130 - cam.y) * sa) / cam.w,
      vis[1 - j],
    ),
  );
  players.forEach((p, j) => (p.score += sum(breakdown[j])));
  let victim = players.find((p) => p.hit && vis[p.i] > 0.25),
    heading = victim
      ? [
          ["Щекотка века!", "Слёзы от смеха", "Икота на премьере"][
            victim.variant
          ],
          "Рога на премьере!",
          victim.i ? "Где мои очки?!" : "Цилиндр улетел!",
        ][victim.trick]
      : players.some((p) => p.miss && vis[p.i] > 0.2)
        ? "Мимо кассы!"
        : Math.max(...vis) < 0.1
          ? "Звёзды сбежали"
          : Math.min(...vis) < 0.2
            ? "Сольный выход"
            : players.some((p) => p.pose && p.style === 3)
              ? "Шпагат года"
              : players.some((p) => p.pose && p.style === 2)
                ? "Выше всех!"
                : players.some((p) => p.pose && p.style === 1)
                  ? "Любовь в объективе"
                  : index % 2
                    ? "Светский переполох"
                    : "Дуэт вечера";
  photos.push({
    pic,
    heading,
    breakdown,
    rank: sum(breakdown.flat()) + (victim ? 25 : 0),
  });
  mode = "review";
  elapsed = 0;
  held.clear();
}
function scene() {
  layers.forEach((l, j) =>
    withCtx(l, 2, () => {
      c.clearRect(0, 0, 1000, 540);
      actor(players[j], t, players[1 - j]);
    }),
  );
  withCtx(world, 2, () => {
    set(t);
    floorDecor(index, elapsed);
    for (let p of players) dot(p.x, p.y - p.lift, 70, "#380c2490", 12);
    for (let p of [...players].sort((a, b) => a.y - b.y))
      c.drawImage(layers[p.i], 0, 0, 1000, 540);
    for (let p of players) contact(p, players[1 - p.i], t);
    foreground(index, elapsed);
  });
}
function crop(x, y, w) {
  c.save();
  c.beginPath();
  c.rect(x, y, w, w * 0.75);
  c.clip();
  c.translate(x + w / 2, y + w * 0.375);
  c.rotate(-(cam.roll || 0));
  c.scale(w / cam.w, w / cam.w);
  c.drawImage(world, -cam.x, -cam.y, 1000, 540);
  c.restore();
}
function label(x, y, w, s, col = Y) {
  rect(x, y, w, 54, col, 14);
  text(s, x + w / 2, y + 28, 21, N, "center", "Arial", w - 18);
}
function title(s, x, y, n, f = W, w = 1300) {
  text(s, x, y, n, f, "center", "Georgia,serif", w);
}
function nav() {
  rect(0, 0, 1400, 80, "#190f20");
  text(document.body.dataset.solo ? "‹   МЕНЮ" : "‹   КАТАЛОГ", 101, 42, 19, Y);
  title("Держи фасон!", 700, 41, 39, W);
  text(
    mode === "intro"
      ? "КЛАВИШИ   •   Tab"
      : mode === "end"
        ? "ФИНАЛ"
        : paused
          ? "ПРОДОЛЖИТЬ   Esc"
          : "ПАУЗА   Esc",
    1268,
    42,
    19,
    Y,
  );
}
function how() {
  for (let j = 0; j < 2; j++) {
    let x = 30 + j * 680,
      buttons = j
        ? alt
          ? "1 и 2 Num"
          : "Enter и правый Shift"
        : alt
          ? "Q и E"
          : "F и G";
    rect(x, 675, 660, 102, "#36243b", 16, colors[j]);
    text(j ? "КРОЛИК" : "КОТ", x + 20, 702, 21, colors[j], "left");
    text(
      (j ? "Стрелки" : "WASD") + "   •   " + buttons + "   —   поза и пакость",
      x + 635,
      701,
      19,
      W,
      "right",
      "Arial",
      495,
    );
    text(
      "Без направления — улыбка, вбок — поцелуй, вверх — прыжок, вниз — шпагат",
      x + 330,
      746,
      18,
      W,
      "center",
      "Arial",
      627,
    );
  }
}
function intro() {
  withCtx(world, 2, () => {
    set(t);
    actor({ ...players[0], x: 354, y: 437, pose: 0.7, style: 0 }, t);
    actor({ ...players[1], x: 644, y: 461, pose: 0.7, style: 2 }, t);
  });
  c.drawImage(world, 150, 0, 1700, 1080, 28, 105, 728, 536);
  rect(28, 105, 728, 536, null, 4, Y, 3);
  rect(31, 544, 722, 95, "#1c1026dc");
  title("Премьера на миллион", 392, 581, 40, Y);
  text("9 СНИМКОВ    ✦    ДУЭЛЬ ДЛЯ ДВОИХ", 392, 618, 17);
  text("КАК ПОПАСТЬ НА ОБЛОЖКУ", 1080, 147, 30, Y);
  let lines = [
    "Встань в рамку. За секунду до вспышки",
    "рамка станет зелёной. Нажми позу за 0,7 с.",
    "Подойди и нажми пакость за 0,8 с.",
    "Сбоку — щекотка, сзади — рожки,",
    "спереди — взлетят очки или цилиндр.",
    "Уходи, прыгай или садись на шпагат,",
    "когда соперник замахнулся.",
  ];
  lines.forEach((s, i) =>
    text(
      s,
      808,
      211 + i * 38 + (i > 1 ? 13 : 0) + (i > 4 ? 13 : 0),
      23,
      i === 0 || i === 2 || i === 5 ? Y : W,
      "left",
      "Arial",
      550,
    ),
  );
  label(815, 542, 520, "На дорожку    •    Пробел");
  text("Tab   •   Сменить раскладку действий", 1075, 623, 18, colors[0]);
  how();
}
function live() {
  let left = cam.duration - elapsed;
  rect(25, 155, 750, 405, N, 4, Y);
  c.drawImage(world, 25, 155, 750, 405);
  at(
    25,
    155,
    0,
    () => {
      let x = cam.x - cam.w / 2,
        y = cam.y - cam.h / 2;
      c.save();
      c.beginPath();
      c.rect(0, 0, 1000, 540);
      c.translate(cam.x, cam.y);
      c.rotate(cam.roll || 0);
      c.translate(-cam.x, -cam.y);
      c.rect(x, y, cam.w, cam.h);
      c.fillStyle = "#16092185";
      c.fill("evenodd");
      rect(x, y, cam.w, cam.h, null, 1, left <= 1 ? M : W, 4);
      c.restore();
      for (let p of players) {
        let b = players[1 - p.i];
        if (p.wind) dot(p.x, p.y, 80, "#ffb1563b", 16, Y, 2);
        let s = p.wind
          ? "ЗАМАХ!"
          : p.hit
            ? Carpet.pranks[p.trick]
            : p.miss
              ? "МИМО!"
              : p.pose
                ? Carpet.poses[p.style]
                : p.success
                  ? "ЕСТЬ!"
                  : p.safe
                    ? "Защита"
                    : p.i
                      ? "Кролик"
                      : "Кот";
        let cx = Carpet.clamp(p.x, 80, 920);
        rect(cx - 76, p.y + 13, 152, 33, p.wind ? R : N, 12);
        text(s, cx, p.y + 30, 21, colors[p.i]);
      }
    },
    0.75,
  );
  text("СЦЕНА   /   " + (index + 1) + " ИЗ 9", 26, 117, 22, Y, "left");
  text(left < 1 ? "ПОЗА!" : Venue.names[index], 368, 117, 19, left < 1 ? M : W);
  text("Вспышка через " + left.toFixed(1) + " с", 774, 117, 22, W, "right");
  rect(25, 580, 750, 15, "#58374a", 7);
  rect(25, 580, (750 * left) / cam.duration, 15, left <= 1 ? M : Y, 7);
  text(Venue.hints[index], 400, 630, 20, W, "center", "Arial", 748);
  text("●  КАМЕРА", 810, 117, 21, left < 1 ? M : Y, "left");
  text(
    "Видимость 4   Поза 3   Центр 2   Пакость 1",
    1374,
    117,
    18,
    W,
    "right",
    "Arial",
    421,
  );
  crop(805, 155, 570);
  rect(805, 155, 570, 427.5, null, 3, left <= 1 ? M : W, 4);
  for (let j = 0; j < 2; j++) {
    let p = players[j],
      x = 25 + 690 * j,
      f = colors[j],
      k = keys(j),
      near = Carpet.close(p, players[1 - j]);
    rect(x, 675, 660, 102, "#392438", 17, f);
    text((j ? "Кролик" : "Кот") + "   " + p.score, x + 21, 706, 26, f, "left");
    let hint = p.wind
      ? "Замах!"
      : p.cd
        ? "Откат " + p.cd.toFixed(1) + " с"
        : near
          ? Carpet.pranks[Carpet.choose(p, players[1 - j])]
          : "Подойди ближе";
    text(
      (j
        ? alt
          ? "Num 1 / 2"
          : "Enter / пр. Shift"
        : alt
          ? "Q / E"
          : "F / G") +
        "    Поза  /  " +
        hint,
      x + 635,
      706,
      21,
      W,
      "right",
      "Arial",
      430,
    );
    text(
      "Без направления — улыбка     ↔ поцелуй     ↑ прыжок     ↓ шпагат",
      x + 330,
      751,
      20,
      f,
    );
  }
  text("Шкала до вспышки слева   •   Зелёная рамка — пора!", 1090, 629, 20, M);
}
function review() {
  let a = photos[index];
  c.drawImage(a.pic, 44, 110, 840, 630);
  rect(44, 110, 840, 630, null, 0, W, 5);
  title(a.heading, 1134, 171, 40, Y, 439);
  text("КАДР   " + (index + 1) + "   /   9", 1134, 233, 20);
  ["Кот", "Кролик"].forEach((n, j) =>
    text(n, 1212 + 108 * j, 304, 21, colors[j]),
  );
  ["Видимость", "Поза", "Центр", "Пакость", "За снимок", "Всего"].forEach(
    (s, i) => {
      text(s, 918, 358 + i * 56, 22, i === 4 ? Y : W, "left");
      a.breakdown.forEach((v, j) =>
        text(
          i === 5 ? players[j].score : i === 4 ? "+" + sum(v) : v[i],
          1212 + 108 * j,
          358 + i * 56,
          25,
          colors[j],
        ),
      );
    },
  );
  rect(918, 692, 440 * (1 - elapsed / 2.45), 8, Y, 4);
  if (elapsed < 0.16)
    rect(0, 0, 1400, 800, "rgba(255,245,215," + (1 - elapsed / 0.16) + ")");
}
function paper() {
  let a = photos[selected],
    diff = players[0].score - players[1].score;
  rect(0, 0, 1400, 800, "#fff1ce");
  rect(15, 15, 1370, 770, null, 0, N, 3);
  title("Светская хроника", 438, 68, 70, N);
  text("GAMIUS     /     СПЕЦВЫПУСК     № " + (selected + 1), 1115, 46, 20, N);
  text(
    (diff === 0 ? "Ничья" : diff > 0 ? "Кот победил" : "Кролик победил") +
      "   •   " +
      players[0].score +
      " : " +
      players[1].score,
    1115,
    86,
    31,
    N,
  );
  line(33, 123, 1367, 123, 6, N);
  c.drawImage(a.pic, 38, 145, 816, 612);
  title(a.heading, 1117, 189, 43, N, 467);
  text(
    "Кот   +" +
      sum(a.breakdown[0]) +
      "     /     Кролик   +" +
      sum(a.breakdown[1]),
    1116,
    244,
    21,
    N,
  );
  photos.forEach((p, i) => {
    let x = 881 + (i % 3) * 164,
      y = 289 + Math.floor(i / 3) * 138;
    c.drawImage(p.pic, x, y, 151, 113);
    if (i === selected) rect(x - 3, y - 3, 157, 119, null, 0, R, 5);
    rect(x, y, 28, 26, N);
    text(i + 1, x + 14, y + 13, 16);
  });
  title("★   На красной дорожке   ★", 1116, 730, 26, N);
}
function end() {
  at(130, 89, 0, paper, 0.81);
  text(document.body.dataset.solo ? "‹   МЕНЮ" : "‹   КАТАЛОГ", 103, 43, 19, Y);
  text("←   Выбирайте кадр стрелками или мышью   →", 700, 43, 21);
  label(140, 746, 340, "Кадр PNG    •    F", M);
  label(505, 746, 370, "Газета PNG    •    G");
  label(900, 746, 360, "Реванш    •    Пробел", W);
}
function save(news) {
  let out = photos[selected].pic;
  if (news) {
    out = surface(2800, 1600);
    withCtx(out, 2, paper);
  }
  out.toBlob((blob) => {
    if (!blob) return;
    let a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download =
      "Gamius-" + (news ? "Press" : "Frame") + "-" + (selected + 1) + ".png";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  });
}
function catalog() {
  if (document.body.dataset.solo) {
    players = Carpet.cast();
    mode = "intro";
    paused = false;
    held.clear();
  } else location.href = "../../index.html";
}
onkeydown = (e) => {
  let k = e.code;
  if (e.metaKey || e.altKey || e.ctrlKey) return;
  if (
    ![
      ...keys(0),
      ...keys(1),
      "Escape",
      "Space",
      "Tab",
      "KeyR",
      "KeyF",
      "KeyG",
      "KeyC",
    ].includes(k)
  )
    return;
  e.preventDefault();
  if (e.repeat) return;
  if (k === "KeyC") return catalog();
  if (k === "Escape") return pause();
  if (k === "Tab" && (mode === "intro" || paused)) {
    alt = !alt;
    held.clear();
    return;
  }
  if (k === "KeyR" && paused) return start();
  if (paused) return;
  if (k === "Space" && ["intro", "end"].includes(mode)) return start();
  if (mode === "end") {
    if (["KeyF", "KeyG"].includes(k)) save(k === "KeyG");
    else if (k.startsWith("Arrow"))
      selected =
        (selected +
          { ArrowLeft: 8, ArrowRight: 1, ArrowDown: 3, ArrowUp: 6 }[k]) %
        9;
    return;
  }
  if (mode !== "live") return;
  held.add(k);
  for (let j of [0, 1]) {
    let n = keys(j).indexOf(k);
    if (n < 4) continue;
    let [dx, dy] = axes(j);
    Carpet.act(
      players,
      j,
      n === 5 ? 4 : dy < 0 ? 2 : dy > 0 ? 3 : dx ? 1 : 0,
      dx || players[j].dir,
    );
  }
};
onkeyup = (e) => held.delete(e.code);
onblur = () => {
  if (!paused) pause();
};
root.onclick = (e) => {
  let r = root.getBoundingClientRect(),
    x = ((e.clientX - r.x) * 1400) / r.width,
    y = ((e.clientY - r.y) * 820) / r.height;
  if (y < 80 && x < 195) return catalog();
  if (mode === "intro") {
    if (x > 800 && y > 530 && y < 600) start();
    else if ((y < 80 && x > 1110) || (y >= 600 && y < 650 && x > 800))
      alt = !alt;
    return;
  }
  if (mode === "end") {
    if (y >= 746 && y < 800 && x >= 140 && x < 1260) {
      if (x < 480) save(false);
      else if (x >= 505 && x < 875) save(true);
      else if (x >= 900) start();
    }
    let col = Math.floor(((x - 130) / 0.81 - 881) / 164),
      row = Math.floor(((y - 89) / 0.81 - 289) / 138);
    if (col >= 0 && col < 3 && row >= 0 && row < 3) selected = row * 3 + col;
    return;
  }
  if ((y < 80 && x > 1100) || paused) pause();
};
function frame(now) {
  let dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (!paused) {
    t += dt;
    if (mode === "live") {
      let rem = Math.min(dt, cam.duration - elapsed);
      while (rem > 0) {
        let d = Math.min(rem, 1 / 90);
        Carpet.tick(players, [axes(0), axes(1)], d);
        for (let p of players)
          Venue.move(
            p,
            index,
            elapsed + Math.min(dt, cam.duration - elapsed) - rem + d,
            d,
          );
        rem -= d;
      }
      elapsed = Math.min(cam.duration, elapsed + dt);
      cam = Carpet.camera(index, elapsed);
      scene();
      if (elapsed >= cam.duration) shutter();
    } else if (mode === "review" && (elapsed += dt) >= 2.45) {
      if (index === 8) {
        mode = "end";
        selected = photos.reduce(
          (b, p, j) => (p.rank > photos[b].rank ? j : b),
          0,
        );
      } else {
        index++;
        newShot();
        scene();
      }
    }
  }
  withCtx(root, 1.5, () => {
    rect(0, 0, 1400, 820, N);
    if (mode !== "end") nav();
    ({ intro, live, review, end })[mode]();
    if (paused) {
      rect(0, 0, 1400, 820, "#140e20ed");
      title("Пауза", 700, 300, 75, Y);
      text(
        "Esc   Продолжить     /     R   Новый матч     /     C   В каталог",
        700,
        414,
        25,
      );
      text(
        "Tab   Сменить кнопки действий   •   " +
          (alt ? "Q E   /   Num 1 2" : "F G   /   Enter и правый Shift"),
        700,
        478,
        23,
        M,
      );
    }
  });
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
