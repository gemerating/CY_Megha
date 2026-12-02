// Hephy · an abstract balloon figure built only from outward-bulging forms.
// Each seed fixes the arrangement and one still moment in the reflection cycle.

function ellipse(pen, cx, cy, rx, ry, rotation, steps) {
  var points = [], c = Math.cos(rotation), s = Math.sin(rotation);
  for (var i = 0; i <= steps; i++) {
    var a = Math.PI * 2 * i / steps;
    var x = Math.cos(a) * rx, y = Math.sin(a) * ry;
    points.push([cx + x * c - y * s, cy + x * s + y * c]);
  }
  pen.polyline(points);
}

export function draw(pen, p, chance, page) {
  var margin = page.margin || 15;
  var room = Math.min(page.width - 2 * margin, page.height - 2 * margin);
  var unit = room / 300;
  var cx = page.width / 2;
  var cy = page.height * 0.5 + chance.range(-4, 4) * unit;
  var stretch = p.stretch || 1;
  var penWidth = p.pen || 0.3;
  var ink = p.ink || "#22212a";
  var formTilt = chance.range(-0.12, 0.12);

  pen.stroke(ink).weight(penWidth);

  // One abstract, buoyant figure: a vertical sequence of convex balloon lobes.
  // The lobes stay distinct so the outline never pinches inward into limbs.
  var lobes = [
    { x: -10, y: -105, rx: 27, ry: 29, r: -0.12 },
    { x: 9, y: -35, rx: 33, ry: 34, r: 0.14 },
    { x: -4, y: 38, rx: 40, ry: 42, r: -0.08 },
    { x: 12, y: 111, rx: 29, ry: 29, r: 0.12 }
  ];
  var stretchJitter = chance.range(0.94, 1.06);
  lobes.forEach(function (lobe, i) {
    var drift = chance.range(-4, 4) * unit;
    ellipse(pen,
      cx + (lobe.x * unit) + drift,
      cy + (lobe.y * unit * stretch * stretchJitter),
      lobe.rx * unit * chance.range(0.94, 1.06),
      lobe.ry * unit,
      lobe.r + formTilt,
      48);
  });

  // Round knot marks make the tied sections legible without sharp pinches.
  pen.weight(penWidth * 0.72);
  [-72, -2, 80].forEach(function (y, i) {
    var x = (i % 2 === 0 ? 0 : 4) * unit;
    ellipse(pen, cx + x, cy + y * unit * stretch, 3.2 * unit, 3.2 * unit, 0, 24);
  });

  // Convex reflection echoes travel around the whole figure like a wheel.
  // Each trace is a closed oval, placed across the composition rather than
  // held inside a single central reflection window.
  var convexity = p.convexity == null ? 0.7 : p.convexity;
  var orbitX = unit * (57 + 15 * convexity);
  var orbitY = unit * (119 + 18 * convexity) * stretch;
  var echoCount = Math.max(2, Math.round(p.echoes || 6));
  var linger = p.linger || 0.6;
  var phase = (p.phase || 0) * Math.PI / 180 + chance.range(-0.1, 0.1);
  var step = Math.PI * 2 / echoCount * linger;

  pen.weight(penWidth * 0.58);
  for (var e = 0; e < echoCount; e++) {
    var age = e / echoCount;
    var angle = phase - e * step;
    var x = cx + Math.cos(angle) * orbitX;
    var y = cy + Math.sin(angle) * orbitY;
    var size = (7 + 6 * (1 - age)) * unit;
    ellipse(pen, x, y, size, size * (0.7 + 0.15 * convexity), angle, 32);
    if (e < echoCount - 1 && e % 2 === 0) {
      ellipse(pen, x, y, size * 0.48, size * 0.34, angle, 24);
    }
  }

  // Broad, outward-curving shine marks sit on separate balloon lobes.
  pen.weight(penWidth * 0.42);
  ellipse(pen, cx - 15 * unit, cy - 104 * unit * stretch,
    7 * unit, 12 * unit, -0.2, 32);
  ellipse(pen, cx + 18 * unit, cy + 37 * unit * stretch,
    8 * unit, 14 * unit, 0.25, 32);
}
