const hotspot = {
  arrow: [5, 4], hover: [5, 4], link: [14, 5], text: [18, 18],
  move: [18, 18], grab: [18, 16], grabbing: [18, 17], wait: [18, 18],
  disabled: [18, 18], crosshair: [18, 18], ew: [18, 18], ns: [18, 18],
  nwse: [18, 18], nesw: [18, 18]
};

const artwork = `
  <canvas></canvas>
  <div class="cursor-marker" data-kind="arrow">
    <i class="cursor-halo"></i>
    <svg viewBox="0 0 36 36" class="cursor-solid" focusable="false">
      <defs>
        <linearGradient id="pointer-metal" x2=".8" y2="1" gradientUnits="objectBoundingBox">
          <stop stop-color="var(--bright)"/><stop offset=".24" stop-color="var(--face)"/>
          <stop offset=".65" stop-color="var(--middle)"/><stop offset="1" stop-color="var(--dark)"/>
        </linearGradient>
        <linearGradient id="pointer-edge" x2=".73" y2="1" gradientUnits="objectBoundingBox">
          <stop stop-color="var(--light)"/><stop offset=".45" stop-color="var(--rim)"/>
          <stop offset="1" stop-color="var(--middle)"/>
        </linearGradient>
        <path id="pointer-shaft" d="M5 4Q4 3.4 4.4 5L10.7 28.5Q11.4 31.7 13.4 28.8L18.6 21.6L28.7 21.5Q32 21.5 29.5 19.4Z"/>
        <g id="pointer-arrow">
          <use href="#pointer-shaft" transform="translate(.8 1.5)" fill="var(--cast)" stroke="#100c0c" stroke-width="1.25" opacity=".8"/>
          <use href="#pointer-shaft" fill="url(#pointer-metal)" stroke="url(#pointer-edge)" stroke-width="1.1" stroke-linejoin="round"/>
          <path d="M6.5 6L17.6 20.1L28 20.3L19 15.1Z" fill="var(--light)" opacity=".16"/>
          <path d="M6.5 6L11.9 27.1L17.6 20.1Z" fill="var(--dark)" opacity=".48"/>
          <path d="M6.4 6.1L11.9 26.3M7 6.6L26.8 18.9" fill="none" stroke="var(--light)" stroke-width=".58" stroke-linecap="round" opacity=".67"/>
        </g>

        <path id="pointer-link-outline" d="M14 5.1C12.8 5 12 5.8 12 7.2V18L9.1 15.3C7.2 13.7 4.9 15.7 6.3 17.8L12.1 26.7Q13.3 28.7 14.3 31H27.1L29.3 22.3Q30.4 17.4 27.4 16.4L25 16.6Q24.3 13.5 20.9 14.8Q19.6 12.1 16.1 14.1V7.1Q16 5.1 14 5.1Z"/>
        <path id="pointer-grab-outline" d="M13.8 30.5L7 21.1C5.7 19 8.3 17.5 9.9 19L12.7 21.3L9.5 12.4C8.7 10 11.6 8.6 12.7 11L15.6 17.2L14 8.1C13.6 5.6 17.1 5 17.6 7.6L19.6 16L20.4 7.4C20.8 4.7 24.2 5.3 24 7.9L23.4 17L26.6 10.1C27.7 7.7 30.8 9.3 29.9 11.4L27.4 22.7L24.8 30.5Z"/>
        <path id="pointer-grabbing-outline" d="M12.7 30.5L7.8 23.2Q5.4 19.6 9.1 18L12 18.3V14.2C12 11 15.2 10.4 16.5 12.5C17.9 9.9 21.3 10.5 22.2 12.9C24.3 11 27 12.7 27.1 15.1C29.7 14.7 31.3 17.2 29.9 20.2L26.6 30.5Z"/>
        <g id="pointer-link">
          <use href="#pointer-link-outline" transform="translate(.7 1.1)" fill="var(--cast)" stroke="var(--cast)" stroke-width="1.4"/>
          <use href="#pointer-link-outline" fill="url(#pointer-metal)" stroke="url(#pointer-edge)" stroke-width="1.1"/>
          <path d="M13.6 7.4V17.4M16.5 14.5V18.5M21 15.5V19M25.4 16.8V20" fill="none" stroke="var(--bright)" stroke-linecap="round" stroke-width=".8" opacity=".65"/>
        </g>
        <g id="pointer-grab"><use href="#pointer-grab-outline" fill="url(#pointer-metal)" stroke="url(#pointer-edge)" stroke-width="1.25"/></g>
        <g id="pointer-grabbing"><use href="#pointer-grabbing-outline" fill="url(#pointer-metal)" stroke="url(#pointer-edge)" stroke-width="1.25"/></g>

        <path id="pointer-text-line" d="M10 6Q15 6 18 8Q21 6 26 6M18 8V28M10 30Q15 30 18 28Q21 30 26 30"/>
        <path id="pointer-move-line" d="M18 5V31M13.5 9.5L18 5L22.5 9.5M13.5 26.5L18 31L22.5 26.5M5 18H31M9.5 13.5L5 18L9.5 22.5M26.5 13.5L31 18L26.5 22.5"/>
        <path id="pointer-crosshair-line" d="M18 6V30M6 18H30"/>
        <path id="pointer-resize-line" d="M7 18H29M12 13L7 18L12 23M24 13L29 18L24 23"/>
        <path id="pointer-disabled-line" d="M9.8 9.8L26.2 26.2M29.5 18A11.5 11.5 0 1 1 6.5 18A11.5 11.5 0 1 1 29.5 18Z"/>
        <g id="pointer-text" class="cursor-metal-line"><use href="#pointer-text-line"/><use href="#pointer-text-line" class="cursor-metal-shine"/></g>
        <g id="pointer-move" class="cursor-metal-line"><use href="#pointer-move-line"/><use href="#pointer-move-line" class="cursor-metal-shine"/></g>
        <g id="pointer-crosshair" class="cursor-metal-line"><use href="#pointer-crosshair-line"/><use href="#pointer-crosshair-line" class="cursor-metal-shine"/></g>
        <g id="pointer-disabled" class="cursor-metal-line"><use href="#pointer-disabled-line"/><use href="#pointer-disabled-line" class="cursor-metal-shine"/></g>
        <g id="pointer-ew" class="cursor-metal-line"><use href="#pointer-resize-line"/><use href="#pointer-resize-line" class="cursor-metal-shine"/></g>
        <use id="pointer-ns" href="#pointer-ew" transform="rotate(90 18 18)"/>
        <use id="pointer-nwse" href="#pointer-ew" transform="rotate(45 18 18)"/>
        <use id="pointer-nesw" href="#pointer-ew" transform="rotate(-45 18 18)"/>
        <g id="pointer-wait">
          <circle cx="18" cy="18" r="10" fill="none" stroke="#573e35" stroke-width="4"/>
          <path d="M18 8A10 10 0 0 1 28 18" fill="none" stroke="url(#pointer-edge)" stroke-width="4" stroke-linecap="round"/>
        </g>
      </defs>
      <use class="cursor-shape" href="#pointer-arrow"/>
    </svg>
  </div>`;

