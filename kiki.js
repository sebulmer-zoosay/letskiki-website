// Brings Kiki to life on the website. Same drawing and moves as the app (LiveKiki.kt).
// Each <div class="kiki" data-hello="…"> holds an ordinary <img>, which stays if this script doesn't run.
// Swipe or drag sideways to turn Kiki all the way round. It is still a flat drawing: each part has a place on a
// round body, and turning works out where it goes, how narrow it looks and whether it is hidden. No 3D library.
// Nothing moves by itself for people who ask their device for less motion, unless they press "Let Kiki move".
(() => {
  const boxes = [...document.querySelectorAll('.kiki')];
  if (!boxes.length) return;

  const LINES = [
    'No tests here. Promise.',
    'Take your time, I’m not going anywhere.',
    '¡Hola! That’s hello in Spanish.',
    'Say it your way.',
    'Your accent is gorgeous.',
    'Where shall we fly next?',
    'Go at your own pace.',
  ];
  const RAINBOW = ['#E40303', '#FF8C00', '#FFED00', '#008026', '#24408E', '#732982'];
  const LONG = [58, 62, 66, 66, 62, 58];
  const HIGH = [-52, -58, -62, -62, -58, -52];
  // How far each crest feather leans forward (+) or back (-), so the crest still has shape from the side.
  const LEAN = [-.75, -.15, .4, .1, -.4, -.95];
  const TAIL = [-30, -18, -6, 6, 18, 30];
  const { sin, cos, abs, PI, min, max, hypot, atan2, sqrt } = Math;
  const RAD = PI / 180;
  const round = v => Math.round(v * 100) / 100;
  const bodyWidth = y => 124 * sqrt(1 - ((y - 310) / 134) ** 2);
  const inPlace = (x, body) => `<g data-p="face" data-x="${x[0]}" data-y="${x[1]}">${body}</g>`;

  // Each wing is drawn twice: behind the body, and in front of it for the wing nearest you.
  const wings = (n, where) => [0, 1].map(i => `<g${where === 'front' ? ` clip-path="url(#kc${n}${i})"` : ''}><ellipse data-p="${where}Wing" fill="url(#kw${n})"/></g>`).join('');

  const drawing = n => `<svg viewBox="0 0 512 512" aria-hidden="true" focusable="false">
<defs><linearGradient id="kt${n}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#FF8AC4"/><stop offset="1" stop-color="#E0217A"/></linearGradient>
<linearGradient id="kw${n}" x1="0" y1="0" x2="0" y2="1">${RAINBOW.map((c, i) => `<stop offset="${i / 5}" stop-color="${c}"/>`).join('')}</linearGradient>
<radialGradient id="kb${n}" cx=".5" cy=".35" r=".7"><stop stop-color="#fff"/><stop offset="1" stop-color="#FFE6F2"/></radialGradient></defs>
<rect width="512" height="512" rx="116" fill="url(#kt${n})"/>
<ellipse data-p="shadow" cx="256" cy="452" rx="110" ry="16" fill="#7A0A3E" opacity=".25"/>
<g data-p="bird">
<g data-p="behind"></g>
<g data-p="crest" stroke="#fff" stroke-width="5">${RAINBOW.map((c, i) => `<ellipse data-p="feather" rx="20" ry="${LONG[i]}" fill="${c}"/>`).join('')}</g>
${wings(n, 'back')}
<ellipse cx="256" cy="310" rx="124" ry="134" fill="url(#kb${n})"/>
<ellipse data-p="foot" cy="442" rx="20" ry="10" fill="#FFB000"/><ellipse data-p="foot" cy="442" rx="20" ry="10" fill="#FFB000"/>
${[184, 328].map(x => inPlace([x, 318], `<ellipse cx="${x}" cy="318" rx="24" ry="15" fill="#FF8FC4"/>`)).join('')}
${[208, 304].map(x => inPlace([x, 276], `<g data-p="eye"><circle cx="${x}" cy="276" r="24" fill="#2A0A24"/><circle cx="${x - 8}" cy="267" r="8" fill="#fff"/><circle cx="${x + 6}" cy="284" r="3.5" fill="#fff"/></g><path data-p="shut" d="M${x - 21} 281q21-24 42 0" fill="none" stroke="#2A0A24" stroke-width="8" stroke-linecap="round"/>`)).join('')}
${[0, 1].map(i => `<clipPath id="kc${n}${i}"><path data-p="clip" clip-rule="evenodd"/></clipPath>`).join('')}
${wings(n, 'front')}
<g data-p="infront">
<g data-p="tail" stroke="#fff" stroke-width="4">${RAINBOW.map(c => `<ellipse data-p="plume" rx="15" fill="${c}"/>`).join('')}</g>
<g data-p="side"><path data-p="sideLower" d="M-16 12c16 2 30 4 38 12c-6 12-26 12-38 4z" fill="#E07B00"/><path data-p="sideUpper" d="M-16-24C8-32 42-22 46 6c2 18-4 30-12 38c0-14-8-22-20-22C2 22-8 20-16 14z" fill="#FFB000"/></g>
</g>
<g data-p="beak"><ellipse data-p="mouth" cx="257" fill="#7A0A3E"/><ellipse data-p="tongue" cx="258" fill="#FF6B9A"/>
<path data-p="lower" d="M236 314c4 10 14 20 26 22c10-2 16-8 18-14c-14 6-30 4-44-8z" fill="#E07B00"/>
<g data-p="upper"><path d="M226 300c6-18 54-22 64-2c8 16-2 40-20 50c4-10 2-20-6-26c-10-6-28-6-38-22z" fill="#FFB000"/><path d="M240 290c10-6 28-6 36 0" stroke="#FFD66B" stroke-width="5" fill="none" stroke-linecap="round"/></g></g>
</g>
<g transform="translate(372 96)"><path d="M0 0h86a20 20 0 0 1 20 20v34a20 20 0 0 1-20 20H40l-26 22 4-22H0a20 20 0 0 1-20-20V20A20 20 0 0 1 0 0z" fill="#fff"/>
<circle data-p="dot" cx="16" r="8" fill="#D4146E"/><circle data-p="dot" cx="43" r="8" fill="#FF8AC4"/><circle data-p="dot" cx="70" r="8" fill="#FFB000"/></g></svg>`;

  // A pose lists what has moved; anything left out is still.
  const pose = p => ({ beak: 0, blink: 0, wink: 0, wings: 0, wave: 0, crest: 0, tilt: 0, lift: 0, ...p });
  const up = t => sin(t * PI);
  const beat = t => abs(sin(t * 5 * PI)) * up(t);
  const fade = t => min(1, t * 8, (1 - t) * 8); // eases longer moves in and out
  // Each move: how long it takes in ms, and the pose at t (0 to 1).
  const MOVES = {
    flap: [1000, t => ({ wings: 100 * beat(t), lift: 26 * up(t), crest: 6 * up(t), beak: .4 * up(t) })],
    hop: [1000, t => ({ lift: 44 * abs(sin(t * 2 * PI)), wings: 55 * up(t), crest: 8 * beat(t) })],
    wink: [1000, t => ({ wink: min(1, up(t) * 1.6), tilt: 10 * up(t), beak: .35 * up(t) })],
    wiggle: [1000, t => ({ tilt: 13 * sin(t * 6 * PI) * up(t), wings: 24 * beat(t), crest: 9 * beat(t) })],
    dance: [2600, t => { const s = t * 2.6, f = fade(t); return { beak: f * (.35 + .35 * abs(sin(s * 6))), wings: f * (65 + 55 * sin(s * 12)), tilt: f * 9 * sin(s * 6), lift: f * 26 * abs(sin(s * 6)), crest: f * 9 * sin(s * 12) }; }],
    talk: [1500, t => { const s = t * 1.5, f = fade(t); return { beak: f * max(0, min(1, .5 + .32 * sin(s * 19) + .28 * sin(s * 31 + 1))), tilt: f * 4 * sin(s * 5), lift: f * 5 * abs(sin(s * 9.5)), wings: f * 12 * abs(sin(s * 3.2)), crest: f * 4 * sin(s * 7) }; }],
    hello: [2200, t => { const s = t * 2.2, f = fade(t); return { wave: f * (105 + 22 * sin(s * 11)), tilt: 5 * f, beak: f * max(0, .4 + .4 * sin(s * 17)), crest: 6 * f }; }],
    look: [1800, t => ({ tilt: 7 * up(t), crest: 5 * up(t) })],
    blink: [190, t => ({ blink: up(t) })],
  };
  const TRICKS = ['flap', 'wink', 'dance', 'hop', 'wiggle'];

  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let moving = !calm.matches;
  const birds = [];
  const buttons = [];

  function makeBird(box, n) {
    const img = box.querySelector('img');
    const tap = document.createElement('button');
    tap.type = 'button';
    tap.className = 'kiki-tap';
    tap.setAttribute('aria-label', `${img.alt}. Press to hear from Kiki, or use the left and right arrow keys to turn Kiki round`);
    tap.innerHTML = drawing(n);
    img.replaceWith(tap);
    const says = document.createElement('p');
    says.className = 'kiki-says';
    says.setAttribute('aria-live', 'polite');
    says.textContent = box.dataset.hello;
    const pause = document.createElement('button');
    pause.type = 'button';
    pause.className = 'kiki-pause';
    const spin = document.createElement('button');
    spin.type = 'button';
    spin.className = 'kiki-pause';
    spin.textContent = 'Turn Kiki';
    pause.onclick = () => { moving = !moving; refresh(); };
    const row = document.createElement('div');
    row.className = 'kiki-buttons';
    row.append(spin, pause);
    box.append(says, row);
    buttons.push(pause);

    const part = name => [...tap.querySelectorAll(`[data-p="${name}"]`)];
    const one = name => part(name)[0];
    const [shadow, bird, crest, behind, infront, tail, side, sideLower, sideUpper, beak, mouth, tongue, lower, upper] =
      ['shadow', 'bird', 'crest', 'behind', 'infront', 'tail', 'side', 'sideLower', 'sideUpper', 'beak', 'mouth', 'tongue', 'lower', 'upper'].map(one);
    const [feathers, eyes, shuts, dots, faces, feet, plumes, clips, backWings, frontWings] =
      ['feather', 'eye', 'shut', 'dot', 'face', 'foot', 'plume', 'clip', 'backWing', 'frontWing'].map(part);
    const set = (el, attrs) => { for (const k in attrs) el.setAttribute(k, attrs[k]); };
    const show = (el, on) => set(el, { visibility: on ? 'visible' : 'hidden' });

    let now = pose(), yaw = 0; // yaw: how far Kiki is turned, in degrees. 0 faces you.

    // A feather fixed at (x, y), pointing sideways, up and towards you, seen from the current angle.
    function feather(el, x, y, [sx, sy, sz], ry, reach) {
      const s = sin(yaw * RAD), c = cos(yaw * RAD);
      const across = sx * c + sz * s, size = max(.3, hypot(across, sy)), turn = atan2(across, sy) / RAD;
      set(el, { ry: round(ry * size), transform: `translate(${round(x)} ${y}) rotate(${round(turn)}) translate(0 ${round(-reach * size)})` });
    }

    function draw(p) {
      now = p;
      const s = sin(yaw * RAD), c = cos(yaw * RAD);
      const near = 1 - min(.5, p.lift / 160);
      set(shadow, { rx: 110 * near, ry: 16 * near });
      set(bird, { transform: `translate(0 ${-p.lift}) rotate(${p.tilt} 256 440)` });

      const fan = feathers.map((f, i) => {
        const a = (-50 + 20 * i + p.crest * (i - 2.5) / 2.5) * RAD;
        feather(f, 256, 190, [sin(a), cos(a), LEAN[i]], LONG[i], -HIGH[i]);
        return [i * .05 * c - sin(a) * s, f]; // nearest last
      }).sort((a, b) => a[0] - b[0]);
      if (fan.some(([, f], i) => crest.children[i] !== f)) crest.append(...fan.map(([, f]) => f));

      // Wings hang from the shoulders and lift outwards.
      [-1, 1].forEach((sd, i) => {
        const a = (18 + p.wings + (sd < 0 ? p.wave : 0)) * RAD;
        const out = sin(a) * sd * c, size = max(.45, hypot(out, cos(a)));
        const turn = atan2(-out, cos(a)) / RAD;
        const shape = {
          rx: round(44 + 12 * abs(s)), ry: round(78 * size),
          transform: `translate(${round(256 + 90 * sd * c)} 268) rotate(${round(turn)}) translate(0 ${round(65 * size)})`,
        };
        set(backWings[i], shape); set(frontWings[i], shape);
        // The near wing slides out from behind the body's edge as Kiki turns.
        const depth = -sd * s;
        show(frontWings[i], depth > .001);
        const cx = 256 - Math.sign(sd * c || 1) * 200 * max(0, depth);
        set(clips[i], { d: `M-200-200H712V712H-200zM${round(cx - 124)} 310a124 134 0 1 0 248 0a124 134 0 1 0-248 0z` });
      });

      // Eyes and cheeks slide round the body and disappear at the edge.
      faces.forEach(f => {
        const wide = bodyWidth(+f.dataset.y), at = Math.asin((f.dataset.x - 256) / wide);
        const facing = cos(at + yaw * RAD);
        show(f, facing > .04);
        set(f, { transform: `translate(${round(256 + wide * sin(at + yaw * RAD))} 0) scale(${round(max(.04, facing) / cos(at))} 1) translate(${-f.dataset.x} 0)` });
      });
      feet.forEach((f, i) => set(f, { cx: round(256 + (i ? 36 : -36) * c + 14 * s) }));

      TAIL.forEach((deg, i) => feather(plumes[i], 256 - 112 * s, 345, [sin(deg * RAD), -.62, -1.1 + .15 * i], 62, 52));
      (c < 0 ? infront : behind).append(tail);
      (c < 0 ? behind : infront).append(side);

      [p.blink, max(p.blink, p.wink)].forEach((shut, i) => {
        const closed = shut > .8;
        set(eyes[i], { transform: `translate(0 ${280 * shut}) scale(1 ${1 - shut})`, display: closed ? 'none' : 'inline' });
        set(shuts[i], { display: closed ? 'inline' : 'none' });
      });

      const open = p.beak > .04 ? p.beak : 0;
      show(beak, c > .02);
      set(beak, { transform: `translate(${round(256 + 128 * s)} 0) scale(${round(max(.02, c))} 1) translate(-256 0)` });
      show(side, abs(s) > .02);
      set(side, { transform: `translate(${round(256 + 120 * s)} 304) scale(${round(s || .001)} 1)` });
      set(sideLower, { transform: `rotate(${22 * open} -16 14)` });
      set(sideUpper, { transform: `rotate(${-8 * open} -16 0)` });
      set(mouth, { cy: 318 + 12 * open, rx: open && 22, ry: open && 12 + 14 * open });
      set(tongue, { cy: 326 + 18 * open, rx: open && 11, ry: open && 5 + 5 * open });
      set(lower, { transform: `translate(0 ${24 * open})` });
      set(upper, { transform: `rotate(${-7 * open} 256 292)` });
      dots.forEach((d, i) => set(d, { cy: 37 - 9 * open * (i === 1 ? 1 : .4) }));
    }

    // Turning. It runs beside the moves above, so Kiki can flap and turn at once.
    let turnFrame = 0, homeTimer = 0;
    function holdTurn() { cancelAnimationFrame(turnFrame); clearTimeout(homeTimer); turnFrame = 0; }
    function face(to) { holdTurn(); yaw = ((to % 360) + 540) % 360 - 180; draw(now); }
    function glide(by, ms, then) {
      holdTurn();
      const from = yaw;
      let began = 0;
      const step = time => {
        began ||= time;
        const t = min(1, (time - began) / ms);
        yaw = from + by * (1 - (1 - t) ** 3);
        draw(now);
        if (t < 1) turnFrame = requestAnimationFrame(step);
        else { face(yaw); then?.(); }
      };
      turnFrame = requestAnimationFrame(step);
    }
    // After a while Kiki turns back to you, the short way.
    function headHome(wait) {
      clearTimeout(homeTimer);
      if (moving && abs(yaw) > 1) homeTimer = setTimeout(() => glide(-yaw, 900), wait);
    }

    let grab = null, turned = false;
    tap.onpointerdown = e => {
      if (!e.isPrimary || e.button) return;
      holdTurn();
      turned = false;
      grab = { x: e.clientX, y: e.clientY, yaw, last: e.clientX, time: e.timeStamp, speed: 0 };
    };
    tap.onpointermove = e => {
      if (!grab || !e.isPrimary) return;
      const dx = e.clientX - grab.x;
      if (!turned) {
        if (abs(dx) < 7 || abs(dx) < abs(e.clientY - grab.y)) return;
        turned = true;
        tap.setPointerCapture(e.pointerId);
      }
      const gap = max(1, e.timeStamp - grab.time);
      grab.speed = .6 * grab.speed + .4 * (e.clientX - grab.last) / gap;
      grab.last = e.clientX; grab.time = e.timeStamp;
      face(grab.yaw + dx * 220 / tap.clientWidth); // most of the way across is about half a turn
    };
    const letGo = e => {
      if (!grab || !e.isPrimary) return;
      const flick = e.timeStamp - grab.time < 80 ? grab.speed : 0;
      grab = null;
      if (moving && turned && abs(flick) > .15) glide(max(-400, min(400, flick * 260)), 900, () => headHome(3500));
      else headHome(3500);
      setTimeout(() => { turned = false; });
    };
    tap.onpointerup = tap.onpointercancel = letGo;
    tap.ondragstart = () => false;
    tap.onkeydown = e => {
      const way = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (!way) return;
      e.preventDefault();
      face(yaw + 20 * way);
      headHome(3500);
    };
    spin.onclick = () => {
      if (moving) glide(360 - yaw, 2200);
      else face(yaw + 45);
    };

    let frame = 0, idle = 0, queue = [], seen = false, greeted = false, line = n * 3, trick = n * 2;

    function stop() {
      cancelAnimationFrame(frame); clearTimeout(idle);
      frame = 0; queue = [];
      draw(pose());
    }
    function play(...names) {
      stop();
      if (!moving || !seen) return;
      queue = names;
      next();
    }
    function next() {
      const name = queue.shift();
      if (!name) { frame = 0; draw(pose()); return rest(); }
      const [ms, at] = MOVES[name];
      let from = 0;
      const step = now => {
        from ||= now;
        const t = (now - from) / ms;
        if (t >= 1) return next();
        draw(pose(at(t)));
        frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    }
    // Between moves Kiki only blinks, with a small look around now and then.
    function rest() {
      idle = setTimeout(() => play(Math.random() < .25 ? 'look' : 'blink'), 2400 + Math.random() * 3000);
    }

    tap.onclick = () => {
      if (turned) return; // that was a turn, not a tap
      if (moving) headHome(300); else face(0);
      says.textContent = LINES[line++ % LINES.length];
      play(TRICKS[trick++ % TRICKS.length], 'talk');
    };
    draw(pose());
    // Says hello on first coming into view, and rests while off screen.
    new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (!seen) { stop(); return face(0); }
      wake();
    }, { threshold: .4 }).observe(tap);

    function wake() {
      if (!moving) { holdTurn(); return stop(); }
      if (!seen) return;
      if (greeted) return play('blink');
      greeted = true;
      play('hello');
    }
    return wake;
  }

  function refresh() {
    buttons.forEach(b => { b.textContent = moving ? 'Pause Kiki' : 'Let Kiki move'; });
    birds.forEach(wake => wake());
  }

  boxes.forEach((box, n) => birds.push(makeBird(box, n)));
  calm.addEventListener('change', () => { moving = !calm.matches; refresh(); });
  refresh();
})();
