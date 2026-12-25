// Brings Kiki to life on the website. Same drawing and moves as the app (LiveKiki.kt).
// Each <div class="kiki" data-hello="…"> holds an ordinary <img>, which stays if this script doesn't run.
// Kiki can be spun in every direction. The picture is still SVG: each part has a place on (or sticking out of) a
// round body in 3D, and turning works out where it lands on the page, its outline and what covers what. No 3D library.
// Nothing moves by itself for people who ask their device for less motion, unless they press "Let Kiki move".
(() => {
  const boxes = [...document.querySelectorAll('.kiki')];
  if (!boxes.length) return;

  // What Kiki says on a tap. The speech bubble says the words on screen out loud, from kiki-voice/<file>.mp3.
  // Each entry is: the file, then how open the beak is (0 to 9), 20 times a second. A line without an entry stays silent.
  const VOICE = {
    'Hiya, I’m Kiki! Tap my bubble, or hold me and spin me.': ['hello', '009998646543028500332100000001161562099405321000000265321004985113664245212210999766543000'],
    'Tap me for a dance.': ['dance', '01299037711550039965442221331000'],
    'No tests here. Promise.': ['no-tests', '099913552200218874000000008978641221000'],
    'Take your time, I’m not going anywhere.': ['take-your-time', '049216215995586783117888759457751000'],
    '¡Hola! That’s hello in Spanish.': ['hola', '69999931000000473111145487643101354131696566412210000'],
    'Say it in your own way.': ['your-way', '01299813457964325886432000'],
    'Your accent is gorgeous.': ['accent', '069870763200222441473103999951333212221000'],
    'Where shall we fly next?': ['fly-next', '0999456358200039787626785320001100000'],
    'Go at your own pace.': ['own-pace', '0998333557996511388875313220000'],
  };
  const LINES = [
    'No tests here. Promise.',
    'Take your time, I’m not going anywhere.',
    '¡Hola! That’s hello in Spanish.',
    'Say it in your own way.',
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
  const round = v => Math.round(v * 1000) / 1000;

  // Space: the middle of the body is 0,0,0; x runs right, y down, z towards you. The body is 124 wide and 134 tall.
  const WIDE = 124, TALL = 134;
  const FRONT = [1, 0, 0, 0]; // turns are quaternions: w, x, y, z
  const about = ([x, y, z], deg) => { const s = sin(deg * RAD / 2) / hypot(x, y, z); return [cos(deg * RAD / 2), x * s, y * s, z * s]; };
  function after([a, b, c, d], [w, x, y, z]) { // the second turn, then the first
    const q = [a * w - b * x - c * y - d * z, a * x + b * w + c * z - d * y, a * y - b * z + c * w + d * x, a * z + b * y - c * x + d * w];
    const size = hypot(...q);
    return q.map(v => v / size);
  }
  function turner([w, x, y, z]) {
    const m = [
      [1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y)],
      [2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x)],
      [2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y)],
    ];
    return v => m.map(r => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]);
  }

  const inPlace = ([x, y], body) => `<g data-p="spot" data-x="${x}" data-y="${y}"><g transform="translate(${-x} ${-y})">${body}</g></g>`;

  const drawing = n => `<svg viewBox="0 0 512 512" aria-hidden="true" focusable="false">
<defs><linearGradient id="kt${n}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#FF8AC4"/><stop offset="1" stop-color="#E0217A"/></linearGradient>
<linearGradient id="kw${n}" x1="0" y1="0" x2="0" y2="1">${RAINBOW.map((c, i) => `<stop offset="${i / 5}" stop-color="${c}"/>`).join('')}</linearGradient>
<radialGradient id="kb${n}" cx=".5" cy=".35" r=".7"><stop stop-color="#fff"/><stop offset="1" stop-color="#FFE6F2"/></radialGradient></defs>
<rect width="512" height="512" rx="116" fill="url(#kt${n})"/>
<ellipse data-p="shadow" cx="256" cy="452" rx="110" ry="16" fill="#7A0A3E" opacity=".25"/>
${[0, 1].map(i => `<clipPath id="kc${n}${i}"><path data-p="clip" clip-rule="evenodd"/></clipPath>`).join('')}
<g data-p="bird">
<g data-p="crest" stroke="#fff" stroke-width="5">${RAINBOW.map(c => `<path data-p="feather" fill="${c}"/>`).join('')}</g>
<g data-p="tail" stroke="#fff" stroke-width="4">${RAINBOW.map(c => `<path data-p="plume" fill="${c}"/>`).join('')}</g>
<g data-p="farWings">${[0, 1].map(() => `<circle data-p="farWing" r="1" fill="url(#kw${n})"/>`).join('')}</g>
<path data-p="body" fill="url(#kb${n})"/>
<g data-p="feet"><circle data-p="foot" r="1" fill="#FFB000"/><circle data-p="foot" r="1" fill="#FFB000"/></g>
<g data-p="face">${[184, 328].map(x => inPlace([x, 318], `<ellipse cx="${x}" cy="318" rx="24" ry="15" fill="#FF8FC4"/>`)).join('')}
${[208, 304].map(x => inPlace([x, 276], `<g data-p="eye"><circle cx="${x}" cy="276" r="24" fill="#2A0A24"/><circle cx="${x - 8}" cy="267" r="8" fill="#fff"/><circle cx="${x + 6}" cy="284" r="3.5" fill="#fff"/></g><path data-p="shut" d="M${x - 21} 281q21-24 42 0" fill="none" stroke="#2A0A24" stroke-width="8" stroke-linecap="round"/>`)).join('')}</g>
<g data-p="nearWings">${[0, 1].map(i => `<g clip-path="url(#kc${n}${i})"><circle data-p="nearWing" r="1" fill="url(#kw${n})"/></g>`).join('')}</g>
<g data-p="beak"><path data-p="beakTop" d="M-32 0C-34-14 34-14 32 0C30 26 14 46 0 46C-14 46-30 26-32 0z"/>
<g data-p="beakSide"><path data-p="sideLower" d="M-16 12c16 2 30 4 38 12c-6 12-26 12-38 4z" fill="#E07B00"/><path data-p="sideUpper" d="M-16-24C8-32 42-22 46 6c2 18-4 30-12 38c0-14-8-22-20-22C2 22-8 20-16 14z" fill="#FFB000"/></g>
<g data-p="beakFront"><g transform="translate(-256 -310)"><ellipse data-p="mouth" cx="257" fill="#7A0A3E"/><ellipse data-p="tongue" cx="258" fill="#FF6B9A"/>
<path data-p="lower" d="M236 314c4 10 14 20 26 22c10-2 16-8 18-14c-14 6-30 4-44-8z" fill="#E07B00"/>
<g data-p="upper"><path d="M226 300c6-18 54-22 64-2c8 16-2 40-20 50c4-10 2-20-6-26c-10-6-28-6-38-22z" fill="#FFB000"/><path d="M240 290c10-6 28-6 36 0" stroke="#FFD66B" stroke-width="5" fill="none" stroke-linecap="round"/></g></g></g></g>
</g>
</svg>`;

  // The speech bubble is its own button, so it is bigger than the logo's and shows a loudspeaker.
  const bubble = `<svg viewBox="0 0 150 122" aria-hidden="true" focusable="false">
<path d="M26 6h98a22 22 0 0 1 22 22v44a22 22 0 0 1-22 22H62l-30 24 5-24H26A22 22 0 0 1 4 72V28A22 22 0 0 1 26 6z" fill="#fff"/>
<g class="kiki-quiet" fill="none" stroke="#A3105A" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path d="M42 42h13l18-14v44L55 58H42z" fill="#A3105A"/><path d="M88 39q9 11 0 22"/><path d="M102 29q17 21 0 42"/></g>
<g class="kiki-loud"><circle data-p="dot" cx="45" r="10" fill="#D4146E"/><circle data-p="dot" cx="75" r="10" fill="#FF8AC4"/><circle data-p="dot" cx="105" r="10" fill="#FFB000"/></g></svg>`;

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

  // One voice for the whole page, so two Kikis never talk at once.
  const sound = new Audio();
  sound.preload = 'none';
  let talker = null; // the Kiki who is speaking
  function hush() {
    const who = talker;
    talker = null;
    sound.pause();
    who?.();
  }
  sound.onended = sound.onerror = hush;

  function makeBird(box, n) {
    const img = box.querySelector('img');
    const tap = document.createElement('button');
    tap.type = 'button';
    tap.className = 'kiki-tap';
    tap.setAttribute('aria-label', `${img.alt}. Press to hear from Kiki, or turn Kiki with the left and right arrow keys, or Shift with up and down`);
    tap.innerHTML = drawing(n);
    const talk = document.createElement('button');
    talk.type = 'button';
    talk.className = 'kiki-talk';
    talk.innerHTML = bubble;
    const stage = document.createElement('div');
    stage.className = 'kiki-stage';
    img.replaceWith(stage);
    stage.append(tap, talk);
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

    const part = name => [...stage.querySelectorAll(`[data-p="${name}"]`)];
    const one = name => part(name)[0];
    const [shadow, bird, crest, tail, farWings, body, feetBox, face, nearWings, beak, beakTop, beakSide, beakFront, sideLower, sideUpper, mouth, tongue, lower, upper] =
      ['shadow', 'bird', 'crest', 'tail', 'farWings', 'body', 'feet', 'face', 'nearWings', 'beak', 'beakTop', 'beakSide', 'beakFront', 'sideLower', 'sideUpper', 'mouth', 'tongue', 'lower', 'upper'].map(one);
    const [feathers, plumes, eyes, shuts, dots, spots, feet, clips, farWing, nearWing] =
      ['feather', 'plume', 'eye', 'shut', 'dot', 'spot', 'foot', 'clip', 'farWing', 'nearWing'].map(part);
    const set = (el, attrs) => { for (const k in attrs) el.setAttribute(k, attrs[k]); };
    const show = (el, on) => set(el, { visibility: on ? 'visible' : 'hidden' });
    const stack = (box, els) => { if (els.some((el, i) => box.children[i] !== el)) box.append(...els); };

    let now = pose(), turn = FRONT, at = turner(turn);

    // A flat piece of drawing standing at a point, with its own right (u) and down (v) directions.
    function card(el, point, u, v) {
      const [p, a, b] = [at(point), at(u), at(v)];
      show(el, abs(a[0] * b[1] - a[1] * b[0]) > .015);
      set(el, { transform: `matrix(${[a[0], a[1], b[0], b[1], p[0], p[1]].map(round)})` });
    }

    // A solid egg shape, given its middle and three half-lengths. The rainbow runs along the second.
    function egg(el, middle, axes) {
      const [x, y] = at(middle), [a, long, c] = axes.map(at);
      const size = hypot(long[0], long[1]);
      const d = size > .01 ? [long[0] / size, long[1] / size] : [0, 1], e = [d[1], -d[0]];
      let ee = 0, ed = 0, dd = 0;
      for (const k of [a, long, c]) {
        const ke = k[0] * e[0] + k[1] * e[1], kd = k[0] * d[0] + k[1] * d[1];
        ee += ke * ke; ed += ke * kd; dd += kd * kd;
      }
      const w = sqrt(ee), lean = ed / w, h = sqrt(max(0, dd - lean * lean));
      set(el, { transform: `matrix(${[w * e[0] + lean * d[0], w * e[1] + lean * d[1], h * d[0], h * d[1], x, y].map(round)})` });
    }

    // A feather growing from root along dir. In front of the body it starts at the skin (skin is measured along dir).
    function feather(el, root, dir, middle, half, thick, skin) {
      const r = at(root), v = at(dir), flat = hypot(v[0], v[1]), h = flat / hypot(...dir);
      const long = sqrt((half * h) ** 2 + thick * thick * (1 - h * h));
      const place = `translate(${round(r[0] + v[0] * middle)} ${round(r[1] + v[1] * middle)}) rotate(${round(atan2(v[0], -v[1]) / RAD)})`;
      let d = `M-${thick} 0A${thick} ${round(long)} 0 1 1 ${thick} 0A${thick} ${round(long)} 0 1 1-${thick} 0z`;
      if (skin !== null) {
        const cut = max(-.98 * long, min(.98 * long, (skin - middle) * flat));
        const w = round(thick * sqrt(1 - (cut / long) ** 2)), y = round(-cut);
        d = `M${-w} ${y}A${thick} ${round(long)} 0 ${cut < 0 ? 1 : 0} 1 ${w} ${y}A${w} ${round(w * sqrt(1 - h * h) + .01)} 0 0 1 ${-w} ${y}z`;
      }
      set(el, { transform: place, d });
    }

    // How far along dir a line from inside the body comes out through the skin.
    function wayOut(root, dir) {
      const k = [1 / WIDE, 1 / TALL, 1 / WIDE];
      let a = 0, b = 0, c = -1;
      k.forEach((m, i) => { a += (dir[i] * m) ** 2; b += dir[i] * root[i] * m * m; c += (root[i] * m) ** 2; });
      return (-b + sqrt(b * b - a * c)) / a;
    }

    function draw(p) {
      now = p;
      const near = 1 - min(.5, p.lift / 160);
      set(shadow, { rx: 110 * near, ry: 16 * near });
      const spine = at([0, 1, 0]);
      // Kiki rises a little when upside down, so the crest has room.
      set(bird, { transform: `translate(0 ${-p.lift}) rotate(${p.tilt} 256 440) translate(256 ${round(310 - 38 * (1 - spine[1]))})` });

      // Body: an egg seen from any side is an oval.
      const h = hypot(spine[0], spine[1]);
      const long = sqrt((TALL * h) ** 2 + WIDE * WIDE * (1 - h * h));
      const [dx, dy] = h > .001 ? [spine[0] / h, spine[1] / h] : [0, 1];
      const oval = (x, y) => {
        const arc = `A${WIDE} ${round(long)} ${round(atan2(-dx, dy) / RAD)} 1 1 `;
        return `M${round(x - dx * long)} ${round(y - dy * long)}${arc}${round(x + dx * long)} ${round(y + dy * long)}${arc}${round(x - dx * long)} ${round(y - dy * long)}z`;
      };
      set(body, { d: oval(0, 0) });

      const crestNear = at([0, -1, 0])[2] > .12;
      const fan = feathers.map((f, i) => {
        const a = (-50 + 20 * i + p.crest * (i - 2.5) / 2.5) * RAD;
        const root = [0, -120, 0], dir = [sin(a), -cos(a), LEAN[i]], h2 = 1 / (1 + LEAN[i] ** 2);
        // Half-length chosen so that from the front it is exactly the logo's feather.
        const half = sqrt((LONG[i] ** 2 - 400 * (1 - h2)) / h2);
        feather(f, root, dir, -HIGH[i], half, 20, crestNear ? wayOut(root, dir) : null);
        return [at([sin(a), -cos(a), i * .05])[2], f];
      }).sort((a, b) => a[0] - b[0]);
      stack(crest, fan.map(([, f]) => f)); // nearest last

      const tailNear = at([0, .25, -1])[2] > 0;
      TAIL.forEach((deg, i) => {
        const dir = [sin(deg * RAD), .62, -1.1 + .15 * i];
        feather(plumes[i], [0, 35, -112], dir, 52, 62 * hypot(...dir), 15, tailNear ? 0 : null);
      });

      // Wings hang from the shoulders and lift outwards.
      [-1, 1].forEach((sd, i) => {
        const a = (18 + p.wings + (sd < 0 ? p.wave : 0)) * RAD;
        const dir = [sd * sin(a), cos(a), 0];
        const middle = [sd * 90 + dir[0] * 65, -42 + dir[1] * 65, 0];
        const axes = [[44 * dir[1], -44 * dir[0], 0], dir.map(v => v * 78), [0, 0, 56]];
        egg(farWing[i], middle, axes); egg(nearWing[i], middle, axes);
        // The near wing slides out from behind the body's edge as Kiki turns.
        const [ox, oy, depth] = at([sd, 0, 0]), o = hypot(ox, oy) || 1;
        show(nearWing[i], depth > .001);
        const slide = -200 * max(0, depth) / o;
        set(clips[i], { d: `M-600-600H600V600H-600z${oval(ox * slide, oy * slide)}` });
      });
      feet.forEach((f, i) => egg(f, [i ? 36 : -36, 132, 6], [[20, 0, 0], [0, 10, 0], [0, 0, 24]]));

      // Eyes and cheeks lie on the skin and go out of sight round the edge.
      spots.forEach(f => {
        const x = f.dataset.x - 256, y = f.dataset.y - 310;
        const z = sqrt(WIDE * WIDE * (1 - (y / TALL) ** 2) - x * x), k = (WIDE / TALL) ** 2;
        card(f, [x, y, z], [1, 0, -x / z], [0, 1, -y * k / z]);
        if (at([x, y * k, z])[2] < 3) show(f, false);
      });

      const beakNear = at([0, 0, 1])[2] > 0;
      card(beakFront, [0, 0, 128], [1, 0, 0], [0, 1, 0]);
      if (!beakNear) show(beakFront, false);
      card(beakSide, [0, -6, 120], [0, 0, 1], [0, 1, 0]);
      card(beakTop, [0, -10, 118], [1, 0, 0], [0, 0, 1]);
      set(beakTop, { fill: spine[2] > 0 ? '#E07B00' : '#FFB000' });

      const inFront = [[feetBox, at([0, 1, .2])[2] > 0], [face, true], [nearWings, true], [tail, tailNear], [beak, beakNear], [crest, crestNear]];
      stack(bird, [...inFront.filter(l => !l[1]).map(l => l[0]), farWings, body, ...inFront.filter(l => l[1]).map(l => l[0])]);

      [p.blink, max(p.blink, p.wink)].forEach((shut, i) => {
        const closed = shut > .8;
        set(eyes[i], { transform: `translate(0 ${280 * shut}) scale(1 ${1 - shut})`, display: closed ? 'none' : 'inline' });
        set(shuts[i], { display: closed ? 'inline' : 'none' });
      });

      const open = p.beak > .04 ? p.beak : 0;
      set(sideLower, { transform: `rotate(${22 * open} -16 14)` });
      set(sideUpper, { transform: `rotate(${-8 * open} -16 0)` });
      set(mouth, { cy: 318 + 12 * open, rx: open && 22, ry: open && 12 + 14 * open });
      set(tongue, { cy: 326 + 18 * open, rx: open && 11, ry: open && 5 + 5 * open });
      set(lower, { transform: `translate(0 ${24 * open})` });
      set(upper, { transform: `rotate(${-7 * open} 256 292)` });
      dots.forEach((d, i) => set(d, { cy: 52 - 16 * open * (i === 1 ? 1 : .5) }));
    }

    // Turning. It runs beside the moves above, so Kiki can flap and turn at once.
    let turnFrame = 0, homeTimer = 0;
    function holdTurn() { cancelAnimationFrame(turnFrame); clearTimeout(homeTimer); turnFrame = 0; }
    function show3D(q) { turn = q; at = turner(q); draw(now); }
    function faceFront() { holdTurn(); show3D(FRONT); }
    function glide(axis, by, ms, then) {
      holdTurn();
      const from = turn;
      let began = 0;
      const step = time => {
        began ||= time;
        const t = min(1, (time - began) / ms);
        show3D(after(about(axis, by * (1 - (1 - t) ** 3)), from));
        if (t < 1) turnFrame = requestAnimationFrame(step);
        else { turnFrame = 0; then?.(); }
      };
      turnFrame = requestAnimationFrame(step);
    }
    // After a while Kiki turns back to you, the short way.
    function headHome(wait) {
      clearTimeout(homeTimer);
      if (!moving) return;
      homeTimer = setTimeout(() => {
        const [w, ...axis] = turn[0] < 0 ? turn.map(v => -v) : turn;
        const far = 2 * Math.acos(min(1, w)) / RAD;
        if (far > .5) glide(axis, -far, 500 + far * 4, faceFront); else faceFront();
      }, wait);
    }
    // Rolls Kiki the way a finger moves across the body.
    const roll = (dx, dy) => [-dy, dx, 0];

    // On a touch screen an up-or-down swipe still scrolls the page. Kiki is picked up by swiping sideways, or by
    // holding for a moment, and then follows the finger in every direction. A mouse can drag any way at once.
    let grab = null, turned = false, held = false, holdTimer = 0;
    const hold = on => { held = on; tap.classList.toggle('held', on); };
    tap.onpointerdown = e => {
      if (!e.isPrimary || e.button) return;
      holdTurn();
      turned = false;
      grab = { x: e.clientX, y: e.clientY, lastX: e.clientX, lastY: e.clientY, time: e.timeStamp, vx: 0, vy: 0 };
      clearTimeout(holdTimer);
      if (e.pointerType === 'mouse') held = true;
      else holdTimer = setTimeout(() => hold(true), 220);
    };
    tap.onpointermove = e => {
      if (!grab || !e.isPrimary) return;
      const wx = e.clientX - grab.x, wy = e.clientY - grab.y;
      if (!turned) {
        if (hypot(wx, wy) < 7 || (!held && abs(wx) < abs(wy))) return;
        turned = true;
        clearTimeout(holdTimer);
        hold(true);
        tap.setPointerCapture(e.pointerId);
      }
      const dx = e.clientX - grab.lastX, dy = e.clientY - grab.lastY, gap = max(1, e.timeStamp - grab.time);
      if (!dx && !dy) return;
      grab.vx = .6 * grab.vx + .4 * dx / gap; grab.vy = .6 * grab.vy + .4 * dy / gap;
      grab.lastX = e.clientX; grab.lastY = e.clientY; grab.time = e.timeStamp;
      // Most of the way across is about half a turn.
      show3D(after(about(roll(dx, dy), hypot(dx, dy) * 220 / tap.clientWidth), turn));
    };
    const letGo = e => {
      if (!grab || !e.isPrimary) return;
      clearTimeout(holdTimer);
      const { vx, vy, time } = grab, speed = e.timeStamp - time < 80 ? hypot(vx, vy) : 0;
      grab = null;
      hold(false);
      if (moving && turned && speed > .15) glide(roll(vx, vy), min(400, speed * 260), 900, () => headHome(3500));
      else headHome(3500);
      setTimeout(() => { turned = false; });
    };
    tap.onpointerup = tap.onpointercancel = letGo;
    tap.addEventListener('touchmove', e => { if (held && e.cancelable) e.preventDefault(); }, { passive: false });
    tap.oncontextmenu = e => { if (held) e.preventDefault(); };
    tap.ondragstart = () => false;
    tap.onkeydown = e => {
      const way = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: e.shiftKey && [0, -1], ArrowDown: e.shiftKey && [0, 1] }[e.key];
      if (!way) return;
      e.preventDefault();
      holdTurn();
      show3D(after(about(roll(...way), 20), turn));
      headHome(3500);
    };
    // The button goes round sideways, then head over heels, then corner to corner.
    const SPINS = [[1, 0], [0, 1], [1, 1]];
    let spins = 0, steps = 0;
    spin.onclick = () => {
      if (moving) return glide(roll(...SPINS[spins++ % 3]), 360, 2200, () => headHome(0));
      holdTurn();
      show3D(after(about(roll(...SPINS[Math.floor(steps++ / 8) % 3]), 45), turn));
    };

    let frame = 0, idle = 0, queue = [], seen = false, greeted = false, line = n * 3, trick = n * 2;

    let speaking = false;
    function stop() {
      if (speaking) hush();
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
      if (moving) headHome(300); else { faceFront(); steps = 0; }
      says.textContent = LINES[line++ % LINES.length];
      play(TRICKS[trick++ % TRICKS.length], 'talk');
      showTalk();
    };

    // Tapping the bubble says the words on screen out loud, and tapping it again stops.
    function showTalk() {
      talk.classList.toggle('on', speaking);
      talk.setAttribute('aria-label', speaking ? 'Stop Kiki talking' : 'Hear Kiki say this out loud');
      talk.hidden = !VOICE[says.textContent];
    }
    talk.onclick = () => {
      if (speaking) return hush();
      hush();
      stop();
      const [file, beak] = VOICE[says.textContent];
      speaking = true;
      talker = () => {
        speaking = false;
        cancelAnimationFrame(frame);
        draw(pose());
        showTalk();
        if (moving && seen) rest();
      };
      const me = talker;
      showTalk();
      sound.src = `kiki-voice/${file}.mp3`;
      sound.play().catch(() => { if (talker === me) hush(); });
      if (!moving) return; // the voice still plays, and Kiki stays still
      const step = () => {
        if (talker !== me) return;
        const s = sound.currentTime, i = s * 20, a = +(beak[Math.floor(i)] || 0), b = +(beak[Math.floor(i) + 1] || 0);
        const open = (a + (b - a) * (i % 1)) / 9;
        draw(pose({ beak: open, tilt: s ? 4 * sin(s * 4) : 0, wings: 14 * abs(sin(s * 2.6)) * min(1, s * 3), crest: 5 * open }));
        frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    };
    showTalk();
    draw(pose());
    // Says hello on first coming into view, and rests while off screen.
    new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (!seen) { stop(); return faceFront(); }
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
