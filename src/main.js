const destinations = [
  {
    name: "China",
    native: "水调歌头",
    nativeMeaning: "Su Shi, Song dynasty",
    headline: ["China", "golden courtyards,", "silk-road myths, roofs", "that refuse gravity"],
    note: "The moon waxes and wanes. Across distance, the poem keeps its wish for reunion.",
    roof: "/public/assets/roof-china.png?v=2",
    glyphs: "明月几时有把酒问青天不知天上宫阙今夕是何年我欲乘风归去又恐琼楼玉宇高处不胜寒起舞弄清影何似在人间转朱阁低绮户照无眠不应有恨何事长向别时圆人有悲欢离合月有阴晴圆缺此事古难全但愿人长久千里共婵娟",
    columns: 28,
    rows: 29,
    roofScale: 0.47,
    curtainScale: 0.62,
  },
  {
    name: "Japan",
    native: "古池や",
    nativeMeaning: "Matsuo Basho",
    headline: ["Japan", "red eaves in the mist,", "stone paths, and patience", "as architecture"],
    note: "Five haiku hold a frog, summer grass, cicadas, rainwater, and the Milky Way.",
    roof: "/public/assets/roof-japan.png?v=2",
    glyphs: "古池や蛙飛びこむ水の音閑さや岩にしみ入る蝉の声夏草や兵どもが夢の跡五月雨をあつめて早し最上川荒海や佐渡によこたふ天河",
    columns: 26,
    rows: 28,
    roofScale: 0.39,
    curtainScale: 0.66,
  },
  {
    name: "Kazakhstan",
    native: "Ұлы дала",
    nativeMeaning: "The Great Steppe",
    headline: ["Kazakhstan", "steppe wind, shanyrak light,", "and a home that moves", "with you"],
    note: "A Kazakh portrait of open land, nomadic memory, the shanyrak, and the sound of the dombra.",
    roof: "/public/assets/roof-kazakhstan.png?v=2",
    glyphs: "ҚазақстанЕуразияжүрегіндегіұлыдалаелікөкжиеккедейінсозылғанкеңістікпенкөшпелімәдениеттіңмекенішаңырақотбасыменаспанныңбелгісідомбыраүнітарихтыбүгінгікүнменжалғайды",
    columns: 27,
    rows: 28,
    roofScale: 0.4,
    curtainScale: 0.64,
  },
];

document.querySelector("#app").innerHTML = `
  <div class="site-shell">
    <header class="site-header">
      <button class="wordmark" type="button" data-home>rooflines</button>
      <nav class="primary-nav" aria-label="Primary navigation">
        <button class="nav-link is-active" type="button" data-home data-nav-home>Home</button>
        <button class="nav-link" type="button" data-destinations>Destinations</button>
        <button class="nav-link" type="button" data-about>Community</button>
      </nav>
      <div class="header-actions">
        <button
          class="sound-button"
          type="button"
          aria-label="Enable wind chime sound"
          aria-pressed="false"
          title="Enable wind chime sound"
        >
          <span aria-hidden="true">♪</span>
        </button>
        <button class="configure-button" type="button" aria-expanded="false" aria-controls="configuration">
          Configure
        </button>
      </div>
    </header>

    <main id="experience" class="experience">
      <canvas id="glyph-canvas" aria-label="Columns of poetry that sway like wind chimes"></canvas>

      <section class="story" aria-live="polite">
        <p class="story-kicker"><span data-native></span> <span data-native-meaning></span></p>
        <h1 data-headline></h1>
      </section>

      <p class="field-note" data-note></p>

      <button class="destination-switch destination-switch--previous" type="button" data-previous>
        <span class="switch-preview" aria-hidden="true"></span>
        <span class="switch-direction">Previous</span>
        <span class="switch-name"></span>
      </button>

      <button class="destination-switch destination-switch--next" type="button" data-next>
        <span class="switch-preview" aria-hidden="true"></span>
        <span class="switch-direction">Next</span>
        <span class="switch-name"></span>
      </button>

      <div class="position-indicator" aria-hidden="true"><span></span></div>
      <p class="gallery-caption" data-gallery-caption aria-live="polite"></p>

    </main>

    <aside id="configuration" class="configuration" aria-hidden="true">
      <div class="panel-heading">
        <h2>Wind chime field</h2>
        <button class="icon-button" type="button" data-close-config aria-label="Close configuration">×</button>
      </div>
      <label>
        <span>Strength <output data-strength-output>72</output></span>
        <input data-strength type="range" min="20" max="120" value="72" />
      </label>
      <label>
        <span>Sweep width <output data-radius-output>54</output></span>
        <input data-radius type="range" min="24" max="120" value="54" />
      </label>
      <label>
        <span>Glyph size <output data-size-output>9</output></span>
        <input data-size type="range" min="7" max="13" value="9" />
      </label>
      <label class="toggle-row">
        <span>Ambient drift</span>
        <input data-drift type="checkbox" checked />
      </label>
      <button class="reset-button" type="button" data-reset>Reset field</button>
    </aside>

    <dialog class="about-dialog">
      <button class="icon-button dialog-close" type="button" data-close-about aria-label="Close community note">×</button>
      <p class="dialog-label">Community</p>
      <h2>Architecture carries language.</h2>
      <p>This study turns written memory into hanging lines that answer the movement of your hand.</p>
      <button class="dialog-action" type="button" data-dialog-next>Visit another place</button>
    </dialog>
  </div>
`;

