import { mountCursor } from "./cursor.js";
import { mountInfrastructure } from "./infrastructure.js";
import { mountTopology } from "./topology.js";
import { playSetup } from "./boot.js";
import { mountComparison } from "./comparison.js";

const shell = document.querySelector(".shell");
const setup = document.querySelector("#site-setup");
const stage = document.querySelector(".stage");
const screens = [...stage.querySelectorAll(".screen")];
const screenById = new Map(screens.map((screen) => [screen.id, screen]));
const nav = [...document.querySelectorAll("[data-nav]")];
const motion = document.querySelector("#motion");
const preferredMotion = matchMedia("(prefers-reduced-motion: reduce)");
const keyboardHint = document.querySelector(".keyboard-hint");
const caseNav = document.querySelector(".case-nav");
const closeCase = document.querySelector("#close-case");
const comparison = mountComparison(document.querySelector("#panneau-comparaison-axiom"));
const previousCase = document.querySelector("#previous-case");
const nextCase = document.querySelector("#next-case");

const modules = ["haut", "projets", "profil"];
const projects = [
  { id: "sae-501", name: "SAÉ 501" },
  { id: "axiom", name: "AXIOM" },
  { id: "infra-multi-vps", name: "Infra multi-VPS" }
];
const tabsByProject = new Map(
  screens.filter((screen) => screen.querySelector(".case-tabs")).map((screen) => [
    screen.id, [...screen.querySelectorAll('[role="tab"]')]
  ])
);
const detailRoutes = new Map([
  ...["ultra", "detail-ultra", "apercu-ultra"].map((id) => [id, { id: "infra-multi-vps", step: 0 }])
]);
for (const [id, tabs] of tabsByProject) {
  tabs.forEach((tab, index) => {
    detailRoutes.set(tab.dataset.route ?? tab.getAttribute("aria-controls"), { id, step: index });
  });
}

let current = null;
let paused = preferredMotion.matches;
let tabSlide;
let entering;
let outgoing;
let leaving;
const moduleOrder = ["haut", "projets", ...projects.map(({ id }) => id), "profil"];
const pageEase = "cubic-bezier(.22,.75,.22,1)";

function readRoute() {
  const hash = location.hash.slice(1);
  if (detailRoutes.has(hash)) return detailRoutes.get(hash);
  return { id: screenById.has(hash) ? hash : "haut", step: 0 };
}

function selectTab(projectId, index) {
  const tabs = tabsByProject.get(projectId);
  if (projectId === "axiom" && index !== 0) comparison.stop();
  tabs.forEach((tab, position) => {
    const selected = index === position;
    tab.setAttribute("aria-selected", String(selected));
    tab.tabIndex = selected ? 0 : -1;
    document.getElementById(tab.getAttribute("aria-controls")).hidden = !selected;
  });
}

function updateTab(projectId, tabs, index) {
  const previous = tabs.findIndex((tab) => tab.getAttribute("aria-selected") === "true");
  if (previous === index) return;

  tabSlide?.cancel();
  selectTab(projectId, index);
  const tab = tabs[index];
  const panel = document.getElementById(tab.getAttribute("aria-controls"));
  if (!paused && panel.animate) {
    const distance = index > previous ? 30 : -30;
    tabSlide = panel.animate([
      { opacity: .43, transform: `translateX(${distance}px)` },
      { opacity: 1, transform: "translateX(0)" }
    ], { duration: 250, easing: "cubic-bezier(.16,.7,.22,1)" });
  }
  const target = index ? tab.dataset.route ?? tab.getAttribute("aria-controls") : projectId;
  history.replaceState(null, "", "#" + target);
  document.getElementById(projectId).scrollTop = 0;
  cursor.refresh();
}

