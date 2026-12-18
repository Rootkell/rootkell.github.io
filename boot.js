const command = "setup website";
const modules = ["Navigation", "Accueil et homelab", "Dossiers projets", "Profil", "Interface"];

export function playSetup() {
  const root = document.documentElement;
  if (!root.classList.contains("setup-pending")) return;

  const setup = document.querySelector("#site-setup");
  const prompt = setup.querySelector(".setup-prompt code");
  const log = setup.querySelector(".setup-log");
  const jobs = modules.map((name) => {
    const line = document.createElement("li");
    const status = document.createElement("span");
    status.textContent = "[PASS]";
    line.append(status, document.createTextNode(name));
    log.append(line);
    return line;
  });
  const timers = [];
  let stopScene;
  let finished = false;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const schedule = (time, callback) => timers.push(setTimeout(callback, time));

  function finish() {
    if (finished) return;
    finished = true;
    stopScene?.();
    for (const id of timers) clearTimeout(id);
    try { localStorage.setItem("portfolio-backbone-seen", "1"); } catch { /* Optional storage. */ }
    root.classList.remove("setup-pending", "setup-reveal");
    if (setup.open) setup.close();
    reduced.removeEventListener("change", onMotionChange);
  }

  function onMotionChange(event) {
    if (event.matches) finish();
  }

  if (!setup.showModal || !Element.prototype.animate || reduced.matches) {
    finish();
    return;
  }
  const scene = import("./boot-scene.js").catch(() => null);
  setup.showModal();
  const url = new URL(location.href);
  if (url.searchParams.get("intro") === "1") {
    url.searchParams.delete("intro");
    history.replaceState(null, "", url);
  }
  setup.addEventListener("close", finish, { once: true });
  setup.addEventListener("cancel", (event) => {
    event.preventDefault();
    finish();
  }, { once: true });
  setup.querySelector(".setup-skip").addEventListener("click", finish, { once: true });
  reduced.addEventListener("change", onMotionChange);

  schedule(180, () => { setup.dataset.phase = "terminal"; });
  [...command].forEach((_, index) => {
    schedule(320 + index * 36, () => { prompt.textContent = command.slice(0, index + 1); });
  });
  jobs.forEach((line, index) => {
    schedule(940 + index * 200, () => { line.classList.add("setup-passed"); });
  });
  schedule(1970, () => { setup.dataset.phase = "blackout"; });
  schedule(2250, async () => {
    const renderer = await scene;
    if (finished) return;
    if (!renderer) {
      finish();
      return;
    }
    setup.dataset.phase = "build";
    stopScene = renderer.renderBackbone(
      document.querySelector(".setup-backbone"),
      setup,
      document.querySelector(".screen.is-current"),
      finish
    );
  });
}