const canvas = document.querySelector("#glyph-canvas");
const context = canvas.getContext("2d", { alpha: true, desynchronized: true });
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const roofImages = destinations.map(({ roof }) => {
  const image = new Image();
  image.decoding = "async";
  image.src = roof;
  return image;
});

const state = {
  view: "detail",
  index: 0,
  particles: [],
  oldParticles: [],
  galleryScenes: [],
  galleryTransition: null,
  galleryDrag: { active: false, startX: 0, offset: 0, moved: false },
  oldIndex: 0,
  width: 0,
  height: 0,
  dpr: 1,
  strength: 72,
  radius: 54,
  glyphSize: 9,
  drift: true,
  transitionStarted: 0,
  transitionDuration: 760,
  pointer: { x: -1000, y: -1000, vx: 0, vy: 0, active: false, lastTime: 0 },
  lastFrame: performance.now(),
};

const audio = {
  context: null,
  master: null,
  enabled: false,
  userMuted: false,
  lastPlayedAt: 0,
  notes: [659.25, 783.99, 880, 1046.5, 1174.66],
};

const elements = {
  experience: document.querySelector(".experience"),
  story: document.querySelector(".story"),
  native: document.querySelector("[data-native]"),
  nativeMeaning: document.querySelector("[data-native-meaning]"),
  headline: document.querySelector("[data-headline]"),
  note: document.querySelector("[data-note]"),
  previous: document.querySelector("[data-previous]"),
  next: document.querySelector("[data-next]"),
  previousName: document.querySelector("[data-previous] .switch-name"),
  nextName: document.querySelector("[data-next] .switch-name"),
  previousPreview: document.querySelector("[data-previous] .switch-preview"),
  nextPreview: document.querySelector("[data-next] .switch-preview"),
  position: document.querySelector(".position-indicator span"),
  config: document.querySelector(".configuration"),
  configButton: document.querySelector(".configure-button"),
  soundButton: document.querySelector(".sound-button"),
  homeNav: document.querySelector("[data-nav-home]"),
  destinationsNav: document.querySelector("[data-destinations]"),
  galleryCaption: document.querySelector("[data-gallery-caption]"),
  about: document.querySelector(".about-dialog"),
};

function positiveModulo(value, length) {
  return ((value % length) + length) % length;
}

function updateSoundButton() {
  elements.soundButton.setAttribute("aria-pressed", String(audio.enabled));
  const label = audio.enabled ? "Mute wind chime sound" : "Enable wind chime sound";
  elements.soundButton.setAttribute("aria-label", label);
  elements.soundButton.title = label;
}

function ensureAudio() {
  if (!audio.enabled) return Promise.resolve(false);
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) {
    elements.soundButton.disabled = true;
    return Promise.resolve(false);
  }
  if (!audio.context) {
    audio.context = new AudioContextClass();
    audio.master = audio.context.createGain();
    audio.master.gain.value = 0.62;
    audio.master.connect(audio.context.destination);
  }
  if (audio.context.state === "suspended") {
    return audio.context.resume().then(() => true).catch(() => false);
  }
  return Promise.resolve(audio.context.state === "running");
}

