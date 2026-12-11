const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".primary-nav");
const navControls = document.querySelector(".nav-controls");
const navDropdowns = document.querySelectorAll(".nav-dropdown");
const printButton = document.querySelector("[data-print]");
const contactForm = document.querySelector("[data-contact-form]");
const typewriterText = document.querySelector("[data-typewriter]");
let clock = document.querySelector("[data-clock]");
let clockContainer = clock ? clock.closest(".home-clock") : null;
const backTopWidget = document.querySelector(".back-top-widget");

if (!clock && navigation) {
  clockContainer = document.createElement("p");
  clockContainer.className = "home-clock";
  const label = document.createElement("span");
  label.setAttribute("aria-hidden", "true");
  label.textContent = "LOCAL TIME";
  clock = document.createElement("time");
  clock.setAttribute("data-clock", "");
  clock.setAttribute("aria-label", "Local time");
  clock.textContent = "--:--:--";
  clockContainer.append(label, clock);
}

if (clock) {
  const updateClock = () => {
    const now = new Date();
    const hours = now.getHours() % 12 || 12;
    const minutes = String(now.getMinutes()).padStart(2, "0");
    const seconds = String(now.getSeconds()).padStart(2, "0");
    clock.textContent = `${hours}:${minutes}:${seconds}`;
  };

  updateClock();
  window.setInterval(updateClock, 1000);
}

if (backTopWidget) {
  const updateBackTopVisibility = () => {
    backTopWidget.classList.toggle("is-visible", window.scrollY > 80);
  };

  window.addEventListener("scroll", updateBackTopVisibility, { passive: true });
  window.addEventListener("hashchange", updateBackTopVisibility);
  window.addEventListener("pageshow", updateBackTopVisibility);
  updateBackTopVisibility();
}

if (typewriterText) {
  const fullText = typewriterText.textContent;
  let characterIndex = 0;
  typewriterText.textContent = "";
  typewriterText.classList.add("is-typing");
  const typingTimer = window.setInterval(() => {
    characterIndex += 1;
    typewriterText.textContent = fullText.slice(0, characterIndex);
    if (characterIndex >= fullText.length) {
      window.clearInterval(typingTimer);
      typewriterText.classList.remove("is-typing");
    }
  }, 18);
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
    isLight ? "#f2f0e9" : "#11110f"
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
  if (clockContainer) controls.appendChild(clockContainer);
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
  }
}

updateThemeControls();

if (printButton) {
  printButton.addEventListener("click", () => window.print());
}

if (contactForm) {
  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(contactForm);
    const name = String(formData.get("name") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const message = String(formData.get("message") || "").trim();
    const subject = `Portfolio message from ${name}`;
    const body = `Name: ${name}\nEmail: ${email}\n\n${message}`;
    window.location.href = `mailto:joshua@joshua-n.site?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });
}

if (menuButton && navigation) {
  const isMobileViewport = () => window.matchMedia("(max-width: 760px)").matches;
  const closeDropdowns = () => {
    navDropdowns.forEach((dropdown) => {
      const dropdownToggle = dropdown.querySelector(".nav-dropdown-toggle");
      const dropdownMenu = dropdown.querySelector(".nav-dropdown-menu");
      dropdownToggle.setAttribute("aria-expanded", "false");
      dropdownMenu.hidden = true;
    });
  };
  const closeMenu = () => {
    menuButton.setAttribute("aria-expanded", "false");
    navigation.classList.remove("is-open");
    closeDropdowns();
  };

  menuButton.addEventListener("click", () => {
    const expanded = menuButton.getAttribute("aria-expanded") === "true";
    if (expanded) {
      closeMenu();
    } else {
      menuButton.setAttribute("aria-expanded", "true");
      navigation.classList.add("is-open");
    }
  });

  document.addEventListener("click", (event) => {
    if (!isMobileViewport() || menuButton.getAttribute("aria-expanded") !== "true") return;
    if (menuButton.contains(event.target) || navigation.contains(event.target)) return;
    closeMenu();
  });

  navigation.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      if (isMobileViewport()) closeMenu();
    });
  });

  window.addEventListener("scroll", () => {
    if (isMobileViewport()) closeMenu();
  }, { passive: true });
}

navDropdowns.forEach((dropdown) => {
  const dropdownToggle = dropdown.querySelector(".nav-dropdown-toggle");
  const dropdownMenu = dropdown.querySelector(".nav-dropdown-menu");
  const canHover = () => window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 761px)").matches;
  let pointerTriggeredFocus = false;
  let suppressFocusOpen = false;

  const openDropdown = () => {
    dropdownToggle.setAttribute("aria-expanded", "true");
    dropdownMenu.hidden = false;
  };

  const closeDropdown = () => {
    dropdownToggle.setAttribute("aria-expanded", "false");
    dropdownMenu.hidden = true;
  };

  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    dropdown.addEventListener("mouseenter", () => {
      if (canHover()) openDropdown();
    });
    dropdown.addEventListener("mouseleave", () => {
      if (canHover() && !dropdown.contains(document.activeElement)) closeDropdown();
    });
  }

  dropdown.addEventListener("pointerdown", (event) => {
    if (dropdownToggle.contains(event.target)) pointerTriggeredFocus = true;
  });

  dropdown.addEventListener("focusin", () => {
    if (suppressFocusOpen) {
      suppressFocusOpen = false;
      return;
    }

    if (!pointerTriggeredFocus) openDropdown();
    pointerTriggeredFocus = false;
  });

  dropdown.addEventListener("focusout", (event) => {
    if (!dropdown.contains(event.relatedTarget)) closeDropdown();
  });

  dropdownToggle.addEventListener("click", (event) => {
    if (canHover() || event.detail === 0) {
      openDropdown();
      return;
    }

    const expanded = dropdownToggle.getAttribute("aria-expanded") === "true";
    dropdownToggle.setAttribute("aria-expanded", String(!expanded));
    dropdownMenu.hidden = expanded;
    pointerTriggeredFocus = false;
  });

  dropdownMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeDropdown);
  });

  document.addEventListener("click", (event) => {
    if (!dropdown.contains(event.target)) closeDropdown();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && dropdownToggle.getAttribute("aria-expanded") === "true") {
      const toggleHasFocus = document.activeElement === dropdownToggle;
      closeDropdown();
      if (!toggleHasFocus) {
        suppressFocusOpen = true;
        dropdownToggle.focus();
        suppressFocusOpen = false;
      }
    }
  });
});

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