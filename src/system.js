// Hephy's world: a saturated, patterned fictional landscape entered through
// the convex balloon animal. Every closed form is an ellipse; reflections are arcs.

var worldColors = [
  "#6B43A8", "#315FAF", "#12A99B", "#F16A83",
  "#F2B943", "#B4D94C", "#51C9D5", "#DA78C5"
];

function ellipse(pen, cx, cy, rx, ry, rotation, fill, stroke, weight) {
  var c = Math.cos(rotation || 0), s = Math.sin(rotation || 0);
  var x1 = cx + rx * c, y1 = cy + rx * s;
  var x2 = cx - rx * c, y2 = cy - rx * s;
  var degrees = (rotation || 0) * 180 / Math.PI;
  pen.fill(fill || "none").stroke(stroke || "none").weight(weight || 0.15);
  pen.path("M " + x1 + " " + y1
    + " A " + rx + " " + ry + " " + degrees + " 0 1 " + x2 + " " + y2
    + " A " + rx + " " + ry + " " + degrees + " 0 1 " + x1 + " " + y1
    + " Z");
}

function arc(pen, cx, cy, rx, ry, start, end, color, weight) {
  var x1 = cx + Math.cos(start) * rx;
  var y1 = cy + Math.sin(start) * ry;
  var x2 = cx + Math.cos(end) * rx;
  var y2 = cy + Math.sin(end) * ry;
  var large = Math.abs(end - start) > Math.PI ? 1 : 0;
  var sweep = end >= start ? 1 : 0;
  pen.fill("none").stroke(color).weight(weight || 0.22);
  pen.path("M " + x1 + " " + y1 + " A " + rx + " " + ry
    + " 0 " + large + " " + sweep + " " + x2 + " " + y2);
}

function choose(chance, list) {
  return list[chance.int(0, list.length - 1)];
}

function landscape(pen, chance, page, density) {
  var w = page.width, h = page.height;
  var base = [
    [-0.08, 0.16, 0.72, 0.24], [0.94, 0.24, 0.62, 0.28],
    [0.12, 0.54, 0.66, 0.28], [0.91, 0.58, 0.67, 0.30],
    [0.20, 0.91, 0.78, 0.27], [0.88, 0.95, 0.70, 0.26]
  ];

  // Broad, overlapping ellipses make distant, middle, and near fields.
  base.forEach(function (b, i) {
    var scale = chance.range(0.92, 1.08);
    var color = worldColors[(i + chance.int(0, worldColors.length - 1)) % worldColors.length];
    ellipse(pen, w * b[0], h * b[1], w * b[2] * scale, h * b[3] * scale,
      chance.range(-0.12, 0.12), color, color, 0.18);
  });

  // Swollen, tied volumes gather in loose bands through the imagined terrain.
  for (var cluster = 0; cluster < Math.round(12 + 9 * density); cluster++) {
    var x = chance.range(-12, w + 12);
    var y = chance.range(25, h - 20);
    var rx = chance.range(10, 34), ry = chance.range(7, 24);
    var color = choose(chance, worldColors);
    ellipse(pen, x, y, rx, ry, chance.range(-0.4, 0.4), color, color, 0.15);
    if (chance.chance(0.72)) {
      var side = chance.chance(0.5) ? -1 : 1;
      var jointX = x + side * rx * 0.8;
      var jointY = y + chance.range(-ry * 0.45, ry * 0.45);
      ellipse(pen, jointX, jointY, rx * 0.36, ry * 0.48,
        chance.range(-0.5, 0.5), choose(chance, worldColors), "none", 0.12);
    }
  }

  // A dense field of tiny oval marks gives the landscape its vivid texture.
  var rows = Math.round(13 + 6 * density);
  var cols = Math.round(8 + 6 * density);
  for (var row = 0; row < rows; row++) {
    var y = 12 + row * (h - 24) / (rows - 1);
    var offset = row % 2 ? 13 : 0;
    for (var col = 0; col < cols; col++) {
      if (chance.chance(0.11)) continue;
      var px = 8 + col * (w - 16) / (cols - 1) + offset;
      var py = y + chance.range(-8, 8);
      var rx = chance.range(1.4, 4.6), ry = chance.range(1.2, 3.8);
      var markColor = choose(chance, worldColors);
      ellipse(pen, px, py, rx, ry, chance.range(-1.1, 1.1),
        markColor, markColor, 0.12);
    }
  }

  // Reflection arcs cross the landscape in broken, convex sweeps.
  for (var r = 0; r < 24; r++) {
    var ax = chance.range(0, w), ay = chance.range(0, h);
    var arx = chance.range(12, 58), ary = chance.range(6, 28);
    var start = chance.range(0, Math.PI * 2);
    var span = chance.range(0.18, 0.62);
    arc(pen, ax, ay, arx, ary, start, start + span,
      choose(chance, worldColors), chance.range(0.18, 0.36));
  }
}

