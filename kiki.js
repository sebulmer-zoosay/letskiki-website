// Brings Kiki to life on the website. Same drawing and moves as the app (LiveKiki.kt).
// Each <div class="kiki" data-hello="…"> holds an ordinary <img>, which stays if this script doesn't run.
// Nothing moves for people who ask their device for less motion, unless they press "Let Kiki move".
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
    'Every brain learns its own way.',
  ];
  const RAINBOW = ['#E40303', '#FF8C00', '#FFED00', '#008026', '#24408E', '#732982'];
  const LONG = [58, 62, 66, 66, 62, 58];
  const HIGH = [-52, -58, -62, -62, -58, -52];
  const { sin, abs, PI, min, max } = Math;

  const drawing = n => `<svg viewBox="0 0 512 512" aria-hidden="true" focusable="false">
<defs><linearGradient id="kt${n}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#FF8AC4"/><stop offset="1" stop-color="#E0217A"/></linearGradient>
<linearGradient id="kw${n}" x1="0" y1="0" x2="0" y2="1">${RAINBOW.map((c, i) => `<stop offset="${i / 5}" stop-color="${c}"/>`).join('')}</linearGradient>
<radialGradient id="kb${n}" cx=".5" cy=".35" r=".7"><stop stop-color="#fff"/><stop offset="1" stop-color="#FFE6F2"/></radialGradient></defs>
<rect width="512" height="512" rx="116" fill="url(#kt${n})"/>
<ellipse data-p="shadow" cx="256" cy="452" rx="110" ry="16" fill="#7A0A3E" opacity=".25"/>
<g data-p="bird">
<g stroke="#fff" stroke-width="5">${RAINBOW.map((c, i) => `<ellipse data-p="feather" cx="256" cy="${190 + HIGH[i]}" rx="20" ry="${LONG[i]}" fill="${c}"/>`).join('')}</g>
<ellipse data-p="wingL" cx="146" cy="330" rx="44" ry="78" fill="url(#kw${n})"/><ellipse data-p="wingR" cx="366" cy="330" rx="44" ry="78" fill="url(#kw${n})"/>
<ellipse cx="256" cy="310" rx="124" ry="134" fill="url(#kb${n})"/>
<ellipse cx="220" cy="442" rx="20" ry="10" fill="#FFB000"/><ellipse cx="292" cy="442" rx="20" ry="10" fill="#FFB000"/>
<ellipse cx="184" cy="318" rx="24" ry="15" fill="#FF8FC4"/><ellipse cx="328" cy="318" rx="24" ry="15" fill="#FF8FC4"/>
${[208, 304].map(x => `<g data-p="eye"><circle cx="${x}" cy="276" r="24" fill="#2A0A24"/><circle cx="${x - 8}" cy="267" r="8" fill="#fff"/><circle cx="${x + 6}" cy="284" r="3.5" fill="#fff"/></g><path data-p="shut" d="M${x - 21} 281q21-24 42 0" fill="none" stroke="#2A0A24" stroke-width="8" stroke-linecap="round"/>`).join('')}
<ellipse data-p="mouth" cx="257" fill="#7A0A3E"/><ellipse data-p="tongue" cx="258" fill="#FF6B9A"/>
<path data-p="lower" d="M236 314c4 10 14 20 26 22c10-2 16-8 18-14c-14 6-30 4-44-8z" fill="#E07B00"/>
<g data-p="upper"><path d="M226 300c6-18 54-22 64-2c8 16-2 40-20 50c4-10 2-20-6-26c-10-6-28-6-38-22z" fill="#FFB000"/><path d="M240 290c10-6 28-6 36 0" stroke="#FFD66B" stroke-width="5" fill="none" stroke-linecap="round"/></g>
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
    tap.setAttribute('aria-label', `${img.alt}. Press to hear from Kiki`);
    tap.innerHTML = drawing(n);
    img.replaceWith(tap);
    const says = document.createElement('p');
    says.className = 'kiki-says';
    says.setAttribute('aria-live', 'polite');
    says.textContent = box.dataset.hello;
    const pause = document.createElement('button');
    pause.type = 'button';
    pause.className = 'kiki-pause';
    pause.onclick = () => { moving = !moving; refresh(); };
    box.append(says, pause);
    buttons.push(pause);

    const part = name => [...tap.querySelectorAll(`[data-p="${name}"]`)];
    const one = name => part(name)[0];
    const [shadow, bird, wingL, wingR, mouth, tongue, lower, upper] = ['shadow', 'bird', 'wingL', 'wingR', 'mouth', 'tongue', 'lower', 'upper'].map(one);
    const [feathers, eyes, shuts, dots] = ['feather', 'eye', 'shut', 'dot'].map(part);
    const set = (el, attrs) => { for (const k in attrs) el.setAttribute(k, attrs[k]); };

    function draw(p) {
      const near = 1 - min(.5, p.lift / 160);
      set(shadow, { rx: 110 * near, ry: 16 * near });
      set(bird, { transform: `translate(0 ${-p.lift}) rotate(${p.tilt} 256 440)` });
      feathers.forEach((f, i) => set(f, { transform: `rotate(${-50 + 20 * i + p.crest * (i - 2.5) / 2.5} 256 190)` }));
      // Wings turn at the shoulder. At rest this is the logo's own angle.
      set(wingL, { transform: `rotate(${p.wings + p.wave} 166 268) rotate(18 146 330)` });
      set(wingR, { transform: `rotate(${-p.wings} 346 268) rotate(-18 366 330)` });
      [p.blink, max(p.blink, p.wink)].forEach((shut, i) => {
        const closed = shut > .8;
        set(eyes[i], { transform: `translate(0 ${280 * shut}) scale(1 ${1 - shut})`, visibility: closed ? 'hidden' : 'visible' });
        set(shuts[i], { visibility: closed ? 'visible' : 'hidden' });
      });
      const open = p.beak > .04 ? p.beak : 0;
      set(mouth, { cy: 318 + 12 * open, rx: open && 22, ry: open && 12 + 14 * open });
      set(tongue, { cy: 326 + 18 * open, rx: open && 11, ry: open && 5 + 5 * open });
      set(lower, { transform: `translate(0 ${24 * open})` });
      set(upper, { transform: `rotate(${-7 * open} 256 292)` });
      dots.forEach((d, i) => set(d, { cy: 37 - 9 * open * (i === 1 ? 1 : .4) }));
    }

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
      says.textContent = LINES[line++ % LINES.length];
      play(TRICKS[trick++ % TRICKS.length], 'talk');
    };
    draw(pose());
    // Says hello on first coming into view, and rests while off screen.
    new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (!seen) return stop();
      wake();
    }, { threshold: .4 }).observe(tap);

    function wake() {
      if (!moving) return stop();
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
