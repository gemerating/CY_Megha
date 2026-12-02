// Hephy · a familiar, side-facing animal with a few extraterrestrial traits.
// The balloon forms use outward-bulging contours; echoes are open convex arcs.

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

function arc(pen, cx, cy, rx, ry, start, end, steps) {
  var points = [];
  for (var i = 0; i <= steps; i++) {
    var a = start + (end - start) * i / steps;
    points.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
  }
  pen.polyline(points);
}

function oval(pen, cx, cy, rx, ry, rotation, steps) {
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
  var cy = page.height * 0.53 + chance.range(-3, 3) * unit;
  var stretch = p.stretch || 1;
  var convexity = p.convexity == null ? 0.7 : p.convexity;
  var penWidth = p.pen || 0.3;
  var ink = p.ink || "#22212a";
  var lean = chance.range(-4, 4) * unit;
  var phase = (p.phase || 0) * Math.PI / 180 + chance.range(-0.08, 0.08);

  pen.stroke(ink).weight(penWidth);

  // Short open reflections circle the creature. Their moving fragments echo
  // the bicycle wheel without enclosing the figure in a bubble or field.
  var echoes = Math.max(2, Math.round(p.echoes || 6));
  var linger = p.linger || 0.6;
  var orbitX = unit * (100 + 8 * convexity);
  var orbitY = unit * (75 + 10 * convexity);
  var step = Math.PI * 2 / echoes * linger;
  pen.weight(penWidth * 0.52);
  for (var e = 0; e < echoes; e++) {
    var age = e / echoes;
    var a = phase - e * step;
    var middle = a;
    var half = 0.12 * (1 - age * 0.4);
    arc(pen, cx, cy, orbitX, orbitY,
      middle - half, middle + half, 10);
  }

  // Two tail sections sweep back and up, giving the being a clear rear end.
  pen.weight(penWidth);
  capsule(pen, cx - 49 * unit, cy + 1 * unit,
    cx - 76 * unit, cy - 23 * unit, 8 * unit);
  capsule(pen, cx - 76 * unit, cy - 23 * unit,
    cx - 95 * unit, cy - 43 * unit, 6 * unit);

  // Four long, rounded legs establish a grounded animal stance.
  capsule(pen, cx - 35 * unit, cy + 22 * unit,
    cx - 40 * unit + lean, cy + 77 * unit * stretch, 7 * unit);
  capsule(pen, cx - 18 * unit, cy + 24 * unit,
    cx - 15 * unit - lean, cy + 74 * unit * stretch, 7 * unit);
  capsule(pen, cx + 20 * unit, cy + 24 * unit,
    cx + 17 * unit + lean, cy + 75 * unit * stretch, 7 * unit);
  capsule(pen, cx + 37 * unit, cy + 20 * unit,
    cx + 42 * unit - lean, cy + 70 * unit * stretch, 7 * unit);

  // The broad horizontal balloon is the torso, with a lifted neck and head.
  capsule(pen, cx - 51 * unit, cy,
    cx + 42 * unit, cy + 1 * unit, 27 * unit);
  capsule(pen, cx + 27 * unit, cy - 12 * unit,
    cx + 49 * unit, cy - 48 * unit, 13 * unit);
  capsule(pen, cx + 46 * unit, cy - 51 * unit,
    cx + 68 * unit, cy - 57 * unit, 17 * unit);
  capsule(pen, cx + 64 * unit, cy - 53 * unit,
    cx + 86 * unit, cy - 49 * unit, 9 * unit);

  // The eye and rising feelers give the familiar animal a strange face.
  pen.weight(penWidth * 0.78);
  oval(pen, cx + 58 * unit, cy - 61 * unit, 4.2 * unit, 5.4 * unit,
    -0.18, 28);
  oval(pen, cx + 59 * unit, cy - 61 * unit, 1.5 * unit, 2.2 * unit,
    0, 20);
  pen.weight(penWidth);
  var feelers = Math.max(1, Math.min(4, Math.round(p.feelers || 2)));
  for (var f = 0; f < feelers; f++) {
    var spread = (f - (feelers - 1) / 2) * 8;
    var direction = f % 2 === 0 ? -1 : 1;
    capsule(pen, cx + (54 + spread) * unit, cy - 66 * unit,
      cx + (54 + spread + direction * 5) * unit,
      cy - (82 + (f % 2) * 4) * unit, 3.2 * unit);
  }

  // Outward-bulging shine marks and gaze traces stay open, never ring-shaped.
  pen.weight(penWidth * 0.42);
  arc(pen, cx - 5 * unit, cy - 2 * unit, 25 * unit, 13 * unit,
    Math.PI * 1.1, Math.PI * 1.62, 14);
  arc(pen, cx + 57 * unit, cy - 58 * unit, 8 * unit, 7 * unit,
    Math.PI * 1.12, Math.PI * 1.75, 10);
  arc(pen, cx + 4 * unit, cy + 6 * unit, 55 * unit, 27 * unit,
    phase - 0.16, phase + 0.16, 12);
}
