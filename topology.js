const devices = {
  internet: {
    label: "Réseau extérieur",
    title: "Internet simulé",
    description: "Le laboratoire reproduit le point de vue d’une personne qui se connecte depuis l’extérieur.",
    facts: [
      ["VPNCLT", "Poste utilisé pour ouvrir le tunnel VPN vers le siège."],
      ["DNSSRV", "DNS public et autorité racine de certificats. Le DNS permet de trouver les services à partir de leur nom."],
      ["INETSRV", "Serveur Web et FTP de la zone Internet du laboratoire."]
    ]
  },
  transit: {
    label: "Séparation des réseaux",
    title: "Transit WAN",
    description: "WANRTR sépare la circulation Internet de la liaison privée entre les sites.",
    facts: [
      ["VRF INET · eBGP", "Table de routage dédiée à Internet. Les routeurs EDGE y échangent leurs routes."],
      ["VRF MAN · OSPF", "Table de routage privée. Elle permet au siège et au site distant d’échanger leurs routes internes."]
    ]
  },
  remote: {
    label: "Agence · REM",
    title: "Site distant",
    description: "L’agence rejoint le siège par le MAN privé et dispose de ses propres services pour ses postes.",
    facts: [
      ["REMFW", "Routeur et pare-feu qui filtre les communications avec le siège."],
      ["REMDCSRV", "Contrôleur du domaine distant, serveur DNS et DHCP des postes de l’agence."],
      ["REMINFRASRV · REMCLT", "Services de fichiers et d’impression d’un côté, poste de test de l’autre."]
    ]
  },
  core: {
    label: "Commutation et routage",
    title: "Cœur du siège",
    description: "Relie les réseaux du siège au transit et offre deux chemins vers l’extérieur.",
    facts: [
      ["EDGE1 / EDGE2", "Deux routeurs de bordure. Le sujet donne la priorité à EDGE1."],
      ["CORESW1 / CORESW2", "LACP regroupe les liaisons entre les deux commutateurs. Les trunks transportent plusieurs VLAN vers les commutateurs d’accès."],
      ["Virtualisation · ESXi", "Des commutateurs virtuels raccordent les machines du siège à leurs VLAN."]
    ]
  },
  services: {
    label: "Réseaux des serveurs et des postes",
    title: "Services internes",
    description: "Le siège sépare les serveurs et les postes utilisateurs pour organiser leurs accès.",
    facts: [
      ["VLAN 10 · Serveurs", "HQINFRASRV fournit le VPN et le DHCP. HQDCSRV héberge l’annuaire, le DNS interne et l’autorité de certification intermédiaire."],
      ["VLAN 20 · Postes", "Les postes du siège reçoivent automatiquement leurs paramètres réseau par DHCP."]
    ]
  },
  dmz: {
    label: "DMZ · VLAN 30",
    title: "Zone exposée",
    description: "Le site Web de l’entreprise est accessible depuis l’extérieur via une zone séparée des services internes.",
    facts: [
      ["HQFWSRV", "Filtre les connexions entrantes et transmet le trafic Web autorisé."],
      ["HQWEBSRV", "Héberge le site Web de l’entreprise derrière le pare-feu."]
    ]
  },
  admin: {
    label: "Gestion et supervision",
    title: "Administration",
    description: "Un réseau dédié regroupe les outils de gestion et de supervision du siège.",
    facts: [
      ["VLAN 99 · Management", "MGMTCLT sert à administrer les équipements. SUPSRV en surveille l’état et les ressources."],
      ["Wi-Fi · VLAN 40 / 50", "Les réseaux invités et objets connectés sont séparés. HQWLC pilote le Wi-Fi."]
    ]
  }
};

const platforms = {
  windows: {
    areas: ["internet", "services", "dmz", "remote"],
    label: "Systèmes Windows",
    title: "Windows",
    description: "Windows héberge l’annuaire et le Web du siège, ainsi que plusieurs postes du laboratoire.",
    facts: [
      ["Siège", "HQDCSRV héberge Active Directory. HQWEBSRV héberge le Web. HQCLT représente un poste utilisateur."],
      ["Accès et agence", "VPNCLT et REMCLT représentent les postes distants. REMDCSRV héberge l’annuaire du site distant."]
    ]
  },
  linux: {
    areas: ["internet", "services", "admin"],
    label: "Systèmes Linux",
    title: "Linux",
    description: "Les serveurs Debian rendent les services de nommage, de connexion et de supervision.",
    facts: [
      ["Internet simulé", "DNSSRV sert le DNS public. INETSRV héberge le Web et le FTP de cette zone."],
      ["Siège", "HQINFRASRV fournit notamment le DHCP et OpenVPN. HQMAILSRV gère la messagerie et SUPSRV la supervision."]
    ]
  },
  esxi: {
    areas: ["services", "dmz", "admin"],
    label: "Hyperviseur du siège",
    title: "VMware ESXi",
    description: "Au siège, ESXi héberge les machines virtuelles raccordées aux différents réseaux.",
    facts: [
      ["Hébergement", "Les VM du siège partagent l’infrastructure de virtualisation et restent rattachées à leurs segments respectifs."],
      ["Raccordement", "Les commutateurs virtuels raccordent les VM aux VLAN transportés par les trunks."]
    ]
  },
  proxmox: {
    areas: ["internet", "remote"],
    label: "Hyperviseur de laboratoire",
    title: "Proxmox VE",
    description: "Le sujet prévoit Proxmox pour virtualiser la zone Internet et le propose aussi pour le site distant.",
    facts: [
      ["Internet simulé", "Les postes extérieurs et les serveurs publics dialoguent par un pont virtuel."],
      ["Site distant", "Le schéma de référence propose Proxmox ou ESXi pour héberger les machines de l’agence."]
    ]
  }
};

