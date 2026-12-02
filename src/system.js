// Hephy's world is a dense, vivid landscape made only from filled ellipses.
// Forms have no strokes or outlines. One seed fixes the scene and its figures.

var palettes = {
  "Orange + dusky pink": {
    world: ["#713E52", "#A85762", "#CE705E", "#E98A5D", "#D88A91", "#B66F83", "#F0A875", "#E7B0A1"],
    animal: ["#F1AD86", "#D88A9D", "#E9B7A7", "#C87E92"],
    worldGradient: [[0, "#512F4B"], [0.52, "#A95762"], [1, "#F0A05E"]],
    balloonGradient: [[0, "#F8D1B2"], [0.48, "#E997A0"], [1, "#F0A05E"]]
  },
  "Light blue + pink": {
    world: ["#567C9B", "#78A8C2", "#9AC3D2", "#CC8FA9", "#E4ABC0", "#AFA0C2", "#84B9C7", "#E7C2CF"],
    animal: ["#B8E0EA", "#E7B9CE", "#D5C3E1", "#F1D3D9"],
    worldGradient: [[0, "#496C91"], [0.52, "#A48EBC"], [1, "#E7ABC2"]],
    balloonGradient: [[0, "#D8F0EE"], [0.5, "#B7D9EA"], [1, "#E8B3CB"]]
  }
};

function ellipse(pen, cx, cy, rx, ry, rotation, fill) {
  var c = Math.cos(rotation || 0), s = Math.sin(rotation || 0);
  var x1 = cx + rx * c, y1 = cy + rx * s;
  var x2 = cx - rx * c, y2 = cy - rx * s;
  var degrees = (rotation || 0) * 180 / Math.PI;
  pen.fill(fill).stroke("none").weight(0);
  pen.path("M " + x1 + " " + y1
    + " A " + rx + " " + ry + " " + degrees + " 0 1 " + x2 + " " + y2
    + " A " + rx + " " + ry + " " + degrees + " 0 1 " + x1 + " " + y1
    + " Z");
}

function choose(chance, list) {
  return list[chance.int(0, list.length - 1)];
}

function landscape(pen, chance, page, density, stretch, palette) {
  var w = page.width, h = page.height;
  var base = [
    [-0.08, 0.16, 0.72, 0.24], [0.94, 0.24, 0.62, 0.28],
    [0.12, 0.54, 0.66, 0.28], [0.91, 0.58, 0.67, 0.30],
    [0.20, 0.91, 0.78, 0.27], [0.88, 0.95, 0.70, 0.26]
  ];

  // Large volumes form distant, middle, and near regions of Hephy's world.
  base.forEach(function (b, i) {
    var scale = chance.range(0.92, 1.08);
    var color = palette.world[(i + chance.int(0, palette.world.length - 1)) % palette.world.length];
    if (i % 2 === 0) color = "url(#world-gradient)";
    ellipse(pen, w * b[0], h * b[1], w * b[2] * scale * stretch,
      h * b[3] * scale / Math.sqrt(stretch), chance.range(-0.12, 0.12), color);
  });

  // Swollen, linked volumes gather across the layered terrain.
  for (var cluster = 0; cluster < Math.round(12 + 9 * density); cluster++) {
    var x = chance.range(-12, w + 12), y = chance.range(25, h - 20);
    var rx = chance.range(10, 34) * stretch, ry = chance.range(7, 24) / Math.sqrt(stretch);
    var color = choose(chance, palette.world);
    if (chance.chance(0.32)) color = "url(#world-gradient)";
    ellipse(pen, x, y, rx, ry, chance.range(-0.4, 0.4), color);
    if (chance.chance(0.72)) {
      var side = chance.chance(0.5) ? -1 : 1;
      ellipse(pen, x + side * rx * 0.8, y + chance.range(-ry * 0.45, ry * 0.45),
        rx * 0.36, ry * 0.48, chance.range(-0.5, 0.5), choose(chance, palette.world));
    }
  }

  // Dense, repeated oval marks texture the whole landscape.
  var rows = Math.round(13 + 6 * density), cols = Math.round(8 + 6 * density);
  for (var row = 0; row < rows; row++) {
    var y = 12 + row * (h - 24) / (rows - 1), offset = row % 2 ? 13 : 0;
    for (var col = 0; col < cols; col++) {
      if (chance.chance(0.11)) continue;
      var px = 8 + col * (w - 16) / (cols - 1) + offset;
      var py = y + chance.range(-8, 8);
      var rx = chance.range(1.4, 4.6) * stretch;
      var ry = chance.range(1.2, 3.8) / Math.sqrt(stretch);
      ellipse(pen, px, py, rx, ry, chance.range(-1.1, 1.1), choose(chance, palette.world));
    }
  }
}

