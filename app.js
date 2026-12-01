const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".primary-nav");
const navControls = document.querySelector(".nav-controls");
const navDropdown = document.querySelector(".nav-dropdown");
const dropdownToggle = document.querySelector(".nav-dropdown-toggle");
const dropdownMenu = document.querySelector(".nav-dropdown-menu");
const printButton = document.querySelector("[data-print]");
const soundToggles = document.querySelectorAll("[data-sound-toggle]");
let soundEnabled = localStorage.getItem("portfolio-sound") !== "disabled";
let soundContext;
let ambientVolume;
let ambientStarted = false;
let padVoices = [];
let musicTimers = [];
let chordIndex = 0;
let melodyIndex = 0;

const chordProgression = [
  [130.81, 164.81, 196, 246.94],
  [110, 130.81, 164.81, 196],
  [87.31, 110, 130.81, 164.81],
  [98, 123.47, 146.83, 196],
];
const melody = [523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 493.88, 587.33, 523.25, 392, 493.88, 587.33];
const bassLine = [65.41, 55, 43.65, 49];

function playNote(frequency, duration, peak, type) {
  if (!soundEnabled || !soundContext || soundContext.state !== "running" || !ambientVolume) return;
  const oscillator = soundContext.createOscillator();
  const envelope = soundContext.createGain();
  const start = soundContext.currentTime;
  oscillator.type = type;
  oscillator.frequency.value = frequency;
  envelope.gain.setValueAtTime(0.0001, start);
  envelope.gain.exponentialRampToValueAtTime(peak, start + 0.08);
  envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(envelope);
  envelope.connect(ambientVolume);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.01);
}

function setMusicChord() {
  if (!soundEnabled || !soundContext || soundContext.state !== "running") return;
  chordIndex = (chordIndex + 1) % chordProgression.length;
  const now = soundContext.currentTime;
  chordProgression[chordIndex].forEach((frequency, index) => {
    padVoices[index].frequency.setTargetAtTime(frequency, now, 1.4);
  });
}

function startMusicTimers() {
  if (musicTimers.length) return;
  musicTimers.push(window.setInterval(() => {
    const frequency = melody[melodyIndex % melody.length];
    melodyIndex += 1;
    playNote(frequency, 0.82, 0.045, "sine");
  }, 1100));
  musicTimers.push(window.setInterval(setMusicChord, 7200));
  musicTimers.push(window.setInterval(() => {
    playNote(bassLine[chordIndex], 1.8, 0.035, "sine");
  }, 3600));
}

function stopMusicTimers() {
  musicTimers.forEach((timer) => window.clearInterval(timer));
  musicTimers = [];
}

function playMenuClick() {
  if (!soundEnabled || !soundContext || !ambientVolume || soundContext.state === "closed") return;

  const playClick = () => {
    if (!soundEnabled || soundContext.state !== "running") return;
    const oscillator = soundContext.createOscillator();
    const envelope = soundContext.createGain();
    const start = soundContext.currentTime;
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(920, start);
    oscillator.frequency.exponentialRampToValueAtTime(540, start + 0.07);
    envelope.gain.setValueAtTime(0.0001, start);
    envelope.gain.exponentialRampToValueAtTime(0.18, start + 0.008);
    envelope.gain.exponentialRampToValueAtTime(0.0001, start + 0.08);
    oscillator.connect(envelope);
    envelope.connect(ambientVolume);
    oscillator.start(start);
    oscillator.stop(start + 0.09);
  };

  if (soundContext.state === "suspended") {
    soundContext.resume().then(playClick).catch((error) => {
      if (error.name !== "NotAllowedError") console.error("Could not play the menu click sound.", error);
    });
  } else {
    playClick();
  }
}

function activateBackgroundSound() {
  if (!soundEnabled || !soundContext || soundContext.state !== "running" || document.hidden) return;
  ambientVolume.gain.setTargetAtTime(0.22, soundContext.currentTime, 1.2);
  startMusicTimers();
}

function pauseBackgroundSound() {
  stopMusicTimers();
  if (!soundContext || soundContext.state === "closed") return;
  if (ambientVolume && soundContext.state === "running") {
    ambientVolume.gain.setTargetAtTime(0, soundContext.currentTime, 0.08);
  }
  soundContext.suspend().catch((error) => {
    if (error.name !== "InvalidStateError") console.error("Could not pause the background sound.", error);
  });
}

