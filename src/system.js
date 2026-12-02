// Hephy · an extraterrestrial balloon animal made from ellipses.
// Reflections are open elliptical arcs; there are no straight segments.

function ellipse(pen, cx, cy, rx, ry, rotation) {
  var c = Math.cos(rotation), s = Math.sin(rotation);
  var x1 = cx + rx * c, y1 = cy + rx * s;
  var x2 = cx - rx * c, y2 = cy - rx * s;
  var degrees = rotation * 180 / Math.PI;
  pen.path("M " + x1 + " " + y1
    + " A " + rx + " " + ry + " " + degrees + " 0 1 " + x2 + " " + y2
    + " A " + rx + " " + ry + " " + degrees + " 0 1 " + x1 + " " + y1
    + " Z");
}

function arc(pen, cx, cy, rx, ry, start, end) {
  var x1 = cx + Math.cos(start) * rx;
  var y1 = cy + Math.sin(start) * ry;
  var x2 = cx + Math.cos(end) * rx;
  var y2 = cy + Math.sin(end) * ry;
  var large = Math.abs(end - start) > Math.PI ? 1 : 0;
  var sweep = end >= start ? 1 : 0;
  pen.path("M " + x1 + " " + y1 + " A " + rx + " " + ry
    + " 0 " + large + " " + sweep + " " + x2 + " " + y2);
}

export function draw(pen, p, chance, page) {
  var margin = page.margin || 15;
  var room = Math.min(page.width - 2 * margin, page.height - 2 * margin);
  var unit = room / 300;
  var cx = page.width / 2;
  var cy = page.height * 0.53 + chance.range(-2, 2) * unit;
  var stretch = p.stretch || 1;
  var orbitSpread = p.convexity == null ? 0.7 : p.convexity;
  var penWidth = p.pen || 0.3;
  var ink = p.ink || "#22212a";
  var lean = chance.range(-2, 2) * unit;
  var phase = (p.phase || 0) * Math.PI / 180 + chance.range(-0.06, 0.06);

  pen.stroke(ink).weight(penWidth);

  // Passing gazes move around the entire balloon animal as open arcs.
  var echoes = Math.max(2, Math.round(p.echoes || 6));
  var linger = p.linger || 0.6;
  var orbitX = unit * (96 + 8 * orbitSpread);
  var orbitY = unit * (70 + 8 * orbitSpread);
  var step = Math.PI * 2 / echoes * linger;
  pen.weight(penWidth * 0.52);
  for (var e = 0; e < echoes; e++) {
    var age = e / echoes;
    var a = phase - e * step;
    var half = 0.13 * (1 - age * 0.38);
    arc(pen, cx, cy, orbitX, orbitY, a - half, a + half);
  }

  // Long raised tail, rounded rear legs, and broad horizontal torso.
  pen.weight(penWidth);
  ellipse(pen, cx - 91 * unit + lean, cy - 31 * unit,
    5 * unit, 53 * unit, -0.12);
  ellipse(pen, cx - 91 * unit, cy + 34 * unit,
    27 * unit, 34 * unit, -0.12);
  ellipse(pen, cx - 70 * unit, cy + 32 * unit,
    22 * unit, 29 * unit, 0.14);
  ellipse(pen, cx - 10 * unit, cy,
    63 * unit * stretch, 25 * unit, 0.015);

  // Two inflated front legs hang below the body.
  ellipse(pen, cx + 18 * unit, cy + 48 * unit * stretch,
    25 * unit, 34 * unit, -0.06);
  ellipse(pen, cx + 48 * unit, cy + 45 * unit * stretch,
    26 * unit, 34 * unit, 0.08);

  // Clustered neck, head, muzzle, and small balloon nozzle.
  ellipse(pen, cx + 27 * unit, cy - 28 * unit,
    24 * unit, 31 * unit, 0.1);
  ellipse(pen, cx + 35 * unit, cy - 68 * unit,
    30 * unit, 31 * unit, -0.08);
  ellipse(pen, cx + 64 * unit, cy - 52 * unit,
    23 * unit, 21 * unit, 0.08);
  ellipse(pen, cx + 90 * unit, cy - 50 * unit,
    5 * unit, 4 * unit, 0.1);

  // Shine and gaze traces are open elliptical arcs, never straight strokes.
  pen.weight(penWidth * 0.42);
  arc(pen, cx - 5 * unit, cy - 2 * unit, 49 * unit, 20 * unit,
    Math.PI * 1.08, Math.PI * 1.58);
  arc(pen, cx + 35 * unit, cy - 68 * unit, 21 * unit, 24 * unit,
    Math.PI * 1.13, Math.PI * 1.55);
  arc(pen, cx + 64 * unit, cy - 52 * unit, 15 * unit, 12 * unit,
    Math.PI * 1.1, Math.PI * 1.58);
  arc(pen, cx + 4 * unit, cy + 8 * unit, 61 * unit, 25 * unit,
    phase - 0.17, phase + 0.17);
}