function setSoundEnabled(enabled) {
  audio.enabled = enabled;
  updateSoundButton();
  if (audio.master && audio.context) {
    audio.master.gain.setTargetAtTime(enabled ? 0.62 : 0, audio.context.currentTime, 0.018);
  }
}

function playChime(column, force = 0.5, preview = false) {
  if (!audio.enabled || audio.context?.state !== "running" || !audio.master) return;
  const playedAt = performance.now();
  if (!preview && playedAt - audio.lastPlayedAt < 55) return;
  audio.lastPlayedAt = playedAt;

  const now = audio.context.currentTime;
  const duration = 1.25 + Math.min(1, force) * 0.75;
  const volume = 0.022 + Math.min(1, force) * 0.025;
  const baseFrequency = audio.notes[positiveModulo(column, audio.notes.length)];
  const envelope = audio.context.createGain();
  envelope.gain.setValueAtTime(0.0001, now);
  envelope.gain.exponentialRampToValueAtTime(volume, now + 0.009);
  envelope.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  envelope.connect(audio.master);

  const partials = [
    [1, 1],
    [2.01, 0.3],
    [3.91, 0.08],
  ];
  partials.forEach(([ratio, level], index) => {
    const oscillator = audio.context.createOscillator();
    const partialGain = audio.context.createGain();
    oscillator.type = "sine";
    oscillator.frequency.value = baseFrequency * ratio;
    oscillator.detune.value = (column % 3 - 1) * 3;
    partialGain.gain.value = level;
    oscillator.connect(partialGain);
    partialGain.connect(envelope);
    oscillator.start(now + index * 0.0015);
    oscillator.stop(now + duration + 0.03);
    if (index === partials.length - 1) {
      oscillator.addEventListener("ended", () => envelope.disconnect(), { once: true });
    }
  });
}

function getSceneLayout(destination, index = state.index) {
  const mobile = state.width < 768;
  const centerX = mobile ? state.width * 0.5 : state.width * 0.535;
  const roofWidth = Math.min(
    state.width * (mobile ? Math.min(destination.roofScale + 0.32, 0.88) : destination.roofScale),
    mobile ? 560 : 860,
  );
  const image = roofImages[index];
  const ratio = image.naturalWidth ? image.naturalHeight / image.naturalWidth : 0.4;
  const roofHeight = roofWidth * ratio;
  const roofY = mobile ? 82 : Math.max(58, state.height * 0.075);
  const curtainTop = roofY + roofHeight + (mobile ? 8 : 5);
  const curtainWidth = roofWidth * destination.curtainScale;
  const curtainHeight = Math.min(state.height * (mobile ? 0.34 : 0.48), mobile ? 290 : 430);
  return { mobile, centerX, roofWidth, roofHeight, roofY, curtainTop, curtainWidth, curtainHeight };
}

function getRelativeIndex(index, activeIndex = state.index) {
  let relative = index - activeIndex;
  const half = destinations.length / 2;
  if (relative > half) relative -= destinations.length;
  if (relative < -half) relative += destinations.length;
  return relative;
}

function getGallerySpacing() {
  return state.width * (state.width < 768 ? 0.48 : 0.32);
}

function getGalleryLayout(index, activeIndex = state.index) {
  const destination = destinations[index];
  const mobile = state.width < 768;
  const relative = getRelativeIndex(index, activeIndex);
  const active = relative === 0;
  const spacing = getGallerySpacing();
  const centerX = state.width * 0.5 + relative * spacing;
  const roofWidth = Math.min(
    state.width * (active ? (mobile ? 0.65 : 0.38) : (mobile ? 0.4 : 0.21)),
    active ? (mobile ? 360 : 650) : (mobile ? 220 : 360),
  );
  const image = roofImages[index];
  const ratio = image.naturalWidth ? image.naturalHeight / image.naturalWidth : 0.4;
  const roofHeight = roofWidth * ratio;
  const roofY = mobile
    ? (active ? 104 : 145)
    : Math.max(active ? 105 : 155, state.height * (active ? 0.13 : 0.2));
  const curtainTop = roofY + roofHeight + (mobile ? 6 : 5);
  const curtainWidth = roofWidth * destination.curtainScale;
  const curtainHeight = Math.min(
    state.height * (active ? (mobile ? 0.43 : 0.5) : (mobile ? 0.32 : 0.35)),
    active ? 430 : 300,
  );
  return {
    mobile,
    centerX,
    roofWidth,
    roofHeight,
    roofY,
    curtainTop,
    curtainWidth,
    curtainHeight,
    relative,
    active,
    spacing,
    alpha: active ? 1 : 0.68,
    glyphScale: active ? 1 : 0.72,
  };
}

