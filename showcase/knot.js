// Draw a trefoil once, using a tube in the local frame of a parametric curve.
// A fixed backing resolution keeps lines sharp without a render loop.
(() => {
  const ctx = document.querySelector(".art canvas").getContext("2d");
  if (!ctx) return;
  const { sin, cos, PI, hypot } = Math;
  const rings = 180,
    sides = 28,
    faces = [];
  const mesh = [];
  for (let i = 0; i < rings; i++) {
    const t = (i * 2 * PI) / rings;
    const x = sin(t) + 2 * sin(2 * t),
      y = cos(t) - 2 * cos(2 * t),
      z = sin(3 * t);
    const dx = cos(t) + 4 * cos(2 * t),
      dy = -sin(t) + 4 * sin(2 * t),
      dz = 3 * cos(3 * t);
    const d = hypot(dx, dy),
      length = hypot(d, dz);
    const ring = [];
    for (let j = 0; j < sides; j++) {
      const a = (j * 2 * PI) / sides;
      const nx = (-dy * cos(a) - (dx * dz * sin(a)) / length) / d;
      const ny = (dx * cos(a) - (dy * dz * sin(a)) / length) / d;
      const nz = (d * sin(a)) / length;
      ring.push({
        x: 600 + 170 * (x + 0.57 * nx),
        y: 614 + 164 * (y + 0.57 * ny),
        z: z + 0.57 * nz,
        light: Math.max(0, -0.62 * ny - 0.24 * nx + 0.42 * nz),
      });
    }
    mesh.push(ring);
  }
  for (let i = 0; i < rings; i++) {
    const ring = mesh[i],
      next = mesh[(i + 1) % rings];
    for (let j = 0; j < sides; j++) {
      const k = (j + 1) % sides;
      const quad = [ring[j], next[j], next[k], ring[k]];
      const depth = quad.reduce((s, p) => s + p.z, 0) / 4;
      faces.push({ quad, depth });
    }
  }
  // Back-to-front painting hides the far side at each crossing.
  faces.sort((a, b) => a.depth - b.depth);
  ctx.lineJoin = "round";
  for (const { quad, depth } of faces) {
    const { x, y, light } = quad[0];
    const hue = 189 + 89 * Math.pow(Math.sin((x - 540) / 290 + y / 240), 4);
    const shade = (depth + 1.6) / 3.2;
    ctx.beginPath();
    for (const point of quad) ctx.lineTo(point.x, point.y);
    ctx.closePath();
    ctx.fillStyle =
      "hsl(" + hue + " 92% " + (5 + 6 * shade + 12 * light) + "%)";
    ctx.fill();
    ctx.lineWidth = 2 + light * 0.8;
    ctx.strokeStyle =
      "hsl(" + hue + " 100% " + (27 + 18 * shade + 20 * light) + "%)";
    ctx.stroke();
  }
})();