const selectableText = "p,h1,h2,h3,h4,dt,dd,li,pre,code,figcaption,blockquote,output";
const interactive = "button,summary,[role='button'],[role='tab'],input,select";
const textInput = "textarea,input:not([type]),input:is([type='text'],[type='search'],[type='url'],[type='email'],[type='tel'],[type='password'],[type='number']),[contenteditable]:not([contenteditable='false'])";

export function mountCursor() {
  const fine = matchMedia("(any-pointer: fine)");
  const forcedColors = matchMedia("(forced-colors: active)");
  const root = document.documentElement;
  let marker, shape, canvas, context, range;
  let dirty = false;
  let pointerTarget = null;

  function prepare() {
    if (marker) return;
    const overlay = document.createElement("div");
    overlay.className = "portfolio-cursor";
    overlay.setAttribute("aria-hidden", "true");
    overlay.innerHTML = artwork;
    document.body.append(overlay);
    marker = overlay.querySelector(".cursor-marker");
    shape = overlay.querySelector(".cursor-shape");
    canvas = overlay.querySelector("canvas");
    range = document.createRange();
  }

  function prepareEffects() {
    if (paused || context !== undefined) return;
    context = canvas.getContext("2d");
    resize();
  }

  let active = false;
  let paused = false;
  let pressed = false;
  let frame = 0;
  let x = 0;
  let y = 0;
  let width = 0;
  let height = 0;
  let kind = "";
  let moveTime = 0;
  let tiltX = 0;
  let tiltY = 0;
  let points = [];
  let particles = [];
  let waves = [];

  function isOnText(target) {
    if (!target.closest(selectableText)) return false;
    const caret = document.caretPositionFromPoint?.(x, y);
    const fallback = caret ? null : document.caretRangeFromPoint?.(x, y);
    const text = caret?.offsetNode ?? fallback?.startContainer;
    if (text?.nodeType !== Node.TEXT_NODE || !target.contains(text) || !text.length) return false;
    const offset = caret?.offset ?? fallback.startOffset;
    range.setStart(text, Math.max(0, offset - 1));
    range.setEnd(text, Math.min(text.length, offset + 1));
    return [...range.getClientRects()].some((box) =>
      x >= box.left - 2 && x <= box.right + 2 && y >= box.top && y <= box.bottom
    );
  }

  function stateFor(target) {
    if (target.closest(":disabled,[aria-disabled='true']")) return "disabled";
    if (target.closest("[aria-busy='true']")) return "wait";
    const manual = target.closest("[data-cursor]")?.dataset.cursor;
    if (manual && Object.hasOwn(hotspot, manual)) return manual === "grab" && pressed ? "grabbing" : manual;
    if (target.closest("a[href],area[href],[role='link']")) return "link";
    if (target.closest(textInput)) return "text";
    if (target.closest(interactive)) return "hover";
    if (target.closest("[draggable='true']")) return pressed ? "grabbing" : "grab";
    return isOnText(target) ? "text" : "arrow";
  }

  function resize() {
    if (!context || !active) return;
    width = innerWidth;
    height = innerHeight;
    const density = Math.min(devicePixelRatio || 1, 1.5, Math.sqrt(2_000_000 / (width * height)));
    canvas.width = Math.round(width * density);
    canvas.height = Math.round(height * density);
    context.setTransform(density, 0, 0, density, 0, 0);
  }

  function renderMarker(state) {
    if (kind !== state) {
      kind = state;
      const [hotX, hotY] = hotspot[kind];
      marker.dataset.kind = kind;
      marker.style.setProperty("--hot-x", hotX + "px");
      marker.style.setProperty("--hot-y", hotY + "px");
      shape.setAttribute("href", "#pointer-" + (kind === "hover" ? "arrow" : kind));
    }
    const [hotX, hotY] = hotspot[kind];
    marker.style.transform = `translate3d(${x - hotX}px,${y - hotY}px,0)`;
    marker.style.setProperty("--tilt-x", tiltX + "deg");
    marker.style.setProperty("--tilt-y", tiltY + "deg");
    marker.toggleAttribute("data-pressed", pressed && kind !== "disabled" && !paused);
  }

  function paintEffects(now) {
    context.clearRect(0, 0, width, height);
    points = points.filter((point) => now - point.time < 190);
    particles = particles.filter((particle) => now - particle.time < 360);
    waves = waves.filter((wave) => now - wave.time < 320);

    // Taper the same motion path into a broad halo and a finer copper filament.
    context.lineCap = "round";
    for (let i = 1; i < points.length; i++) {
      const previous = points[i - 1];
      const point = points[i];
      if (point.time - previous.time > 90) continue;
      const fade = (1 - (now - previous.time) / 190) ** 2;
      if (fade <= 0) continue;
      const dx = point.x - previous.x;
      const dy = point.y - previous.y;
      const length = Math.hypot(dx, dy) || 1;
      const bend = Math.sin(i * 1.15 - now / 54) * Math.min(7, length * .35) * (1 - fade);
      context.beginPath();
      context.moveTo(previous.x, previous.y);
      context.quadraticCurveTo(
        (previous.x + point.x) / 2 - dy / length * bend,
        (previous.y + point.y) / 2 + dx / length * bend,
        point.x, point.y
      );
      context.lineWidth = 2 + 5 * fade;
      context.strokeStyle = `rgb(247 112 57 / ${fade * .13})`;
      context.stroke();
      context.lineWidth = .65 + 1.2 * fade;
      context.strokeStyle = `rgb(255 167 105 / ${fade * .45})`;
      context.stroke();
    }

    for (const particle of particles) {
      const progress = (now - particle.time) / 360;
      context.fillStyle = `rgb(255 180 119 / ${(1 - progress) ** 2 * .64})`;
      context.beginPath();
      context.arc(particle.x + particle.dx * progress, particle.y + particle.dy * progress, 1.43 - progress, 0, Math.PI * 2);
      context.fill();
    }

    for (const wave of waves) {
      const progress = (now - wave.time) / 320;
      for (let ring = 0; ring < 2; ring++) {
        const radius = 4 + progress * (31 - ring * 9);
        context.beginPath();
        context.arc(wave.x, wave.y, radius, 0, Math.PI * 2);
        context.lineWidth = ring ? .8 : 1.25;
        context.strokeStyle = `rgb(255 161 104 / ${(1 - progress) ** 2 * (ring ? .28 : .70)})`;
        context.stroke();
      }
    }
  }

  function queue() {
    if (!frame) frame = requestAnimationFrame(paint);
  }

  function paint(now) {
    frame = 0;
    if (!active) return;
    if (dirty || ((tiltX || tiltY) && now - moveTime > 70)) {
      if (now - moveTime > 70) tiltX = tiltY = 0;
      if (dirty) {
        const target = pointerTarget?.isConnected ? pointerTarget : document.elementFromPoint(x, y);
        if (!target) {
          hide();
          return;
        }
        renderMarker(stateFor(target));
        dirty = false;
      } else {
        renderMarker(kind);
      }
    }
    if (context && !paused && (points.length || particles.length || waves.length)) {
      paintEffects(now);
      if (points.length || particles.length || waves.length) queue();
    }
  }

  function refresh() {
    if (!active) return;
    pointerTarget = null;
    dirty = true;
    queue();
  }

  function clearEffects() {
    points = [];
    particles = [];
    waves = [];
    tiltX = tiltY = 0;
    context?.clearRect(0, 0, width, height);
  }

  function hide() {
    if (!active) return;
    active = false;
    pressed = false;
    root.classList.remove("cursor-3d-active");
    cancelAnimationFrame(frame);
    frame = 0;
    clearEffects();
    pointerTarget = null;
    dirty = false;
  }

  function updatePosition(event) {
    x = event.clientX;
    y = event.clientY;
    pointerTarget = event.target instanceof Element ? event.target : null;
    dirty = true;
  }

  window.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse" || !fine.matches || forcedColors.matches || root.classList.contains("setup-pending")) return;
    const beforeX = x;
    const beforeY = y;
    updatePosition(event);
    if (!active) {
      prepare();
      active = true;
      if (context) resize();
      else prepareEffects();
      renderMarker(stateFor(pointerTarget || document.documentElement));
      root.classList.add("cursor-3d-active");
    }
    moveTime = performance.now();
    const deltaX = x - beforeX;
    const deltaY = y - beforeY;
    if (!paused && context) {
      const point = points.at(-1);
      const distance = point ? Math.hypot(x - point.x, y - point.y) : 0;
      if (!point || distance >= 5) {
        points.push({ x, y, time: moveTime });
        if (points.length > 27) points.shift();
      }
      if (distance > 16 && particles.length < 24) {
        const side = Math.random() - .5;
        particles.push({ x, y, dx: -deltaX * .27 + side * 16, dy: -deltaY * .25 - side * 12, time: moveTime });
      }
      tiltX = Math.max(-13, Math.min(13, -deltaY * .48));
      tiltY = Math.max(-17, Math.min(17, deltaX * .44));
    }
    queue();
  }, { passive: true });

  window.addEventListener("pointerdown", (event) => {
    if (event.pointerType !== "mouse") {
      hide();
      return;
    }
    if (!active || event.button !== 0) return;
    updatePosition(event);
    pressed = true;
    const state = stateFor(pointerTarget || document.documentElement);
    if (!paused && context && state !== "disabled") {
      waves.push({ x, y, time: performance.now() });
      if (waves.length > 4) waves.shift();
    }
    queue();
  }, { passive: true });

  window.addEventListener("pointerup", (event) => {
    if (!active || event.pointerType !== "mouse") return;
    pressed = false;
    updatePosition(event);
    queue();
  }, { passive: true });
  window.addEventListener("pointerout", (event) => {
    if (event.pointerType === "mouse" && event.relatedTarget === null) hide();
  });
  window.addEventListener("pointercancel", hide);
  window.addEventListener("contextmenu", hide);
  window.addEventListener("blur", hide);
  window.addEventListener("resize", () => { resize(); refresh(); });
  window.addEventListener("scroll", refresh, { capture: true, passive: true });
  document.addEventListener("visibilitychange", () => { if (document.hidden) hide(); });
  fine.addEventListener("change", hide);
  forcedColors.addEventListener("change", hide);

  return {
    refresh,
    setPaused(value) {
      paused = value;
      clearEffects();
      if (!active) return;
      prepareEffects();
      refresh();
    }
  };
}