function buildGalleryScenes() {
  state.galleryScenes = destinations.map((destination, index) => {
    const layout = getGalleryLayout(index);
    return {
      index,
      layout,
      particles: createParticles(index, false, layout),
    };
  });
}

function createParticles(index, settleFromTop = false, layoutOverride = null) {
  const destination = destinations[index];
  const layout = layoutOverride || getSceneLayout(destination, index);
  const particles = [];
  const columnCount = layout.mobile
    ? Math.min(destination.columns, 20)
    : layout.active === false
      ? Math.min(destination.columns, 20)
      : destination.columns;
  const horizontalStep = layout.curtainWidth / (columnCount - 1);
  const verticalStep = layout.curtainHeight / (destination.rows - 1);
  const strands = [];

  for (let column = 0; column < columnCount; column += 1) {
    const baseX = layout.centerX - layout.curtainWidth / 2 + column * horizontalStep;
    const edgeLift = Math.pow(Math.abs(column / (columnCount - 1) - 0.5) * 2, 3) * 11;
    strands.push({
      baseX,
      anchorY: layout.curtainTop - edgeLift,
      angle: settleFromTop ? Math.sin(column * 0.8) * 0.08 : 0,
      velocity: 0,
      phase: column * 0.43,
      length: layout.curtainHeight,
    });
  }

  for (let row = 0; row < destination.rows; row += 1) {
    for (let column = 0; column < columnCount; column += 1) {
      const strand = strands[column];
      const baseX = layout.centerX - layout.curtainWidth / 2 + column * horizontalStep;
      const baseY = strand.anchorY + row * verticalStep;
      const phase = column * 0.37 + row * 0.19;
      particles.push({
        baseX,
        baseY,
        x: baseX,
        y: baseY,
        row,
        column,
        phase,
        strand,
        distance: row * verticalStep,
        progress: row / (destination.rows - 1),
        glyph: destination.glyphs[(column * destination.rows + row) % destination.glyphs.length],
      });
    }
  }
  particles.strands = strands;
  return particles;
}

function updateCopy() {
  const destination = destinations[state.index];
  const previousIndex = positiveModulo(state.index - 1, destinations.length);
  const nextIndex = positiveModulo(state.index + 1, destinations.length);
  elements.story.classList.remove("is-entering");
  void elements.story.offsetWidth;
  elements.story.classList.add("is-entering");
  elements.native.textContent = destination.native;
  elements.nativeMeaning.textContent = destination.nativeMeaning;
  elements.headline.innerHTML = destination.headline.map((line) => `<span>${line}</span>`).join("");
  elements.note.textContent = destination.note;
  elements.previousName.textContent = destinations[previousIndex].name;
  elements.nextName.textContent = destinations[nextIndex].name;
  elements.previousPreview.style.backgroundImage = `url(${destinations[previousIndex].roof})`;
  elements.nextPreview.style.backgroundImage = `url(${destinations[nextIndex].roof})`;
  elements.position.style.transform = `scaleX(${(state.index + 1) / destinations.length})`;
  elements.galleryCaption.textContent = destination.name;
  document.title = state.view === "gallery"
    ? `${destination.name} - Destinations`
    : `${destination.name} - Rooflines`;
}

function resizeCanvas() {
  const rect = canvas.getBoundingClientRect();
  state.width = Math.max(1, rect.width);
  state.height = Math.max(1, rect.height);
  state.dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(state.width * state.dpr);
  canvas.height = Math.round(state.height * state.dpr);
  context.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
  if (state.view === "gallery") {
    state.galleryTransition = null;
    state.galleryDrag.offset = 0;
    buildGalleryScenes();
  } else {
    state.particles = createParticles(state.index);
    state.oldParticles = [];
  }
}