for (const [projectId, tabs] of tabsByProject) {
  const tabList = tabs[0].parentElement;
  tabList.hidden = false;
  selectTab(projectId, 0);
  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => updateTab(projectId, tabs, index));
    tab.addEventListener("keydown", (event) => {
      const shortcut = {
        ArrowLeft: (index + tabs.length - 1) % tabs.length,
        ArrowRight: (index + 1) % tabs.length,
        Home: 0,
        End: tabs.length - 1
      };
      if (!Object.hasOwn(shortcut, event.key)) return;
      event.preventDefault();
      event.stopPropagation();
      const next = shortcut[event.key];
      updateTab(projectId, tabs, next);
      tabs[next].focus();
    });
  });
}

function updateChrome(id) {
  const projectIndex = projects.findIndex((project) => project.id === id);
  const projectOpen = projectIndex !== -1;
  for (const tab of nav) {
    if (tab.dataset.nav === (projectOpen ? "projets" : id)) tab.setAttribute("aria-current", "page");
    else tab.removeAttribute("aria-current");
  }
  shell.dataset.module = id;
  caseNav.hidden = !projectOpen;
  closeCase.hidden = !projectOpen;
  keyboardHint.hidden = projectOpen;
  if (projectOpen) {
    const before = projects[(projectIndex + projects.length - 1) % projects.length];
    const after = projects[(projectIndex + 1) % projects.length];
    previousCase.href = "#" + before.id;
    previousCase.textContent = before.name;
    previousCase.setAttribute("aria-label", "Projet précédent, " + before.name);
    nextCase.href = "#" + after.id;
    nextCase.textContent = after.name;
    nextCase.setAttribute("aria-label", "Projet suivant, " + after.name);
  }
  const label = projectOpen ? projects[projectIndex].name : nav.find((tab) => tab.dataset.nav === id).textContent;
  document.title = id === "haut" ? "Soulaym A — L’envers du réseau" : label + " — Soulaym A";
}

function settlePage() {
  entering?.cancel();
  outgoing?.cancel();
  entering = outgoing = undefined;
  if (!leaving) return;
  leaving.hidden = true;
  leaving.classList.remove("is-leaving");
  leaving = undefined;
}

function animatePage(previous, next, direction, currentPose) {
  const detail = (previous.id === "projets" && next.classList.contains("case-screen"))
    || (next.id === "projets" && previous.classList.contains("case-screen"));
  const sign = direction || Math.sign(moduleOrder.indexOf(next.id) - moduleOrder.indexOf(previous.id));
  const axis = detail ? "Y" : "X";
  const enterFrom = `${axis === "Y" ? 14 * sign : 23 * sign}px`;
  const exitTo = `${axis === "Y" ? -7 * sign : -11 * sign}px`;
  leaving = previous;
  previous.classList.add("is-leaving");
  const exit = previous.animate([
    currentPose || { opacity: 1, transform: "none" },
    { opacity: 0, transform: `translate${axis}(${exitTo})` }
  ], { duration: 145, easing: pageEase, fill: "forwards" });
  outgoing = exit;
  exit.onfinish = () => {
    if (outgoing !== exit) return;
    previous.hidden = true;
    previous.classList.remove("is-leaving");
    leaving = outgoing = undefined;
    exit.cancel();
  };
  const enter = next.animate([
    { opacity: .48, transform: `translate${axis}(${enterFrom})` },
    { opacity: 1, transform: "none" }
  ], { duration: 235, easing: pageEase });
  entering = enter;
  enter.onfinish = () => {
    if (entering === enter) entering = undefined;
    cursor.refresh();
  };
}

function show({ id, step }, focus = true, direction = 0) {
  const next = screenById.get(id);
  const tabs = tabsByProject.get(id);
  if (tabs && tabs[step].getAttribute("aria-selected") !== "true") selectTab(id, step);
  if (current === next) return;

  const previous = current;
  const transition = previous && !paused && !setup.open && !document.hidden && next.animate;
  let currentPose;
  if (transition && entering?.playState === "running") {
    const { opacity, transform } = getComputedStyle(previous);
    currentPose = { opacity, transform };
  }
  settlePage();
  tabSlide?.cancel();
  closeCloudOrbits();
  if (previous?.id === "axiom") comparison.stop();
  current = next;
  if (previous) {
    previous.inert = true;
    previous.classList.remove("is-current");
    if (!transition) previous.hidden = true;
  } else {
    for (const screen of screens) {
      screen.hidden = screen !== next;
      screen.inert = screen !== next;
    }
  }
  next.classList.add("is-current");
  next.inert = false;
  next.hidden = false;
  next.scrollTop = 0;
  updateChrome(id);

  if (transition) animatePage(previous, next, direction, currentPose);
  if (focus) next.querySelector("h1").focus({ preventScroll: true });
  cursor.refresh();
}

