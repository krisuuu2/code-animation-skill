// Starter for Canvas 2D styles: a seed grows a stem, leaves pop open behind the tip, a flower opens. Replace everything but the shape of the file.
const c = document.getElementById('c'),
  g = c.getContext('2d'),
  W = 1080,
  H = 1920;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)),
  out = (x) => 1 - (1 - clamp(x)) ** 3;
const pop = (u) => (u <= 0 ? 0 : 1 - Math.exp(-7 * u) * Math.cos(11 * u)); // grows, overshoots, settles
const rand = (s) => {
  const x = Math.sin(s * 127.1) * 43758.5453;
  return x - Math.floor(x);
}; // seeded: the same number every time
const sway = (t, y) => Math.sin(t * 2 - y * 0.003) * 26 * (1 - y / 1500);
const stem = (u, t) => {
  const y = 1500 - u * 860;
  return [540 + Math.sin(u * 5) * 70 + sway(t, y), y];
};
// one brush for every mark: wide belly, pointed tip, a second colour on top, a light streak
function mark(x, y, a, len, wid, col, top, k = 1) {
  if (k <= 0) return;
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.scale(k, k);
  const leaf = (l, w) => {
    g.beginPath();
    g.moveTo(0, 0);
    g.bezierCurveTo(l * 0.25, -w, l * 0.75, -w * 0.8, l, 0);
    g.bezierCurveTo(l * 0.75, w * 0.8, l * 0.25, w, 0, 0);
    g.fill();
  };
  g.fillStyle = col;
  leaf(len, wid);
  g.fillStyle = top;
  g.translate(len * 0.16, -wid * 0.1);
  leaf(len * 0.66, wid * 0.45);
  g.strokeStyle = 'rgba(255,240,214,.5)';
  g.lineWidth = 3;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(len * 0.1, -wid * 0.2);
  g.quadraticCurveTo(len * 0.35, -wid * 0.34, len * 0.6, -wid * 0.12);
  g.stroke();
  g.restore();
}
window.renderFrame = (t) => {
  const grow = out((t + 0.25) / 2.2),
    bloom = t - 1.9,
    z = 1.12 - 0.12 * out(t / 4);
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = '#1b1430';
  g.fillRect(0, 0, W, H);
  g.translate(W / 2, 1000);
  g.scale(z, z);
  g.translate(-W / 2, -1000);
  for (let i = 0; i < 26; i++) mark(rand(i) * W, rand(i + 50) * H, rand(i + 99) * 6.28, 150, 44, '#241a40', '#2a1e4a');
  g.strokeStyle = '#3f9b62';
  g.lineCap = 'round';
  for (let u = 0; u < grow; u += 0.01) {
    const [x, y] = stem(u, t),
      [X, Y] = stem(Math.min(u + 0.012, grow), t);
    g.lineWidth = 24 - 12 * u;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(X, Y);
    g.stroke();
  }
  for (let i = 0; i < 8; i++) {
    const u = 0.1 + i * 0.1,
      side = i % 2 ? 1 : -1,
      born = -0.25 + 2.2 * (1 - (1 - u) ** (1 / 3)) + 0.04,
      k = pop(t - born),
      [x, y] = stem(u, t);
    if (t > born)
      mark(x, y, -Math.PI / 2 + side * (1.05 + 0.12 * Math.sin(t * 2 - i)), 250 - i * 14, 62, '#2f7f57', '#7cc47a', k);
  }
  if (grow > 0) {
    const [x, y] = stem(grow, t);
    for (let r = 0; r < 2; r++)
      for (let i = 0; i < 9 - r * 2; i++)
        mark(
          x,
          y,
          (i / (9 - r * 2)) * 6.283 + r * 0.3 + 0.25 * Math.exp(-2 * Math.max(bloom, 0)),
          270 - r * 95,
          74 - r * 18,
          r ? '#f0a22e' : '#d8432f',
          r ? '#ffd873' : '#f47a4d',
          pop(bloom - i * 0.035 - r * 0.18),
        );
    g.fillStyle = '#3a1420';
    g.beginPath();
    g.arc(x, y, 34 + 20 * clamp(pop(bloom), 0, 1.2), 0, 7);
    g.fill();
  }
};
window.ready = Promise.resolve();