function updateViewState() {
  const gallery = state.view === "gallery";
  elements.experience.classList.toggle("is-gallery", gallery);
  elements.homeNav.classList.toggle("is-active", !gallery);
  elements.destinationsNav.classList.toggle("is-active", gallery);
  canvas.setAttribute(
    "aria-label",
    gallery
      ? "Swipeable destinations gallery with interactive poetry wind chimes"
      : "Columns of poetry that sway like wind chimes",
  );
}

function showGallery() {
  if (state.view === "gallery") return;
  state.view = "gallery";
  state.oldParticles = [];
  state.galleryTransition = null;
  state.galleryDrag = { active: false, startX: 0, offset: 0, moved: false };
  buildGalleryScenes();
  updateCopy();
  updateViewState();
}

function showDetail(index = state.index) {
  state.view = "detail";
  state.index = positiveModulo(index, destinations.length);
  state.galleryScenes = [];
  state.galleryTransition = null;
  state.galleryDrag = { active: false, startX: 0, offset: 0, moved: false };
  state.particles = createParticles(state.index, !prefersReducedMotion.matches);
  updateCopy();
  updateViewState();
}

function startGallerySelection(direction, initialOffset = 0) {
  if (state.view !== "gallery" || state.galleryTransition) return;
  state.galleryTransition = {
    started: performance.now(),
    direction: direction > 0 ? 1 : -1,
    initialOffset,
    duration: prefersReducedMotion.matches ? 1 : 580,
  };
  state.galleryDrag.offset = 0;
}

function changeDestination(direction) {
  if (performance.now() - state.transitionStarted < state.transitionDuration) return;
  state.oldIndex = state.index;
  state.oldParticles = state.particles;
  state.index = positiveModulo(state.index + direction, destinations.length);
  state.transitionStarted = performance.now();
  state.particles = createParticles(state.index, !prefersReducedMotion.matches);
  updateCopy();
}

function updateParticles(particles, now, frameScale) {
  const strands = particles.strands || [];
  const previousAngles = strands.map((strand) => strand.angle);

  for (let index = 0; index < strands.length; index += 1) {
    const strand = strands[index];
    if (prefersReducedMotion.matches) {
      strand.angle = 0;
      strand.velocity = 0;
      continue;
    }
    const left = previousAngles[Math.max(0, index - 1)];
    const right = previousAngles[Math.min(strands.length - 1, index + 1)];
    const coupling = ((left + right) * 0.5 - strand.angle) * 0.0045;
    const ambient = state.drift ? Math.sin(now * 0.00085 + strand.phase) * 0.000035 : 0;
    const acceleration = -strand.angle * 0.012 + coupling + ambient;
    strand.velocity += acceleration * frameScale;
    strand.velocity *= Math.pow(0.984, frameScale);
    strand.angle += strand.velocity * frameScale;
    strand.angle = Math.max(-0.52, Math.min(0.52, strand.angle));
  }

  for (const particle of particles) {
    const ripple = particle.strand.velocity * 2.8 * Math.sin(particle.progress * Math.PI);
    const localAngle = particle.strand.angle * (0.3 + particle.progress * 0.7) + ripple;
    particle.x = particle.baseX + Math.sin(localAngle) * particle.distance;
    particle.y = particle.strand.anchorY + Math.cos(localAngle) * particle.distance;
  }
}

function getInteractiveParticleGroups() {
  return state.view === "gallery"
    ? state.galleryScenes.map((scene) => scene.particles)
    : [state.particles];
}