const vpnRoute = {
  label: "Accès distant · OpenVPN",
  title: "Du poste au siège",
  description: "Le tracé suit la connexion prévue par le sujet, depuis le poste extérieur jusqu’au serveur VPN.",
  facts: [
    ["Départ · VPNCLT", "Le poste extérieur initie la connexion."],
    ["Transit · WANRTR et EDGE", "La connexion passe par le réseau Internet simulé et la bordure du siège."],
    ["Arrivée · HQINFRASRV", "Le serveur termine le tunnel. Le sujet prévoit un certificat et une authentification Active Directory, puis l’accès aux ressources de HQ et de REM."]
  ]
};

export function mountTopology(topology) {
  const map = topology.querySelector(".network-map");
  const nodes = [...map.querySelectorAll("[data-device]")];
  const links = [...map.querySelectorAll("[data-endpoints]")];
  const platformButtons = [...topology.querySelectorAll("[data-platform]")];
  const toggle = topology.querySelector(".network-vpn");
  const vpnLegend = topology.querySelector(".legend-vpn");
  const inspector = topology.querySelector(".network-info");
  const label = inspector.querySelector(".network-info-label");
  const title = inspector.querySelector("h3");
  const description = inspector.querySelector(".network-description");
  const facts = inspector.querySelector(".network-facts");
  const smallScreen = matchMedia("(max-width: 760px)");
  let selected = "core";
  let vpn = false;
  let platform = null;

  function showDetails(info, highlight) {
    for (const node of nodes) {
      node.setAttribute("aria-pressed", String(node.dataset.device === highlight));
    }
    for (const link of links) {
      link.classList.toggle("wire-selected", link.dataset.endpoints.split(" ").includes(highlight));
    }

    label.textContent = info.label;
    title.textContent = info.title;
    description.textContent = info.description;
    facts.replaceChildren(...info.facts.map(([name, text]) => {
      const row = document.createElement("div");
      const term = document.createElement("dt");
      const definition = document.createElement("dd");
      term.textContent = name;
      definition.textContent = text;
      row.append(term, definition);
      return row;
    }));
  }

  function scrollTo(element) {
    const reduced = document.documentElement.classList.contains("motion-off");
    element.scrollIntoView({ block: "nearest", behavior: reduced ? "instant" : "smooth" });
  }

  function selectPlatform(name) {
    platform = name;
    map.classList.toggle("platform-filter", Boolean(name));
    const areas = platforms[name]?.areas ?? [];
    for (const node of nodes) {
      node.classList.toggle("platform-match", areas.includes(node.dataset.device));
    }
    for (const button of platformButtons) {
      button.setAttribute("aria-pressed", String(button.dataset.platform === name));
    }
  }

  function setVpn(enabled) {
    vpn = enabled;
    toggle.setAttribute("aria-pressed", String(vpn));
    map.classList.toggle("vpn-on", vpn);
    vpnLegend.hidden = !vpn;
  }

  for (const node of nodes) {
    node.addEventListener("click", (event) => {
      selected = node.dataset.device;
      selectPlatform(null);
      showDetails(devices[selected], selected);
      if (smallScreen.matches && event.detail > 0) scrollTo(inspector);
    });
  }

  for (const button of platformButtons) {
    button.addEventListener("click", (event) => {
      const currentPlatform = button.dataset.platform;
      setVpn(false);
      selectPlatform(platform === currentPlatform ? null : currentPlatform);
      if (platform) showDetails(platforms[platform], null);
      else showDetails(devices[selected], selected);
      if (smallScreen.matches && event.detail > 0) scrollTo(inspector);
    });
  }

  toggle.addEventListener("click", () => {
    selectPlatform(null);
    setVpn(!vpn);
    if (vpn) showDetails(vpnRoute, null);
    else showDetails(devices[selected], selected);
  });

  inspector.querySelector(".network-back").addEventListener("click", () => {
    const target = platformButtons.find((button) => button.dataset.platform === platform)
      ?? nodes.find((button) => button.dataset.device === selected);
    target.focus({ preventScroll: true });
    scrollTo(map);
  });
  showDetails(devices[selected], selected);
}
