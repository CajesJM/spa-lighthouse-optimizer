const tabGroups = [
  { selector: ".console-tabs", attribute: "data-panel", prefix: "panel-" },
  {
    selector: ".install-tabs",
    attribute: "data-install",
    prefix: "install-panel-",
  },
];

const consoleCommands = {
  audit: "node scripts/audit-site.mjs --url https://example.com --out-dir reports/baseline",
  find: "node scripts/analyze-report.mjs reports/baseline/route-1-mobile-1.json",
  verify: "node scripts/compare-reports.mjs --before baseline.json --after current.json",
};

const installCommands = {
  source: "npm ci\nnode scripts/install.mjs",
  npm: "npx spa-lighthouse-optimizer",
  yarn: "yarn dlx spa-lighthouse-optimizer",
};

const copyButton = document.querySelector(".copy-button");
const copyLabel = document.querySelector(".copy-label");
const consoleCopyButton = document.querySelector(".console-copy");
const consoleCopyLabel = document.querySelector(".console-copy-label");
let copyResetTimer;
let consoleCopyResetTimer;
const sliderSyncers = [];

function resetCopyLabel() {
  if (!copyLabel) return;
  clearTimeout(copyResetTimer);
  copyLabel.textContent = "Copy command";
}

function resetConsoleCopyLabel() {
  if (!consoleCopyLabel) return;
  clearTimeout(consoleCopyResetTimer);
  consoleCopyLabel.textContent = "Copy";
}

for (const { selector, attribute, prefix } of tabGroups) {
  const list = document.querySelector(selector);
  if (!list) continue;
  const tabs = [...list.querySelectorAll('[role="tab"]')];
  const slider = list.querySelector(".tab-slider");
  let hasActivatedSlider = false;

  function syncSlider(tab, immediate = false) {
    if (!slider || !tab) return;
    if (immediate) slider.style.transition = "none";
    slider.style.width = `${tab.offsetWidth}px`;
    slider.style.height = `${tab.offsetHeight}px`;
    slider.style.transform = `translate3d(${tab.offsetLeft}px, ${tab.offsetTop}px, 0)`;
    slider.style.opacity = "1";
    if (immediate) {
      slider.offsetHeight;
      slider.style.transition = "";
    }
  }

  if (slider) {
    sliderSyncers.push(() => {
      if (!hasActivatedSlider) return;
      const current =
        tabs.find((item) => item.getAttribute("aria-selected") === "true") ||
        tabs[0];
      syncSlider(current, true);
    });
  }

  function activate(tab, focus = false) {
    const prevTab =
      tabs.find((item) => item.getAttribute("aria-selected") === "true") ||
      tabs[0];

    if (slider && !hasActivatedSlider) {
      hasActivatedSlider = true;
      syncSlider(prevTab, true);
      list.classList.add("has-slider");
      requestAnimationFrame(() => syncSlider(tab));
    } else {
      syncSlider(tab);
    }

    for (const item of tabs) {
      const selected = item === tab;
      item.setAttribute("aria-selected", String(selected));
      item.tabIndex = selected ? 0 : -1;
      const panel = document.getElementById(
        `${prefix}${item.getAttribute(attribute)}`,
      );
      if (panel) panel.hidden = !selected;
    }
    if (focus) tab.focus();
    if (selector === ".install-tabs") resetCopyLabel();
    if (selector === ".console-tabs") resetConsoleCopyLabel();
  }

  list.addEventListener("click", (event) => {
    const tab = event.target.closest('[role="tab"]');
    if (tab && list.contains(tab)) activate(tab);
  });

  list.addEventListener("keydown", (event) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const current = tabs.indexOf(document.activeElement);
    const next =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? tabs.length - 1
          : (current + (event.key === "ArrowRight" ? 1 : -1) + tabs.length) %
            tabs.length;
    activate(tabs[next], true);
  });
}

let resizeRaf;
window.addEventListener("resize", () => {
  cancelAnimationFrame(resizeRaf);
  resizeRaf = requestAnimationFrame(() => {
    for (const sync of sliderSyncers) sync();
  });
});

copyButton?.addEventListener("click", async () => {
  const selected = document.querySelector(
    '.install-tabs [aria-selected="true"]',
  );
  const command = installCommands[selected?.dataset.install];
  if (!command || !copyLabel) return;
  try {
    await navigator.clipboard.writeText(command);
    copyLabel.textContent = "Copied";
  } catch {
    copyLabel.textContent = "Select the command above to copy";
  }
  clearTimeout(copyResetTimer);
  copyResetTimer = setTimeout(resetCopyLabel, 3500);
});

consoleCopyButton?.addEventListener("click", async () => {
  const selected = document.querySelector(
    '.console-tabs [aria-selected="true"]',
  );
  const command = consoleCommands[selected?.dataset.panel];
  if (!command || !consoleCopyLabel) return;
  try {
    await navigator.clipboard.writeText(command);
    consoleCopyLabel.textContent = "Copied";
  } catch {
    consoleCopyLabel.textContent = "Copy manually";
  }
  clearTimeout(consoleCopyResetTimer);
  consoleCopyResetTimer = setTimeout(resetConsoleCopyLabel, 3500);
});