function applySweepImpulse(x, y, previousX, previousY, velocityX) {
  const groups = getInteractiveParticleGroups();
  if (prefersReducedMotion.matches || !groups.length) return;
  const sweepLeft = Math.min(x, previousX);
  const sweepRight = Math.max(x, previousX);
  const direction = Math.sign(velocityX) || (x >= previousX ? 1 : -1);
  const speed = Math.min(36, Math.abs(velocityX));

  groups.forEach((particles, groupIndex) => {
    for (let index = 0; index < (particles.strands || []).length; index += 1) {
      const strand = particles.strands[index];
      const verticalMin = strand.anchorY - 20;
      const verticalMax = strand.anchorY + strand.length + 20;
      if (Math.max(y, previousY) < verticalMin || Math.min(y, previousY) > verticalMax) continue;
      const distanceX = strand.baseX < sweepLeft
        ? sweepLeft - strand.baseX
        : strand.baseX > sweepRight
          ? strand.baseX - sweepRight
          : 0;
      if (distanceX >= state.radius) continue;
      const proximity = Math.pow(1 - distanceX / state.radius, 1.6);
      const touchDepth = Math.max(0, Math.min(1, (y - strand.anchorY) / strand.length));
      const impulse = (0.004 + speed * 0.0009) * (state.strength / 72) * proximity * (0.65 + touchDepth * 0.35);
      strand.velocity += direction * impulse;
      const crossed = strand.baseX >= sweepLeft && strand.baseX <= sweepRight;
      if (crossed && speed > 0.3) playChime(groupIndex * 7 + index, speed / 36);
    }
  });
}

function drawParticles(particles, alpha, offsetX = 0, fontScale = 1) {
  context.save();
  context.globalAlpha = alpha;
  context.fillStyle = "#252019";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.font = `${state.glyphSize * fontScale}px ui-monospace, SFMono-Regular, Menlo, monospace`;
  for (const particle of particles) {
    context.fillText(particle.glyph, particle.x + offsetX, particle.y);
  }
  context.restore();
}

function drawRoof(index, alpha, offsetX = 0, layoutOverride = null) {
  const image = roofImages[index];
  if (!image.complete || !image.naturalWidth) return;
  const layout = layoutOverride || getSceneLayout(destinations[index], index);
  context.save();
  context.globalAlpha = alpha;
  context.shadowColor = "rgba(74, 55, 35, 0.2)";
  context.shadowBlur = 18;
  context.shadowOffsetX = 34;
  context.shadowOffsetY = 24;
  context.drawImage(
    image,
    layout.centerX - layout.roofWidth / 2 + offsetX,
    layout.roofY,
    layout.roofWidth,
    layout.roofHeight,
  );
  context.restore();
}

function getGalleryMotion(now) {
  if (!state.galleryTransition) {
    return { offset: state.galleryDrag.offset, progress: 0, direction: 0 };
  }
  const transition = state.galleryTransition;
  const progress = Math.min(1, (now - transition.started) / transition.duration);
  const eased = 1 - Math.pow(1 - progress, 3);
  const targetOffset = -transition.direction * getGallerySpacing();
  return {
    offset: transition.initialOffset + (targetOffset - transition.initialOffset) * eased,
    progress: eased,
    rawProgress: progress,
    direction: transition.direction,
  };
}

function renderGallery(now, frameScale) {
  const motion = getGalleryMotion(now);
  state.galleryScenes.forEach((scene) => updateParticles(scene.particles, now, frameScale));
  const scenes = [...state.galleryScenes].sort((a, b) => Number(a.layout.active) - Number(b.layout.active));

  const drawScene = (scene, extraOffset = 0) => {
    let renderScale = 1;
    let alpha = scene.layout.alpha;
    let glyphScale = scene.layout.glyphScale;
    if (state.galleryTransition) {
      if (scene.layout.relative === 0) {
        renderScale = 1 + (0.55 - 1) * motion.progress;
        alpha = 1 + (0.68 - 1) * motion.progress;
        glyphScale = 1 + (0.72 - 1) * motion.progress;
      } else if (scene.layout.relative === motion.direction) {
        renderScale = 1 + (1.8 - 1) * motion.progress;
        alpha = 0.68 + (1 - 0.68) * motion.progress;
        glyphScale = 0.72 + (1 - 0.72) * motion.progress;
      }
    }

    const trackOffset = motion.offset + extraOffset;
    context.save();
    context.translate(trackOffset, 0);
    context.translate(scene.layout.centerX, scene.layout.roofY);
    context.scale(renderScale, renderScale);
    context.translate(-scene.layout.centerX, -scene.layout.roofY);
    drawParticles(scene.particles, alpha, 0, glyphScale / renderScale);
    drawRoof(scene.index, alpha, 0, scene.layout);
    context.restore();
  };

  scenes.forEach((scene) => drawScene(scene));
  if (state.galleryTransition) {
    const wrappingRelative = motion.direction > 0 ? -1 : 1;
    const wrappingScene = state.galleryScenes.find((scene) => scene.layout.relative === wrappingRelative);
    if (wrappingScene) drawScene(wrappingScene, motion.direction * getGallerySpacing() * 3);
  }

  if (state.galleryTransition && motion.rawProgress >= 1) {
    state.index = positiveModulo(state.index + state.galleryTransition.direction, destinations.length);
    state.galleryTransition = null;
    buildGalleryScenes();
    updateCopy();
  }
}

