// The three bars in the Setfy logo are speed lines. On the owner login they
// keep going: each bar throws streaks off to the left, as if the logo is moving.
const BARS = [[0.004, 0.276], [0.031, 0.549], [0.059, 0.821]]; // left edge and center of each bar, as a share of logo.png
const BAR_HEIGHT = 0.092;
const SLANT = 0.29;

function speedLines(canvas, logo) {
  const pen = canvas.getContext("2d");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const streaks = BARS.flatMap((_, bar) => [0, 1].map((n) => ({ bar, at: (n + bar * 0.31) / 2, length: 0.2 + ((n * 7 + bar * 3) % 5) * 0.05 })));
  const far = Array.from({ length: 16 }, (_, n) => ({ y: ((n * 0.618) % 1), at: (n * 0.377) % 1, length: 0.08 + (n % 4) * 0.05, pace: 0.05 + (n % 5) * 0.018 }));
  let speed = 1, target = 1, last = 0, frame = 0;

  function bar(x, y, width, height, from, to) {
    if (width <= 0) return;
    const fade = pen.createLinearGradient(x, 0, x + width, 0);
    fade.addColorStop(0, `rgb(247 247 245 / ${from})`);
    fade.addColorStop(1, `rgb(247 247 245 / ${to})`);
    pen.fillStyle = fade;
    const lean = height * SLANT;
    pen.beginPath();
    pen.moveTo(x + lean, y); pen.lineTo(x + width + lean, y); pen.lineTo(x + width, y + height); pen.lineTo(x, y + height);
    pen.fill();
  }

  function draw(now) {
    const step = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    speed += (target - speed) * Math.min(1, step * 6);
    const scale = Math.min(2, devicePixelRatio || 1);
    const { clientWidth: w, clientHeight: h } = canvas;
    if (canvas.width !== Math.round(w * scale) || canvas.height !== Math.round(h * scale)) { canvas.width = Math.round(w * scale); canvas.height = Math.round(h * scale); }
    pen.setTransform(scale, 0, 0, scale, 0, 0);
    pen.clearRect(0, 0, w, h);
    for (const line of far) {
      line.at = (line.at + step * line.pace * speed) % 1;
      const length = line.length * w * Math.min(2.5, speed);
      bar(w - line.at * (w + length), line.y * h, length, 1.5, 0, 0.13);
    }
    const width = logo.offsetWidth, height = width * (239 / 1200);
    const top = logo.offsetTop - height / 2;
    for (const line of streaks) {
      line.at = (line.at + step * 0.17 * speed) % 1;
      const [left, center] = BARS[line.bar];
      const start = logo.offsetLeft + left * width - width * 0.012;
      const size = line.length * width;
      const right = start - line.at * (start + size);
      const thick = BAR_HEIGHT * height * (1 - line.at * 0.55);
      const glow = 0.8 * (1 - line.at) ** 1.6;
      const from = Math.max(-size, right - size * Math.min(1, line.at * 5));
      bar(from, top + center * height - thick / 2, right - from, thick, 0, glow);
    }
    if (!still && canvas.isConnected) frame = requestAnimationFrame(draw);
  }

  const redraw = () => { if (canvas.isConnected) draw(last); else removeEventListener("resize", redraw); };
  if (still) addEventListener("resize", redraw);
  const begin = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(draw); };
  if (logo.complete) begin(); else logo.addEventListener("load", begin);
  return { still, launch: () => { target = 9; } };
}