const headerNotch = document.querySelector(".header-notch");
const menuToggle = document.querySelector(".menu-toggle");
const siteNav = document.querySelector(".site-nav");

function closeMenu() {
  siteNav?.classList.remove("is-open");
  menuToggle?.setAttribute("aria-expanded", "false");
  menuToggle?.setAttribute("aria-label", "Open navigation");
}

menuToggle?.addEventListener("click", () => {
  const open = menuToggle.getAttribute("aria-expanded") !== "true";
  siteNav?.classList.toggle("is-open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute(
    "aria-label",
    open ? "Close navigation" : "Open navigation",
  );
});

siteNav?.addEventListener("click", (event) => {
  if (event.target.closest("a")) closeMenu();
});

document.addEventListener("click", (event) => {
  if (
    menuToggle?.getAttribute("aria-expanded") === "true" &&
    headerNotch &&
    !headerNotch.contains(event.target)
  ) {
    closeMenu();
  }
});

document.addEventListener("keydown", (event) => {
  if (
    event.key === "Escape" &&
    menuToggle?.getAttribute("aria-expanded") === "true"
  ) {
    closeMenu();
    menuToggle.focus();
  }
});

const navLinks = [...document.querySelectorAll('.site-nav a[href^="#"]')];
const observedSections = navLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

if ("IntersectionObserver" in window && observedSections.length) {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const activeId = `#${entry.target.id}`;
        for (const link of navLinks) {
          const match = link.getAttribute("href") === activeId;
          link.classList.toggle("is-active", match);
          if (match) link.setAttribute("aria-current", "location");
          else link.removeAttribute("aria-current");
        }
      }
    },
    { rootMargin: "-35% 0px -55% 0px" },
  );

  for (const section of observedSections) observer.observe(section);
}

function splitTextForReveal(element) {
  const plainText = element.textContent.trim().replace(/\s+/g, " ");
  let unitIndex = 0;
  let lastWasBreakOrSpace = true;

  function transformNode(node) {
    if (node.nodeType === Node.TEXT_NODE) {
      const frag = document.createDocumentFragment();
      const collapsed = node.textContent.replace(/\s+/g, " ");
      const parts = collapsed.split(/(\s+)/);
      for (const part of parts) {
        if (!part) continue;
        if (/^\s+$/.test(part)) {
          if (!lastWasBreakOrSpace) {
            frag.appendChild(document.createTextNode(" "));
            lastWasBreakOrSpace = true;
          }
          continue;
        }

        const wordSpan = document.createElement("span");
        wordSpan.className = "word";
        wordSpan.style.display = "inline-block";
        wordSpan.style.whiteSpace = "nowrap";
        for (const ch of part) {
          const charSpan = document.createElement("span");
          charSpan.className = "char";
          charSpan.style.setProperty("--char-index", String(unitIndex++));
          charSpan.textContent = ch;
          wordSpan.appendChild(charSpan);
        }
        frag.appendChild(wordSpan);
        lastWasBreakOrSpace = false;
      }
      return frag;
    }

    if (node.nodeType === Node.ELEMENT_NODE) {
      if (node.tagName === "BR") {
        lastWasBreakOrSpace = true;
        return node.cloneNode(false);
      }
      const clone = node.cloneNode(false);
      for (const child of node.childNodes) {
        clone.appendChild(transformNode(child));
      }
      return clone;
    }

    return document.createDocumentFragment();
  }

  const srOnly = document.createElement("span");
  srOnly.className = "sr-only";
  srOnly.textContent = plainText;

  const visualWrapper = document.createElement("span");
  visualWrapper.setAttribute("aria-hidden", "true");
  for (const child of element.childNodes) {
    visualWrapper.appendChild(transformNode(child));
  }
  while (
    visualWrapper.lastChild &&
    visualWrapper.lastChild.nodeType === Node.TEXT_NODE &&
    !visualWrapper.lastChild.textContent.trim()
  ) {
    visualWrapper.removeChild(visualWrapper.lastChild);
  }

  element.replaceChildren(srOnly, visualWrapper);
}

const prefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches;

if (!prefersReducedMotion && "IntersectionObserver" in window) {
  document.documentElement.classList.add("js-motion");

  const textRevealItems = [
    ...document.querySelectorAll('[data-text-reveal="scroll"]'),
  ];
  const scrollTextObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting && entry.boundingClientRect.top >= 0) {
          continue;
        }
        const el = entry.target;
        scrollTextObserver.unobserve(el);
        splitTextForReveal(el);
        requestAnimationFrame(() => el.classList.add("is-revealed"));
      }
    },
    { threshold: 0.15 },
  );

  for (const el of textRevealItems) {
    const offset = el.getAttribute("data-reveal-offset") || "0";
    el.style.setProperty("--reveal-offset", `${offset}ms`);
    el.style.setProperty("--char-step", "20ms");
    scrollTextObserver.observe(el);
  }

  const revealItems = [...document.querySelectorAll("[data-reveal]")];
  const revealObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting && entry.boundingClientRect.top >= 0) {
          continue;
        }
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    },
    { threshold: 0.08, rootMargin: "0px 0px -32px 0px" },
  );

  for (const item of revealItems) {
    revealObserver.observe(item);
  }
}