function render(now) {
  const elapsed = Math.min(32, now - state.lastFrame);
  const frameScale = Math.max(0.4, elapsed / (1000 / 60));
  state.lastFrame = now;
  context.clearRect(0, 0, state.width, state.height);

  if (state.view === "gallery") {
    renderGallery(now, frameScale);
    state.pointer.vx *= 0.88;
    state.pointer.vy *= 0.88;
    requestAnimationFrame(render);
    return;
  }

  updateParticles(state.particles, now, frameScale);
  const transitionProgress = state.transitionStarted
    ? Math.min(1, (now - state.transitionStarted) / state.transitionDuration)
    : 1;
  const eased = 1 - Math.pow(1 - transitionProgress, 3);

  if (state.oldParticles.length && transitionProgress < 1 && !prefersReducedMotion.matches) {
    updateParticles(state.oldParticles, now, frameScale, false);
    drawParticles(state.oldParticles, 1 - eased, -eased * state.width * 0.08);
    drawRoof(state.oldIndex, 1 - eased, -eased * state.width * 0.08);
    drawParticles(state.particles, eased, (1 - eased) * state.width * 0.08);
    drawRoof(state.index, eased, (1 - eased) * state.width * 0.08);
  } else {
    state.oldParticles = [];
    drawParticles(state.particles, 1);
    drawRoof(state.index, 1);
  }

  state.pointer.vx *= 0.88;
  state.pointer.vy *= 0.88;
  requestAnimationFrame(render);
}

function updatePointer(event) {
  const rect = canvas.getBoundingClientRect();
  const now = performance.now();
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;
  if (state.view === "gallery" && state.galleryDrag.active && !state.galleryTransition) {
    const offset = event.clientX - state.galleryDrag.startX;
    const limit = getGallerySpacing() * 0.68;
    state.galleryDrag.offset = Math.max(-limit, Math.min(limit, offset));
    if (Math.abs(offset) > 4) state.galleryDrag.moved = true;
  }
  if (state.pointer.lastTime) {
    const multiplier = Math.min(2, 16 / Math.max(8, now - state.pointer.lastTime));
    state.pointer.vx = (x - state.pointer.x) * multiplier;
    state.pointer.vy = (y - state.pointer.y) * multiplier;
    const trackOffset = state.view === "gallery" ? state.galleryDrag.offset : 0;
    applySweepImpulse(
      x - trackOffset,
      y,
      state.pointer.x - trackOffset,
      state.pointer.y,
      state.pointer.vx,
    );
  }
  Object.assign(state.pointer, { x, y, active: true, lastTime: now });
}

function finishGalleryDrag(event) {
  if (state.view !== "gallery" || !state.galleryDrag.active) return;
  const { offset, moved } = state.galleryDrag;
  const spacing = getGallerySpacing();
  state.galleryDrag.active = false;
  elements.experience.classList.remove("is-dragging");
  canvas.releasePointerCapture?.(event.pointerId);

  if (Math.abs(offset) >= spacing * 0.16) {
    startGallerySelection(offset < 0 ? 1 : -1, offset);
    return;
  }

  state.galleryDrag.offset = 0;
  if (moved) return;
  const rect = canvas.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const center = state.width * 0.5;
  if (x < center - spacing * 0.25) {
    startGallerySelection(-1);
  } else if (x > center + spacing * 0.25) {
    startGallerySelection(1);
  } else {
    showDetail(state.index);
  }
}