function startBackgroundSound() {
  const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextConstructor) return;
  soundContext = soundContext || new AudioContextConstructor();

  if (!ambientStarted) {
    ambientVolume = soundContext.createGain();
    ambientVolume.gain.value = 0;
    ambientVolume.connect(soundContext.destination);
    chordProgression[0].forEach((frequency) => {
      const oscillator = soundContext.createOscillator();
      const voiceVolume = soundContext.createGain();
      oscillator.type = "sine";
      oscillator.frequency.value = frequency;
      voiceVolume.gain.value = 0.045;
      oscillator.connect(voiceVolume);
      voiceVolume.connect(ambientVolume);
      oscillator.start();
      padVoices.push(oscillator);
    });
    ambientStarted = true;
  }

  if (soundContext.state === "suspended") {
    soundContext.resume().then(activateBackgroundSound).catch((error) => {
      if (error.name !== "NotAllowedError") console.error("Could not start the background sound.", error);
    });
  } else {
    activateBackgroundSound();
  }
}

function updateSoundControls() {
  soundToggles.forEach((soundToggle) => {
    soundToggle.textContent = soundEnabled ? "Sound off" : "Sound on";
    soundToggle.setAttribute("aria-pressed", String(soundEnabled));
    soundToggle.setAttribute("aria-label", soundEnabled ? "Turn background sound off" : "Turn background sound on");
    soundToggle.title = soundEnabled ? "Turn background sound off" : "Turn background sound on";
  });
}

if (soundToggles.length) {
  const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextConstructor) soundEnabled = false;
  updateSoundControls();

  soundToggles.forEach((soundToggle) => {
    if (AudioContextConstructor) {
      soundToggle.addEventListener("click", () => {
        soundEnabled = !soundEnabled;
        localStorage.setItem("portfolio-sound", soundEnabled ? "enabled" : "disabled");
        updateSoundControls();
        if (soundEnabled) {
          startBackgroundSound();
        } else if (ambientVolume && soundContext) {
          ambientVolume.gain.setTargetAtTime(0, soundContext.currentTime, 0.2);
          stopMusicTimers();
        }
      });
    } else {
      soundToggle.disabled = true;
      soundToggle.textContent = "Sound unavailable";
      soundToggle.title = "Background sound is not supported in this browser";
      soundToggle.setAttribute("aria-label", soundToggle.title);
    }
  });

  if (AudioContextConstructor && soundEnabled) {
    startBackgroundSound();
    window.addEventListener("pointerdown", startBackgroundSound, { once: true });
    window.addEventListener("keydown", startBackgroundSound, { once: true });
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) pauseBackgroundSound();
    else if (soundEnabled) startBackgroundSound();
  });
  window.addEventListener("pagehide", pauseBackgroundSound);
  window.addEventListener("pageshow", () => {
    if (soundEnabled && !document.hidden) startBackgroundSound();
  });
}

const storedTheme = localStorage.getItem("portfolio-theme");
const initialTheme = storedTheme === "light" ? "light" : "dark";
document.documentElement.dataset.theme = initialTheme;

const themeToggle = document.createElement("button");
themeToggle.type = "button";
themeToggle.className = "theme-toggle";
themeToggle.setAttribute("aria-label", "Switch color theme");

function updateThemeControls() {
  const isLight = document.documentElement.dataset.theme === "light";
  themeToggle.innerHTML = isLight
    ? '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4"/></svg>'
    : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 15.5A9 9 0 0 1 8.5 4 9 9 0 1 0 20 15.5z"/></svg>';
  themeToggle.setAttribute("aria-pressed", String(isLight));
  themeToggle.title = isLight ? "Switch to dark mode" : "Switch to light mode";
  document.querySelector('meta[name="theme-color"]')?.setAttribute(
    "content",
    isLight ? "#f3f4f5" : "#101113"
  );
}

themeToggle.addEventListener("click", () => {
  const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = nextTheme;
  localStorage.setItem("portfolio-theme", nextTheme);
  updateThemeControls();
});

