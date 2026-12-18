export function prepareAssembly(shell, screen, setup) {
  const stage = shell.querySelector(".stage");
  const surface = stage.querySelector(".stage-surface");
  const borderColor = getComputedStyle(stage).borderTopColor;
  const header = [...shell.querySelector(".site-header").children];
  const footer = [...shell.querySelector(".site-footer").children];
  const content = [...(screen.querySelector(".case-copy") || screen).children];
  const blocks = content.flatMap((element) => element.matches(".hero-content, .profile-copy, .project-grid, .module-heading")
    ? [...element.children] : [element]);
  const buttons = [...stage.querySelectorAll(".case-close")];
  const groups = [
    { elements: header, delay: 0, stride: 72 },
    { elements: [...blocks, ...buttons], delay: 165, stride: 83 },
    { elements: footer, delay: 410, stride: 50 }
  ];
  const pieces = groups.flatMap(({ elements, delay, stride }) => elements
    .filter((element) => !element.hidden && !element.matches(".sr-only") && element.getBoundingClientRect().width > 0)
    .map((element, index) => ({ element, delay: delay + index * stride })));
  const animations = [];
  for (const { element } of pieces) element.dataset.setupPiece = "";
  document.documentElement.classList.add("setup-reveal");

  function animate(element, frames, options) {
    const animation = element.animate(frames, { fill: "both", ...options });
    animations.push(animation);
  }

  function spawnPoint(element, width, height, boardWidth, boardDepth) {
    const area = element.getBoundingClientRect();
    const x = area.left + area.width / 2;
    const y = area.top + area.height / 2;
    const from = [(x / width - .5) * boardWidth * .78, (y / height - .5) * boardDepth * 1.08, 0];
    return { x, y, from };
  }

  return {
    sockets(width, height, boardWidth, boardDepth) {
      return pieces.map(({ element }) => spawnPoint(element, width, height, boardWidth, boardDepth).from);
    },
    play(project, width, height, boardWidth, boardDepth, canvas) {
      const layout = pieces.map(({ element, delay }) => ({
        element, delay, ...spawnPoint(element, width, height, boardWidth, boardDepth)
      }));
      for (const { element, delay, x, y, from } of layout) {
        const [startX, startY] = project(from);
        const dx = startX - x, dy = startY - y;
        animate(element, [
          { opacity: 0, transform: `translate(${dx}px, ${dy}px) perspective(840px) rotateX(46deg) scale(.43)` },
          { opacity: 1, transform: `translate(${dx * .70}px, ${dy * .74}px) perspective(840px) rotateX(33deg) scale(.66)`, offset: .31 },
          { opacity: 1, transform: "translate(0, 0) perspective(840px) rotateX(0deg) scale(1)" }
        ], { delay, duration: 1190, easing: "cubic-bezier(.27,.58,.29,1)" });
      }
      for (const layer of [surface, shell.querySelector(".ambient")]) {
        animate(layer, [{ opacity: 0 }, { opacity: 1 }], { delay: 480, duration: 1060 });
      }
      animate(stage, [{ borderColor: "transparent" }, { borderColor }], { delay: 570, duration: 970 });
      animate(canvas, [{ opacity: 1 }, { opacity: 0 }], { delay: 400, duration: 1150 });
      for (const control of setup.querySelectorAll(".setup-telemetry, .setup-skip")) {
        animate(control, [{ opacity: 1 }, { opacity: 0 }], { delay: 1140, duration: 365 });
      }
      return Promise.all(animations.map((animation) => animation.finished));
    },
    stop() {
      for (const { element } of pieces) delete element.dataset.setupPiece;
      for (const animation of animations) animation.cancel();
    }
  };
}