function drawHephy(pen, chance, cx, cy, unit, stretch, palette) {
  var animal = palette.animal;
  var gradient = "url(#balloon-gradient)";
  var bodyY = cy + chance.range(-7, 7) * unit;

  // Tail length and the number of ellipses composing it vary by seed.
  var tailParts = chance.int(1, 3);
  var tailLength = chance.range(50, 84) * unit;
  var tailTilt = chance.range(-0.38, 0.38);
  var rootX = cx - chance.range(58, 72) * unit;
  var rootY = bodyY - chance.range(-4, 8) * unit;
  var tailDX = Math.sin(tailTilt) * tailLength;
  var tailDY = -Math.cos(tailTilt) * tailLength;
  for (var t = 0; t < tailParts; t++) {
    var f = (t + 0.5) / tailParts;
    ellipse(pen, rootX + tailDX * f, rootY + tailDY * f,
      chance.range(4, 8) * unit, tailLength / tailParts * 0.68,
      tailTilt, animal[(t + 2) % animal.length]);
  }

  // The torso may be one long balloon or a chain of overlapping ellipses.
  var bodyParts = chance.int(1, 3);
  for (var b = 0; b < bodyParts; b++) {
    var bodyF = bodyParts === 1 ? 0.5 : b / (bodyParts - 1);
    var bodyX = cx + (-34 + 50 * bodyF) * unit * stretch;
    var bodyRX = bodyParts === 1 ? chance.range(48, 63) : chance.range(30, 43);
    ellipse(pen, bodyX, bodyY + chance.range(-4, 4) * unit,
      bodyRX * unit * stretch, chance.range(20, 29) * unit,
      chance.range(-0.12, 0.12), b === 0 ? gradient : animal[b % animal.length]);
  }

  // Two to four rounded legs keep each changing form legible as an animal.
  var legs = chance.int(2, 4);
  for (var l = 0; l < legs; l++) {
    var legF = legs === 1 ? 0.5 : l / (legs - 1);
    ellipse(pen, cx + (-43 + 77 * legF) * unit * stretch,
      bodyY + chance.range(40, 52) * unit * stretch,
      chance.range(18, 28) * unit, chance.range(25, 38) * unit * stretch,
      chance.range(-0.18, 0.18), animal[(l + 2) % animal.length]);
  }

  // Neck, head, and muzzle stay recognizable while their ellipse counts vary.
  var neckX = cx + chance.range(15, 32) * unit * stretch;
  var neckY = bodyY - chance.range(22, 34) * unit;
  ellipse(pen, neckX, neckY, chance.range(18, 28) * unit,
    chance.range(25, 39) * unit, chance.range(-0.2, 0.2), gradient);

  var headX = neckX + chance.range(1, 14) * unit;
  var headY = neckY - chance.range(27, 43) * unit;
  var headParts = chance.int(1, 2);
  for (var h = 0; h < headParts; h++) {
    ellipse(pen, headX + h * chance.range(-10, 10) * unit,
      headY + h * chance.range(-5, 7) * unit,
      chance.range(24, 34) * unit, chance.range(25, 36) * unit,
      chance.range(-0.16, 0.16), h === 0 ? gradient : animal[h % animal.length]);
  }
  var muzzleX = headX + chance.range(23, 35) * unit;
  var muzzleY = headY + chance.range(8, 20) * unit;
  ellipse(pen, muzzleX, muzzleY, chance.range(16, 25) * unit,
    chance.range(15, 23) * unit, chance.range(-0.1, 0.16), animal[3]);
  if (chance.chance(0.72)) {
    ellipse(pen, muzzleX + chance.range(17, 24) * unit, muzzleY,
      chance.range(3, 6) * unit, chance.range(3, 5) * unit,
      chance.range(-0.1, 0.1), animal[2]);
  }
}

export function draw(pen, p, chance, page) {
  var palette = palettes[p.hues] || palettes["Orange + dusky pink"];
  pen.linearGradient("world-gradient", palette.worldGradient);
  pen.linearGradient("balloon-gradient", palette.balloonGradient);
  var density = p.density || 1;
  var stretch = p.stretch || 1;
  landscape(pen, chance, page, density, stretch, palette);

  var count = Math.round(p.count || 4);
  var rows = count === 2 ? 1 : 2;
  var cols = 2;
  var slotW = page.width / cols, slotH = page.height / rows;
  var size = p.size || 0.82;
  var unit = Math.min((slotW - 24) / 220, (slotH - 24) / 205) * size;
  for (var i = 0; i < count; i++) {
    var row = Math.floor(i / cols), col = i % cols;
    var cx = slotW * (col + 0.5) + chance.range(-3, 3);
    var cy = slotH * (row + 0.5) + chance.range(-3, 3);
    drawHephy(pen, chance, cx, cy, unit * chance.range(0.96, 1.04), stretch, palette);
  }
}
