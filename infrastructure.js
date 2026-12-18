const descriptions = {
  internet: "Le VPS sert de point d’entrée pour les accès distants depuis Internet.",
  vps: "Le VPS porte l’IP publique et le reverse proxy. WireGuard le relie au homelab.",
  home: "Proxmox héberge les VM, les conteneurs LXC et les services. Le stockage et les sauvegardes sont locaux.",
  clients: "Les services publiés sont accessibles depuis un ordinateur, un téléphone ou une tablette."
};

const services = [
  { label: "Machines virtuelles", short: "VM", icon: '<rect x="3" y="4" width="18" height="13" rx="1"/><path d="M12 17v4M8 21h8M7 8h4m-4 3h7"/>' },
  { label: "Conteneurs LXC", short: "LXC", icon: '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Zm0 9 8-4.5M12 12 4 7.5m8 4.5v9"/>' },
  { label: "Services auto-hébergés", short: "Cloud", icon: '<path d="M7 18h11a4 4 0 1 0-.65-7.95A5.5 5.5 0 0 0 6.7 11 3.5 3.5 0 0 0 7 18Z"/><path d="M9 14h6m-3-3v6"/>' },
  { label: "Stockage et sauvegardes", short: "Stockage", icon: '<ellipse cx="12" cy="5.5" rx="7" ry="3"/><path d="M5 5.5v12c0 1.65 3.1 3 7 3s7-1.35 7-3v-12M5 11.5c0 1.65 3.1 3 7 3s7-1.35 7-3"/>' }
];

function mountCloudOrbit(trigger) {
  const orbit = document.getElementById(trigger.getAttribute("aria-controls"));
  orbit.innerHTML = services.map(({ label, short, icon }) =>
    `<li><svg viewBox="0 0 24 24" aria-hidden="true">${icon}</svg><span aria-hidden="true">${short}</span><span class="sr-only">${label}</span></li>`
  ).join("");
  let hovering = false;
  let pinned = false;

  function render() {
    const open = hovering || pinned;
    trigger.setAttribute("aria-expanded", String(open));
    orbit.setAttribute("aria-hidden", String(!open));
    orbit.classList.toggle("is-expanded", open);
  }

  function close() {
    hovering = pinned = false;
    render();
  }

  trigger.addEventListener("pointerenter", (event) => {
    if (event.pointerType !== "mouse") return;
    hovering = true;
    render();
  });
  trigger.addEventListener("pointerleave", () => {
    hovering = false;
    render();
  });
  trigger.addEventListener("focus", () => {
    if (!trigger.matches(":focus-visible")) return;
    pinned = true;
    render();
  });
  trigger.addEventListener("blur", close);
  trigger.addEventListener("click", (event) => {
    if (hovering && event.detail !== 0) return;
    pinned = !pinned;
    render();
  });
  trigger.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || trigger.getAttribute("aria-expanded") !== "true") return;
    event.preventDefault();
    event.stopPropagation();
    close();
  });
  return close;
}

export function mountInfrastructure() {
  const panel = document.querySelector(".infra-console");
  const nodes = [...panel.querySelectorAll("[data-infra]")];
  const description = panel.querySelector(".infra-readout");

  for (const node of nodes) {
    node.addEventListener("click", () => {
      for (const item of nodes) item.setAttribute("aria-pressed", String(item === node));
      description.textContent = descriptions[node.dataset.infra];
    });
  }

  const demo = document.querySelector("#upgrade-demo");
  const map = demo.querySelector(".upgrade-map");
  const buildLabels = map.querySelectorAll(".build-one small, .build-two small");
  const backupLabel = map.querySelector(".backup small");
  const failure = demo.querySelector(".upgrade-failure");
  const status = demo.querySelector(".upgrade-status");
  let outage = false;
  failure.addEventListener("click", () => {
    outage = !outage;
    map.classList.toggle("relay-outage", outage);
    failure.setAttribute("aria-pressed", String(outage));
    failure.textContent = outage ? "Rétablir les VPS build" : "Tester la bascule";
    status.textContent = outage
      ? "Simulation. Les deux VPS build sont indisponibles. Le trafic passe par le VPS de secours."
      : "Simulation. Le trafic principal passe par les VPS build.";
    for (const build of buildLabels) build.textContent = outage ? "Hors ligne" : "6 Go RAM";
    backupLabel.textContent = outage ? "Relais actif" : "En attente";
  });

  const closeOrbits = [...document.querySelectorAll("[data-cloud-dock]")].map(mountCloudOrbit);
  return () => closeOrbits.forEach((close) => close());
}