function hephy(pen, p, chance, page) {
  var margin = page.margin || 15;
  var unit = Math.min((page.width - 2 * margin) / 280,
    (page.height - 2 * margin) / 340);
  var cx = page.width * 0.5;
  var cy = page.height * 0.52 + chance.range(-2, 2) * unit;
  var stretch = p.stretch || 1;
  var phase = (p.phase || 0) * Math.PI / 180 + chance.range(-0.05, 0.05);
  var echoes = Math.max(2, Math.round(p.echoes || 6));
  var linger = p.linger || 0.6;
  var orbitX = unit * (99 + 8 * (p.convexity || 0.7));
  var orbitY = unit * (73 + 8 * (p.convexity || 0.7));
  var step = Math.PI * 2 / echoes * linger;
  var outline = p.ink || "#261B52";
  var line = p.pen || 0.3;
  var animal = ["#A4F0D6", "#7CDDE6", "#E7A8E8", "#F4D46A"];

  // The passing gaze circles Hephy's whole figure; each trace stays an arc.
  for (var e = 0; e < echoes; e++) {
    var age = e / echoes, a = phase - e * step;
    var half = 0.12 * (1 - age * 0.38);
    arc(pen, cx, cy, orbitX, orbitY, a - half, a + half,
      age > 0.66 ? "#F4D46A" : "#BFF5E7", 0.3);
  }

  // A lifted tail and clustered inflated legs anchor Hephy in the landscape.
  var tailLean = chance.range(-0.08, 0.08);
  ellipse(pen, cx - 91 * unit, cy - 31 * unit,
    5 * unit, 53 * unit, tailLean, animal[2], outline, line);
  ellipse(pen, cx - 89 * unit, cy + 33 * unit,
    27 * unit, 34 * unit, -0.12, animal[0], outline, line);
  ellipse(pen, cx - 69 * unit, cy + 32 * unit,
    22 * unit, 29 * unit, 0.14, animal[1], outline, line);

  // Horizontal balloon torso and two round hanging front legs.
  ellipse(pen, cx - 10 * unit, cy,
    63 * unit * stretch, 25 * unit, 0.015, animal[0], outline, line);
  ellipse(pen, cx + 18 * unit, cy + 48 * unit * stretch,
    25 * unit, 34 * unit, -0.06, animal[3], outline, line);
  ellipse(pen, cx + 48 * unit, cy + 45 * unit * stretch,
    26 * unit, 34 * unit, 0.08, animal[1], outline, line);

  // Raised neck, rounded head, forward muzzle, and the small tied nozzle.
  ellipse(pen, cx + 27 * unit, cy - 28 * unit,
    24 * unit, 31 * unit, 0.1, animal[1], outline, line);
  ellipse(pen, cx + 35 * unit, cy - 68 * unit,
    30 * unit, 31 * unit, -0.08, animal[0], outline, line);
  ellipse(pen, cx + 64 * unit, cy - 52 * unit,
    23 * unit, 21 * unit, 0.08, animal[3], outline, line);
  ellipse(pen, cx + 90 * unit, cy - 50 * unit,
    5 * unit, 4 * unit, 0.1, animal[2], outline, line);

  // Convex shine marks and a gaze response appear as open elliptical arcs.
  arc(pen, cx - 5 * unit, cy - 2 * unit, 49 * unit, 20 * unit,
    Math.PI * 1.08, Math.PI * 1.58, "#FFFFFF", 0.5);
  arc(pen, cx + 35 * unit, cy - 68 * unit, 21 * unit, 24 * unit,
    Math.PI * 1.13, Math.PI * 1.55, "#FFFFFF", 0.46);
  arc(pen, cx + 64 * unit, cy - 52 * unit, 15 * unit, 12 * unit,
    Math.PI * 1.1, Math.PI * 1.58, "#FFFFFF", 0.4);
  arc(pen, cx + 4 * unit, cy + 8 * unit, 61 * unit, 25 * unit,
    phase - 0.17, phase + 0.17, "#FFF0A8", 0.34);
}

export function draw(pen, p, chance, page) {
  landscape(pen, chance, page, p.density || 1);
  hephy(pen, p, chance, page);
}
