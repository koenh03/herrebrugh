const canvas = document.querySelector(".motion-background");
const context = canvas.getContext("2d");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

let width = 0;
let height = 0;
let animationFrame = 0;
let particles = [];

function resizeCanvas() {
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = width * pixelRatio;
  canvas.height = height * pixelRatio;
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

  const count = Math.min(75, Math.floor((width * height) / 17000));
  particles = Array.from({ length: count }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    vx: (Math.random() - 0.5) * 0.24,
    vy: (Math.random() - 0.5) * 0.24,
    radius: Math.random() * 1.3 + 0.5,
    hue: Math.random() > 0.55 ? 265 : 188,
  }));
}

function drawFrame() {
  context.clearRect(0, 0, width, height);

  for (let i = 0; i < particles.length; i += 1) {
    const particle = particles[i];
    particle.x += particle.vx;
    particle.y += particle.vy;

    if (particle.x < -5 || particle.x > width + 5) particle.vx *= -1;
    if (particle.y < -5 || particle.y > height + 5) particle.vy *= -1;

    context.beginPath();
    context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
    context.fillStyle = `hsla(${particle.hue}, 85%, 78%, 0.7)`;
    context.fill();

    for (let j = i + 1; j < particles.length; j += 1) {
      const other = particles[j];
      const distance = Math.hypot(particle.x - other.x, particle.y - other.y);

      if (distance < 135) {
        context.beginPath();
        context.moveTo(particle.x, particle.y);
        context.lineTo(other.x, other.y);
        context.strokeStyle = `rgba(174, 160, 220, ${0.1 * (1 - distance / 135)})`;
        context.stroke();
      }
    }
  }

  animationFrame = window.requestAnimationFrame(drawFrame);
}

function setMotion() {
  window.cancelAnimationFrame(animationFrame);
  context.clearRect(0, 0, width, height);
  if (!reducedMotion.matches) drawFrame();
}

resizeCanvas();
setMotion();
window.addEventListener("resize", resizeCanvas);
window.addEventListener("resize", setMotion);
reducedMotion.addEventListener("change", setMotion);
