const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const games = require("../platform/games");
test("Каталог содержит уникальные игры с обложками и точками входа", () => {
  assert.ok(games.length);
  assert.equal(new Set(games.map((g) => g.id)).size, games.length);
  for (const game of games) {
    assert.match(game.id, /^[a-z0-9]+(-[a-z0-9]+)*$/);
    assert.equal(game.controls.length, 2);
    for (const value of [
      game.title,
      game.description,
      game.genre,
      ...game.controls,
    ])
      assert.ok(value.trim());
    for (const file of ["index.html", "cover.png"])
      assert.ok(
        fs.statSync(path.join(__dirname, "../games", game.id, file)).size,
      );
  }
});
