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

// Keep GitHub projects automatically up to date with fallback descriptions
const customRepoMetadata = {
  "spotify-data-analysis": {
    kicker: "JUPYTER NOTEBOOK · PYTHON",
    description:
      "Converts Spotify Extended Streaming History JSON exports into CSVs and generates Wrapped-style listening analytics.",
  },
  "rpi-ha-led-screen": {
    kicker: "PYTHON · RASPBERRY PI",
    description:
      "RGB LED matrix controller displaying live Spotify album art and integrating with Home Assistant presence automation.",
  },
  herrebrugh: {
    kicker: "HTML · CSS · JAVASCRIPT",
    description:
      "Personal website and online CV built with custom styling and an interactive canvas particle background.",
  },
  "s4-personal-koen2312": {
    kicker: "C++",
    description:
      "Semester 4 technical computer science coursework and C++ programming exercises.",
  },
  "F1-gamle-tool": {
    kicker: "PHP",
    description:
      "Formula 1 prediction and game web application built with PHP.",
  },
  Portfolio: {
    kicker: "HTML · CSS",
    description:
      "Earlier web development portfolio created during software development studies.",
  },
};

async function loadGitHubProjects() {
  const container = document.getElementById("github-projects");
  if (!container) return;

  try {
    const response = await fetch(
      "https://api.github.com/users/koenh03/repos?sort=updated&per_page=12"
    );
    if (!response.ok) return;

    const repos = await response.json();
    const filtered = repos
      .filter((repo) => !repo.fork && repo.name.toLowerCase() !== "koenh03")
      .slice(0, 6);

    if (filtered.length === 0) return;

    container.replaceChildren(
      ...filtered.map((repo) => {
        const meta = customRepoMetadata[repo.name] || {};
        const card = document.createElement("a");
        card.className = "project-card";
        card.href = repo.html_url;
        card.target = "_blank";
        card.rel = "noreferrer";

        const top = document.createElement("div");
        top.className = "project-card-top";

        const kicker = document.createElement("span");
        kicker.className = "card-kicker";
        kicker.textContent = meta.kicker || repo.language || "REPOSITORY";

        const arrow = document.createElement("span");
        arrow.className = "card-arrow";
        arrow.setAttribute("aria-hidden", "true");
        arrow.textContent = "↗";

        top.append(kicker, arrow);

        const title = document.createElement("h3");
        title.textContent = repo.name;

        const copy = document.createElement("p");
        copy.className = "section-copy";
        copy.textContent =
          meta.description ||
          repo.description ||
          "Explore the source code and documentation on GitHub.";

        card.append(top, title, copy);
        return card;
      })
    );
  } catch {
    // Keep pre-rendered static project cards if offline or rate-limited
  }
}

loadGitHubProjects();