function resetField() {
  state.pointer.active = false;
  getInteractiveParticleGroups().forEach((particles) => {
    for (const strand of particles.strands || []) {
      strand.angle = 0;
      strand.velocity = 0;
    }
  });
}

function toggleConfiguration(open) {
  const shouldOpen = open ?? elements.config.getAttribute("aria-hidden") === "true";
  elements.config.setAttribute("aria-hidden", String(!shouldOpen));
  elements.configButton.setAttribute("aria-expanded", String(shouldOpen));
}

canvas.addEventListener("pointermove", updatePointer, { passive: true });
canvas.addEventListener("pointerdown", (event) => {
  if (!audio.userMuted) {
    setSoundEnabled(true);
    void ensureAudio();
  }
  canvas.setPointerCapture?.(event.pointerId);
  if (state.view === "gallery" && !state.galleryTransition) {
    state.galleryDrag.active = true;
    state.galleryDrag.startX = event.clientX;
    state.galleryDrag.offset = 0;
    state.galleryDrag.moved = false;
    elements.experience.classList.add("is-dragging");
  }
  updatePointer(event);
});
canvas.addEventListener("pointerup", finishGalleryDrag);
canvas.addEventListener("pointercancel", finishGalleryDrag);
canvas.addEventListener("pointerleave", () => {
  if (!state.galleryDrag.active && !matchMedia("(pointer: coarse)").matches) {
    state.pointer.active = false;
    state.pointer.lastTime = 0;
  }
});
document.querySelectorAll("[data-next]").forEach((button) => button.addEventListener("click", () => changeDestination(1)));
document.querySelectorAll("[data-previous]").forEach((button) => button.addEventListener("click", () => changeDestination(-1)));
document.querySelectorAll("[data-home]").forEach((button) => button.addEventListener("click", () => {
  showDetail(0);
  resetField();
}));
elements.destinationsNav.addEventListener("click", showGallery);
elements.configButton.addEventListener("click", () => toggleConfiguration());
elements.soundButton.addEventListener("click", () => {
  if (audio.enabled) {
    audio.userMuted = true;
    setSoundEnabled(false);
    return;
  }
  audio.userMuted = false;
  setSoundEnabled(true);
  void ensureAudio().then((ready) => {
    if (ready) playChime(2, 0.45, true);
  });
});
document.querySelector("[data-close-config]").addEventListener("click", () => toggleConfiguration(false));
document.querySelector("[data-reset]").addEventListener("click", resetField);
document.querySelector("[data-about]").addEventListener("click", () => elements.about.showModal());
document.querySelector("[data-close-about]").addEventListener("click", () => elements.about.close());
document.querySelector("[data-dialog-next]").addEventListener("click", () => {
  elements.about.close();
  changeDestination(1);
});
elements.about.addEventListener("click", (event) => {
  if (event.target === elements.about) elements.about.close();
});

for (const [inputSelector, outputSelector, key] of [
  ["[data-strength]", "[data-strength-output]", "strength"],
  ["[data-radius]", "[data-radius-output]", "radius"],
  ["[data-size]", "[data-size-output]", "glyphSize"],
]) {
  const input = document.querySelector(inputSelector);
  const output = document.querySelector(outputSelector);
  input.addEventListener("input", () => {
    state[key] = Number(input.value);
    output.value = input.value;
    output.textContent = input.value;
  });
}
document.querySelector("[data-drift]").addEventListener("change", (event) => {
  state.drift = event.target.checked;
});

window.addEventListener("keydown", (event) => {
  if (event.key === "ArrowLeft") {
    if (state.view === "gallery") startGallerySelection(-1);
    else changeDestination(-1);
  }
  if (event.key === "ArrowRight") {
    if (state.view === "gallery") startGallerySelection(1);
    else changeDestination(1);
  }
  if (event.key === "Escape") toggleConfiguration(false);
});
window.addEventListener("resize", resizeCanvas, { passive: true });
prefersReducedMotion.addEventListener("change", resetField);
updateSoundButton();
updateViewState();

Promise.all(roofImages.map((image) => image.decode().catch(() => null))).finally(() => {
  updateCopy();
  resizeCanvas();
  requestAnimationFrame(render);
});