function go(id, direction = 0) {
  if (location.hash !== "#" + id) history.pushState(null, "", "#" + id);
  show(readRoute(), true, direction);
}

function setMotion(value) {
  paused = value;
  const label = value ? "Relancer les animations" : "Mettre les animations en pause";
  motion.setAttribute("aria-label", label);
  motion.setAttribute("aria-pressed", String(value));
  motion.title = label;
  document.documentElement.classList.toggle("motion-off", value);
  document.documentElement.classList.toggle("motion-on", !value);
  if (value) {
    settlePage();
    tabSlide?.cancel();
  }
  comparison.setMotion(value);
  cursor.setPaused(value);
}

function leaveProject() {
  const projectLink = document.querySelector(`.project-card[href="#${current.id}"]`);
  go("projets");
  projectLink?.focus({ preventScroll: true });
}

const closeCloudOrbits = mountInfrastructure();
mountTopology(document.querySelector("#panneau-topologie-sae"));
document.documentElement.classList.add("module-ui");
const cursor = mountCursor();
show(readRoute(), false);
motion.hidden = false;
setMotion(paused);
playSetup();

motion.addEventListener("click", () => setMotion(!paused));
preferredMotion.addEventListener("change", (event) => setMotion(event.matches));

document.addEventListener("click", (event) => {
  const link = event.target.closest('a[href^="#"]');
  if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  if (link.hash === "#contenu") {
    event.preventDefault();
    current.querySelector("h1").focus({ preventScroll: true });
    return;
  }
  const id = link.hash.slice(1);
  if (!screenById.has(id) && !detailRoutes.has(id)) return;
  event.preventDefault();
  if (link === closeCase) leaveProject();
  else go(id, link === previousCase ? -1 : link === nextCase ? 1 : 0);
});

window.addEventListener("popstate", () => show(readRoute()));
window.addEventListener("hashchange", () => show(readRoute()));
document.addEventListener("visibilitychange", () => {
  document.documentElement.classList.toggle("tab-inactive", document.hidden);
  if (document.hidden) {
    settlePage();
    comparison.stop();
  }
});

window.addEventListener("keydown", (event) => {
  if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || setup.open) return;
  const projectOpen = current.classList.contains("case-screen");
  if (event.key === "Escape" && projectOpen) {
    event.preventDefault();
    leaveProject();
    return;
  }
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
  if (event.target.closest?.('[role="tabpanel"], input, textarea, select, [contenteditable="true"]')) return;
  const order = projectOpen ? projects.map((project) => project.id) : modules;
  const direction = event.key === "ArrowRight" ? 1 : -1;
  const index = (order.indexOf(current.id) + direction + order.length) % order.length;
  event.preventDefault();
  go(order[index], direction);
});

const copy = document.querySelector("#copy");
const copyStatus = document.querySelector("#copy-status");
if (navigator.clipboard?.writeText) {
  let reset;
  copy.hidden = false;
  copy.addEventListener("click", async () => {
    const url = new URL(location.href);
    url.hash = "";
    try {
      await navigator.clipboard.writeText(url.href);
      copy.textContent = copyStatus.textContent = "Lien copié";
    } catch {
      copy.textContent = copyStatus.textContent = "Copie indisponible";
    }
    clearTimeout(reset);
    reset = setTimeout(() => {
      copy.textContent = "Copier le lien du portfolio";
      copyStatus.textContent = "";
    }, 2400);
  });
}
