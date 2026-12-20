"use strict";
const container = document.querySelector("#games");
const template = document.querySelector("#card");
for (const game of games) {
  const card = template.content.firstElementChild.cloneNode(true);
  const path = "games/" + game.id + "/";
  card.href = path + "index.html";
  card.querySelector("img").src = path + "cover.png";
  card.querySelector("img").loading = "lazy";
  card.querySelector("small").textContent = game.genre;
  card.querySelector("h2").textContent = game.title;
  card.querySelector("p").textContent = game.description;
  for (const label of game.controls) {
    const keys = document.createElement("kbd");
    keys.textContent = label;
    card.querySelector(".controls").append(keys);
  }
  container.append(card);
}