if (navigation) {
  const controls = navControls || navigation;
  soundToggles.forEach((soundToggle) => controls.appendChild(soundToggle));
  controls.appendChild(themeToggle);
} else {
  const resumeActions = document.querySelector(".resume-actions");
  if (resumeActions) {
    let rightActions = resumeActions.querySelector(".resume-actions-right");
    if (!rightActions) {
      rightActions = document.createElement("div");
      rightActions.className = "resume-actions-right";
      resumeActions.appendChild(rightActions);
    }
    rightActions.appendChild(themeToggle);
    if (printButton) rightActions.appendChild(printButton);
    soundToggles.forEach((soundToggle) => rightActions.appendChild(soundToggle));
  }
}

updateThemeControls();

if (printButton) {
  printButton.addEventListener("click", () => window.print());
}

if (menuButton && navigation) {
  menuButton.addEventListener("click", () => {
    playMenuClick();
    const expanded = menuButton.getAttribute("aria-expanded") === "true";
    menuButton.setAttribute("aria-expanded", String(!expanded));
    navigation.classList.toggle("is-open", !expanded);
    if (expanded && dropdownToggle && dropdownMenu) {
      dropdownToggle.setAttribute("aria-expanded", "false");
      dropdownMenu.hidden = true;
    }
  });
}

if (navigation) {
  navigation.addEventListener("click", (event) => {
    const menuItem = event.target instanceof Element
      ? event.target.closest(".nav-link, .nav-resume, .nav-dropdown-menu a")
      : null;
    if (menuItem) playMenuClick();
  });
}

if (navDropdown && dropdownToggle && dropdownMenu) {
  const closeDropdown = () => {
    dropdownToggle.setAttribute("aria-expanded", "false");
    dropdownMenu.hidden = true;
  };

  dropdownToggle.addEventListener("click", () => {
    const expanded = dropdownToggle.getAttribute("aria-expanded") === "true";
    dropdownToggle.setAttribute("aria-expanded", String(!expanded));
    dropdownMenu.hidden = expanded;
  });

  dropdownMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeDropdown);
  });

  document.addEventListener("click", (event) => {
    if (!navDropdown.contains(event.target)) closeDropdown();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && dropdownToggle.getAttribute("aria-expanded") === "true") {
      closeDropdown();
      dropdownToggle.focus();
    }
  });
}

document.querySelectorAll("[data-year]").forEach((element) => {
  element.textContent = String(new Date().getFullYear());
});

const projectContainer = document.querySelector("[data-projects]");
const projectStatus = document.querySelector("[data-projects-status]");

if (projectContainer && projectStatus) {
  fetch("./data/projects.json")
    .then((response) => {
      if (!response.ok) throw new Error(`Projects request failed (${response.status})`);
      return response.json();
    })
    .then((projects) => {
      if (!Array.isArray(projects)) throw new Error("Projects response has an invalid format");
      projectContainer.innerHTML = projects.map((project) => `
        <article class="project-card">
          <div class="project-topline"><span>${escapeHtml(project.number)}</span><span>${escapeHtml(project.category)}</span></div>
          <h2>${escapeHtml(project.name)}</h2>
          <p>${escapeHtml(project.description)}</p>
          <div class="skill-tags">${project.tags.map((tag) => `<span>${escapeHtml(tag)}</span>`).join("")}</div>
          <div class="project-outcome"><span>OUTCOME</span><p>${escapeHtml(project.outcome)}</p></div>
          ${project.repoUrl ? `<a class="project-link social-link--github" href="${escapeHtml(project.repoUrl)}" target="_blank" rel="noopener noreferrer" aria-label="View ${escapeHtml(project.name)} on GitHub" title="View on GitHub"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.87c-2.78.6-3.37-1.18-3.37-1.18-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.9 1.53 2.35 1.09 2.92.83.09-.65.35-1.09.64-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02A9.56 9.56 0 0 1 12 6.82c.85 0 1.71.11 2.51.34 1.91-1.29 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.86V21c0 .27.18.58.69.48A10 10 0 0 0 12 2z"/></svg></a>` : ""}
        </article>`).join("");
      projectStatus.remove();
    })
    .catch((error) => {
      projectStatus.textContent = "Projects could not be loaded. Please try again later.";
      console.error(error);
    });
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);
}