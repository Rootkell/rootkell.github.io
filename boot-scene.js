import { prepareAssembly } from "./boot-assembly.js";

const amber = "#ffa56f";
const ivory = "#ffe5cf";
const green = "#a5e5bb";
const blue = "#89aeb4";
const dark = "#0c090c";
const limit = (value) => Math.min(1, Math.max(0, value));
const tween = (time, start, end) => limit((time - start) / (end - start));
const smooth = (value) => value * value * (3 - 2 * value);
const ease = (time, start, end) => smooth(tween(time, start, end));
const mix = (start, end, amount) => start + (end - start) * amount;
const rect = (x, y, w, h, z) => [[x,y,z], [x+w,y,z], [x+w,y+h,z], [x,y+h,z]];

// The portfolio is static. These planes represent its routes, data and UI in physical space.
export function renderBackbone(canvas, setup, screen, finish) {
  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) {
    finish();
    return () => {};
  }
  const telemetry = setup.querySelector(".setup-telemetry");
  const label = telemetry.querySelector("strong");
  const number = telemetry.querySelector("span");
  const stages = ["Ossature", "Routes et données", "Montage des modules", "Interface"];
  const assembly = prepareAssembly(canvas.parentElement, screen, setup);
  const started = performance.now();
  const interfaceStart = 2.93;
  let frame;
  let width, height, size, boardWidth, boardDepth, sockets;
  let glow;
  let previous = -1;
  let project;

  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const density = Math.min(window.devicePixelRatio || 1, 1.65, Math.sqrt(2_600_000 / (width * height)));
    canvas.width = Math.round(width * density);
    canvas.height = Math.round(height * density);
    ctx.setTransform(density, 0, 0, density, 0, 0);
    size = Math.min(width, height);
    boardWidth = Math.min(width * .86, 1050);
    boardDepth = Math.min(height * .53, 535);
    glow = ctx.createRadialGradient(width*.5,height*.49,0,width*.5,height*.49,size*.62);
    glow.addColorStop(0,"#47261e");
    glow.addColorStop(1,dark);
    if (previous < 3) sockets = assembly.sockets(width, height, boardWidth, boardDepth);
  }

  function camera(time) {
    const settle = ease(time, 3.2, 4.12);
    const swing = ease(time, .2, 3.05);
    const tilt = mix(1.05, .72, swing) * (1 - settle);
    const angle = mix(-.48, .3, swing) * (1 - settle);
    const lens = Math.max(size * 1.4, 670);
    const zoom = mix(.84 + swing * .11, 1, settle);
    const sinX = Math.sin(tilt), cosX = Math.cos(tilt);
    const sinZ = Math.sin(angle), cosZ = Math.cos(angle);
    const centerY = height * (.5 - .08 * (1 - settle));
    project = ([x, y, z]) => {
      const a = x * cosZ - y * sinZ;
      const b = x * sinZ + y * cosZ;
      const factor = zoom * lens / (lens - (b * sinX + z * cosX));
      return [width / 2 + a * factor, centerY + (b * cosX - z * sinX) * factor];
    };
  }

  function face(points, fill, stroke, opacity = 1) {
    const [start, ...rest] = points.map(project);
    ctx.strokeStyle = stroke || fill;
    ctx.fillStyle = fill || stroke;
    ctx.globalAlpha = opacity;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(...start);
    for (const point of rest) ctx.lineTo(...point);
    ctx.closePath();
    if (fill) ctx.fill();
    if (stroke) ctx.stroke();
  }

  function wire(points, color, progress = 1, opacity = 1, weight = 1) {
    if (progress <= 0 || opacity <= 0) return;
    const path = points.map(project);
    if (progress < 1) {
      const lengths = path.slice(1).map(([x, y], i) => Math.hypot(x - path[i][0], y - path[i][1]));
      let left = lengths.reduce((sum, length) => sum + length, 0) * progress;
      for (let i = 0; i < lengths.length; i++) {
        if (left < lengths[i]) {
          const fraction = left / lengths[i];
          path[i+1] = [mix(path[i][0], path[i+1][0], fraction), mix(path[i][1], path[i+1][1], fraction)];
          path.length = i + 2;
          break;
        }
        left -= lengths[i];
      }
    }
    ctx.globalAlpha = opacity;
    ctx.strokeStyle = color;
    ctx.lineWidth = weight;
    ctx.beginPath();
    ctx.moveTo(...path[0]);
    for (const point of path.slice(1)) ctx.lineTo(...point);
    ctx.stroke();
  }

  function signal(points, time, offset, color, opacity) {
    const path = points.map(project);
    const total = path.length - 1;
    const phase = ((time * .72 + offset) % 1) * total;
    const index = Math.floor(phase);
    const [x, y] = path[index];
    const [nextX, nextY] = path[index+1];
    const sx = mix(x, nextX, phase - index), sy = mix(y, nextY, phase - index);
    ctx.fillStyle = color;
    ctx.globalAlpha = opacity * .24;
    ctx.fillRect(sx - 5, sy - 5, 10, 10);
    ctx.globalAlpha = opacity;
    ctx.fillRect(sx - 2, sy - 2, 4, 4);
  }

  function title(text, x, y, z, color, opacity) {
    const [sx, sy] = project([x,y,z]);
    ctx.globalAlpha = opacity;
    ctx.fillStyle = color;
    ctx.font = `${width < 560 ? 9 : 12}px DM Mono, monospace`;
    ctx.textAlign = "center";
    ctx.fillText(text, sx, sy);
  }

  function plate(x, y, w, h, z, thickness, color, opacity) {
    const top = rect(x,y,w,h,z);
    const bottom = rect(x,y,w,h,z-thickness);
    face([top[0],top[3],bottom[3],bottom[0]], "#1c1318", color, opacity * .7);
    face([top[1],top[2],bottom[2],bottom[1]], "#23171b", color, opacity * .66);
    face([top[3],top[2],bottom[2],bottom[3]], "#130d13", color, opacity * .86);
    face(top, "#171016", color, opacity);
  }

  function drawChassis(time, opacity) {
    const w = boardWidth, h = boardDepth, z = -size * .215;
    const build = ease(time, .02, .87);
    if (!build || !opacity) return;
    for (let i = 0; i <= 16; i++) {
      const hx = w * (i / 16 - .5), hy = h * (i / 16 - .5);
      wire([[hx,-h/2,z],[hx,h/2,z]], blue, build, opacity * (i % 4 === 0 ? .27 : .11));
      wire([[-w/2,hy,z],[w/2,hy,z]], blue, build, opacity * (i % 4 === 0 ? .27 : .11));
    }
    const corners = rect(-w/2, -h/2, w, h, z);
    wire([...corners, corners[0]], ivory, build, opacity * .72);
    const rise = ease(time, .31, 1.04);
    const upper = rect(-w/2, -h/2, w, h, 0);
    wire([...upper, upper[0]], amber, ease(time, .5, 1.46), opacity * .64);
    corners.forEach(([x, y]) => {
      wire([[x,y,z],[x,y,0]], amber, rise, opacity * .75);
      if (rise > .9) face(rect(x-3,y-3,6,6,0), ivory, null, opacity);
    });
    const rear = z + 4;
    for (const side of [-1, 1]) {
      wire([[-w/2,side*h*.36,rear],[w/2,side*h*.36,rear]], amber, build, opacity * .32);
      wire([[side*w*.43,-h/2,rear],[side*w*.43,h/2,rear]], amber, build, opacity * .32);
    }
  }

  function drawCore(time, opacity) {
    const w = boardWidth, h = boardDepth;
    const z = -size * .135, depth = -size * .214;
    const nodes = [
      { x: -.31, y: .16, name: "DONNÉES", color: blue },
      { x: .30, y: .16, name: "TOPOLOGIES", color: green },
      { x: 0, y: -.22, name: "ROUTES", color: amber }
    ];
    nodes.forEach(({x, y, name, color}, i) => {
      const begin = .58 + i * .2;
      const build = ease(time, begin, begin + .56);
      if (!build) return;
      const x0 = x * w, y0 = y * h;
      const lid = z + (1 - build) * size * .2;
      const wide = w * (i === 2 ? .235 : .18), tall = h * .15;
      wire([[x0,y0,depth],[x0,y0,lid]], color, build, opacity * .65);
      plate(x0-wide/2, y0-tall/2, wide,tall,lid,size*.02,color,opacity * build);
      for (let n = 1; n <= 6; n++) {
        const pin = x0 + wide * (n / 7 - .5);
        wire([[pin,y0+tall*.24,lid],[pin,y0+tall*.39,lid]], color, 1, opacity * build * .7);
      }
      title(name, x0, y0, lid + 2, ivory, build * opacity);
      const trace = [[x0,y0,lid-1],[x0,0,z],[x0*.48,0,z],[0,0,z]];
      const power = ease(time, begin+.43, begin+.96);
      wire(trace,color,power,opacity*.74,1.35);
      if (power === 1) signal(trace,time,i*.23,color,opacity);
    });
    const core = ease(time, .68, 1.36);
    if (core) {
      const chip = [[0,-h*.075,z], [w*.055,0,z], [0,h*.075,z], [-w*.055,0,z]];
      face(chip, "#40271f", amber, opacity * core);
      face(chip.map(([x,y,d]) => [x*.48,y*.48,d+2]), ivory, amber, opacity * core);
      wire([[0,0,z],[0,0,0]], amber, ease(time, 1.52, 2.15), opacity * .86, 1.4);
    }
  }

  function drawSockets(time, opacity) {
    if (!opacity) return;
    for (const [index, [x, y, z]] of sockets.entries()) {
      const start = 1.65 + index * .078;
      const progress = ease(time, start, start + .4);
      if (!progress) continue;
      const trace = [[0,0,0], [x,0,0], [x,y,z]];
      wire(trace, amber, progress, opacity * .58);
      if (progress === 1) {
        face(rect(x-3,y-3,6,6,z), ivory, amber, opacity * .85);
        signal(trace, time, index * .12, amber, opacity * .73);
      }
    }
  }

  function tick(now) {
    const time = (now - started) / 1000;
    const index = time < .53 ? 0 : time < 1.65 ? 1 : time < interfaceStart ? 2 : 3;
    camera(time);
    if (index !== previous) {
      number.textContent = `0${index+1} / 04`;
      label.textContent = stages[index];
      if (index === 3) {
        assembly.play(project, width, height, boardWidth, boardDepth, canvas)
          .then(() => { frame = requestAnimationFrame(finish); }, () => {});
      }
      previous = index;
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = dark;
    ctx.fillRect(0,0,width,height);
    const fade = 1 - ease(time, 3.40, 4.35);
    ctx.globalAlpha = .68 * fade;
    ctx.fillStyle = glow;
    ctx.fillRect(0,0,width,height);
    drawChassis(time, fade);
    drawCore(time, fade);
    drawSockets(time, fade);
    if (time < 4.42) frame = requestAnimationFrame(tick);
  }

  resize();
  window.addEventListener("resize", resize);
  tick(started);
  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener("resize", resize);
    assembly.stop();
    canvas.width = canvas.height = 0;
  };
}
