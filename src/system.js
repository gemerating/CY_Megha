// Hephy · one balloon figure and a wheel of abstract reflections
// Each seed fixes one figure and one still moment in the reflection cycle.

function capsule(pen, x1, y1, x2, y2, r) {
  var dx = x2 - x1, dy = y2 - y1;
  var length = Math.sqrt(dx * dx + dy * dy) || 1;
  var nx = -dy / length * r, ny = dx / length * r;

  var d = "M " + (x1 + nx) + " " + (y1 + ny)
    + " L " + (x2 + nx) + " " + (y2 + ny)
    + " A " + r + " " + r + " 0 0 1 " + (x2 - nx) + " " + (y2 - ny)
    + " L " + (x1 - nx) + " " + (y1 - ny)
    + " A " + r + " " + r + " 0 0 1 " + (x1 + nx) + " " + (y1 + ny)
    + " Z";

  pen.path(d);
}

function ellipseArc(pen, cx, cy, rx, ry, start, end, steps) {
  var points = [];
  for (var i = 0; i <= steps; i++) {
    var a = start + (end - start) * i / steps;
    points.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
  }
  pen.polyline(points);
}

function pinch(pen, x, y, angle, size) {
  var dx = Math.cos(angle) * size;
  var dy = Math.sin(angle) * size;
  var nx = -Math.sin(angle) * size * 0.34;
  var ny = Math.cos(angle) * size * 0.34;

  pen.line(x - dx * 0.48 - nx, y - dy * 0.48 - ny,
           x + dx * 0.48 + nx, y + dy * 0.48 + ny);
  pen.line(x - dx * 0.48 + nx, y - dy * 0.48 + ny,
           x + dx * 0.48 - nx, y + dy * 0.48 - ny);
}

export function draw(pen, p, chance, page) {
  var margin = page.margin || 15;
  var room = Math.min(page.width - 2 * margin, page.height - 2 * margin);
  var unit = room / 300;
  var cx = page.width / 2;
  var cy = page.height * 0.51 + chance.range(-5, 5) * unit;

  var stretch = p.stretch || 1;
  var bodyHalf = 58 * unit * stretch * chance.range(0.94, 1.06);
  var bodyY = cy + 5 * unit;
  var bodyTilt = chance.range(-5, 5) * unit;
  var headLean = chance.range(-8, 8) * unit;
  var legSway = chance.range(-5, 5) * unit;
  var penWidth = p.pen || 0.3;
  var ink = p.ink || "#22212a";

  pen.stroke(ink).weight(penWidth);

  // Connected balloon sections make one abstract animal-like figure.
  capsule(pen, cx - bodyHalf, bodyY + bodyTilt,
                cx + bodyHalf, bodyY - bodyTilt, 23 * unit);

  var neckX = cx + bodyHalf * 0.62;
  var neckTopX = cx + bodyHalf * 0.96 + headLean;
  var headY = bodyY - 62 * unit;

  capsule(pen, neckX, bodyY - 10 * unit,
                neckTopX, headY + 8 * unit, 13 * unit);
  capsule(pen, neckTopX - 5 * unit, headY + 8 * unit,
                neckTopX + 22 * unit, headY, 14 * unit);
  capsule(pen, neckTopX + 13 * unit, headY + 3 * unit,
                neckTopX + 35 * unit, headY + 8 * unit, 8 * unit);
  capsule(pen, neckTopX - 2 * unit, headY - 3 * unit,
                neckTopX + 3 * unit, headY - 22 * unit, 5 * unit);

  // Four narrow balloon limbs and a tail keep the material visible as a figure.
  capsule(pen, cx - bodyHalf * 0.62, bodyY + 9 * unit,
                cx - bodyHalf * 0.64 - legSway, bodyY + 72 * unit, 8 * unit);
  capsule(pen, cx - bodyHalf * 0.20, bodyY + 11 * unit,
                cx - bodyHalf * 0.24 + legSway, bodyY + 76 * unit, 8 * unit);
  capsule(pen, cx + bodyHalf * 0.28, bodyY + 8 * unit,
                cx + bodyHalf * 0.30 - legSway, bodyY + 70 * unit, 8 * unit);
  capsule(pen, cx + bodyHalf * 0.66, bodyY + 3 * unit,
                cx + bodyHalf * 0.74 + legSway, bodyY + 66 * unit, 8 * unit);
  capsule(pen, cx - bodyHalf * 0.94, bodyY,
                cx - bodyHalf * 1.38, bodyY - 27 * unit, 7 * unit);

  var twistCount = Math.max(2, Math.round(p.twists || 5));
  for (var t = 1; t <= twistCount; t++) {
    var along = -0.72 + 1.44 * t / (twistCount + 1);
    pinch(pen, cx + bodyHalf * along, bodyY, 0, 4.5 * unit);
  }
  pinch(pen, neckX, bodyY - 8 * unit, -0.7, 5 * unit);
  pinch(pen, neckTopX, headY + 8 * unit, -0.2, 4 * unit);

  // A convex field carries abstract, fading echoes around a wheel-like path.
  var convexity = p.convexity == null ? 0.7 : p.convexity;
  var fieldX = cx, fieldY = bodyY - 2 * unit;
  var rx = bodyHalf * (0.43 + 0.24 * convexity);
  var ry = unit * (8 + 10 * convexity);
  var echoCount = Math.max(2, Math.round(p.echoes || 5));
  var linger = p.linger || 0.6;
  var phase = (p.phase || 0) * Math.PI / 180 + chance.range(-0.12, 0.12);

  pen.weight(penWidth * 0.62);
  ellipseArc(pen, fieldX, fieldY, rx, ry, 0, Math.PI * 2, 48);

  var step = Math.PI * 2 / echoCount * linger;
  for (var e = 0; e < echoCount; e++) {
    var age = e / echoCount;
    var angle = phase - e * step;
    var halfArc = 0.20 * (1 - age * 0.72);
    ellipseArc(pen, fieldX, fieldY, rx, ry,
      angle - halfArc, angle + halfArc, 8);

    // Older echoes are shorter and lighter in detail, so they seem to fade.
    if (e % 2 === 0 && age < 0.8) {
      ellipseArc(pen, fieldX, fieldY, rx * 0.88, ry * 0.78,
        angle - halfArc * 0.56, angle + halfArc * 0.56, 5);
    }
  }

  // A few curved glints suggest the soft shine of stretched rubber.
  pen.weight(penWidth * 0.42);
  ellipseArc(pen, cx - bodyHalf * 0.28, bodyY - 3 * unit,
    bodyHalf * 0.20, 8 * unit, Math.PI * 1.05, Math.PI * 1.72, 12);
  ellipseArc(pen, neckTopX + 2 * unit, headY,
    5 * unit, 9 * unit, Math.PI * 1.1, Math.PI * 1.8, 8);
}
