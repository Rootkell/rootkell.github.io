const steps = [
  {
    state: "ready",
    manual: ["Tu ouvres le dépôt et choisis les commandes de vérification.", "$ git status --short", "Dépôt repéré"],
    engine: ["AXIOM inspecte le dépôt et prépare un plan de contrôle adapté au projet Rust.", "Dépôt → Plan de contrôle", "Plan prêt"]
  },
  {
    state: "checking",
    manual: ["Tu lances la vérification de formatage depuis le terminal.", "$ cargo fmt --check", "Contrôle en cours"],
    engine: ["Le moteur exécute la vérification prévue et retient son résultat.", "Plan → Vérification Rust", "Contrôle en cours"]
  },
  {
    state: "failed",
    manual: ["La commande revient en échec. La sortie indique où examiner le formatage.", "cargo fmt · code de sortie 1", "Écart détecté"],
    engine: ["AXIOM associe l’échec du formatage au diagnostic de la tâche. Tu décides de la correction.", "Vérification → Diagnostic", "Écart détecté"]
  },
  {
    state: "passed",
    manual: ["Après ta correction, tu relances le formatage puis les tests pour confirmer le résultat.", "$ cargo fmt --check && cargo test", "Contrôles réussis"],
    engine: ["Tu demandes de rejouer le plan. Le moteur conserve le nouveau résultat pour la revue.", "Plan rejoué → Résultats", "Contrôles réussis"]
  }
];

export function mountComparison(demo) {
  const play = demo.querySelector(".demo-play");
  const next = demo.querySelector(".demo-next");
  const position = demo.querySelector(".demo-position");
  const stages = [...demo.querySelectorAll("[data-demo-step]")];
  const tracks = [...demo.querySelectorAll(".demo-track")].map((track) => ({
    steps: track.querySelectorAll(".demo-steps li"),
    message: track.querySelector(".demo-message"),
    command: track.querySelector(".demo-command"),
    result: track.querySelector(".demo-result")
  }));
  const last = steps.length - 1;
  let index = 0;
  let timer;

  function updateControls() {
    const running = timer !== undefined;
    demo.classList.toggle("demo-running", running);
    play.textContent = running ? "Pause" : index === last ? "Rejouer" : index === 0 ? "Lancer" : "Reprendre";
    next.textContent = index === last ? "Recommencer" : "Étape suivante";
  }

  function stop() {
    clearInterval(timer);
    timer = undefined;
    updateControls();
  }

  function render() {
    const step = steps[index];
    const updateStep = (item, position) => {
      item.classList.toggle("step-complete", position < index);
      if (position === index) item.setAttribute("aria-current", "step");
      else item.removeAttribute("aria-current");
    };
    stages.forEach(updateStep);
    tracks.forEach((track, trackIndex) => {
      track.steps.forEach(updateStep);
      const [message, command, result] = trackIndex === 0 ? step.manual : step.engine;
      track.message.textContent = message;
      track.command.textContent = command;
      track.result.textContent = result;
    });
    demo.dataset.state = step.state;
    demo.style.setProperty("--progress", index / last);
    position.textContent = `Étape ${index + 1} sur ${steps.length} · ${tracks[1].result.textContent}`;
    updateControls();
  }

  play.addEventListener("click", () => {
    if (timer !== undefined) {
      stop();
      return;
    }
    if (index === last) index = 0;
    timer = setInterval(() => {
      index += 1;
      if (index === last) stop();
      render();
    }, 2150);
    render();
  });

  function jumpTo(position) {
    stop();
    index = position;
    render();
  }

  next.addEventListener("click", () => jumpTo((index + 1) % steps.length));
  stages.forEach((stage, position) => stage.addEventListener("click", () => jumpTo(position)));
  render();
  return {
    stop,
    setMotion(paused) {
      play.disabled = paused;
      if (paused) stop();
    }
  };
}
