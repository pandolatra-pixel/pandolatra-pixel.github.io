
import * as THREE from "three";

import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { RGBShiftShader } from "three/addons/shaders/RGBShiftShader.js";

const canvas = document.querySelector("#cyber-scene");

if (!canvas) {
  throw new Error("Canvas #cyber-scene não encontrado.");
}

const reducedMotion = matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;

const mobile = matchMedia("(max-width: 760px)").matches;

const scene = new THREE.Scene();

scene.background = new THREE.Color("#03030c");
scene.fog = new THREE.FogExp2("#03030c", 0.012);

const camera = new THREE.PerspectiveCamera(
  55,
  innerWidth / innerHeight,
  0.1,
  300
);

camera.position.set(0, 0, 15);

const clock = new THREE.Clock();

const pointer = new THREE.Vector2();
const targetPointer = new THREE.Vector2();

const raycaster = new THREE.Raycaster();

const world = new THREE.Group();

scene.add(world);

const interactiveObjects = [];

let renderer;
let composer;

let animationId;
let disposed = false;

let stars;
let galaxy;
let reactor;
let tunnels;
let structures;
let grid;
let energyLines;

function random(min, max) {
  return min + Math.random() * (max - min);
}

/* --------------------------------------------------
   RENDERER
-------------------------------------------------- */

function createRenderer() {
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: false,
      antialias: !mobile,
      powerPreference: "high-performance"
    });

    renderer.setPixelRatio(
      Math.min(devicePixelRatio, mobile ? 1.25 : 1.8)
    );

    renderer.setSize(innerWidth, innerHeight);

    renderer.outputColorSpace = THREE.SRGBColorSpace;

    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;

    composer = new EffectComposer(renderer);

    composer.addPass(new RenderPass(scene, camera));

    const bloom = new UnrealBloomPass(
      new THREE.Vector2(innerWidth, innerHeight),
      mobile ? 0.75 : 1.15,
      0.55,
      0.12
    );

    composer.addPass(bloom);

    const rgbShift = new ShaderPass(RGBShiftShader);

    rgbShift.uniforms.amount.value = 0.00035;

    composer.addPass(rgbShift);

    return true;

  } catch (error) {
    console.warn(
      "Pós-processamento indisponível:",
      error
    );

    try {
      if (!renderer) {
        renderer = new THREE.WebGLRenderer({
          canvas,
          alpha: false,
          antialias: false
        });
      }

      renderer.setPixelRatio(
        Math.min(devicePixelRatio, 1.25)
      );

      renderer.setSize(innerWidth, innerHeight);

      renderer.outputColorSpace = THREE.SRGBColorSpace;

      composer = null;

      return true;

    } catch (fallbackError) {
      console.error(
        "WebGL indisponível:",
        fallbackError
      );

      return false;
    }
  }
}

/* --------------------------------------------------
   LIGHTING
-------------------------------------------------- */

function addLights() {
  scene.add(
    new THREE.AmbientLight(0x4c5aff, 1.5)
  );

  const cyan = new THREE.PointLight(
    0x00eaff,
    100,
    35
  );

  cyan.position.set(-5, 3, 5);
  scene.add(cyan);

  const pink = new THREE.PointLight(
    0xff008c,
    120,
    35
  );

  pink.position.set(5, -2, 3);
  scene.add(pink);

  const violet = new THREE.PointLight(
    0x6b35ff,
    100,
    30
  );

  violet.position.set(0, 5, -8);
  scene.add(violet);
}

/* --------------------------------------------------
   STARFIELD
-------------------------------------------------- */

function createStarfield() {
  const count = mobile ? 1800 : 4200;

  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);

  const palette = [
    new THREE.Color("#00f5ff"),
    new THREE.Color("#ff00a8"),
    new THREE.Color("#8b5cf6"),
    new THREE.Color("#ffffff")
  ];

  for (let i = 0; i < count; i++) {
    const radius = random(8, 90);

    const theta = random(0, Math.PI * 2);
    const phi = Math.acos(random(-1, 1));

    positions[i * 3] =
      radius * Math.sin(phi) * Math.cos(theta);

    positions[i * 3 + 1] =
      radius * Math.sin(phi) * Math.sin(theta);

    positions[i * 3 + 2] =
      radius * Math.cos(phi);

    const color =
      palette[Math.floor(Math.random() * palette.length)];

    colors[i * 3] = color.r;
    colors[i * 3 + 1] = color.g;
    colors[i * 3 + 2] = color.b;
  }

  const geometry = new THREE.BufferGeometry();

  geometry.setAttribute(
    "position",
    new THREE.BufferAttribute(positions, 3)
  );

  geometry.setAttribute(
    "color",
    new THREE.BufferAttribute(colors, 3)
  );

  const material = new THREE.PointsMaterial({
    size: 0.075,
    vertexColors: true,
    transparent: true,
    opacity: 0.9,
    sizeAttenuation: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });

  const object = new THREE.Points(
    geometry,
    material
  );

  scene.add(object);

  return object;
}

/* --------------------------------------------------
   GALAXY
-------------------------------------------------- */

function createGalaxy() {
  const group = new THREE.Group();

  const count = mobile ? 1800 : 4200;

  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);

  const colorA = new THREE.Color("#00eaff");
  const colorB = new THREE.Color("#ff008c");
  const colorC = new THREE.Color("#8b5cf6");

  for (let i = 0; i < count; i++) {
    const arm = i % 5;

    const radius = Math.pow(Math.random(), 0.55) * 7;

    const spin = radius * 1.1;

    const angle =
      arm * (Math.PI * 2 / 5) +
      spin +
      random(-0.35, 0.35);

    positions[i * 3] =
      Math.cos(angle) * radius +
      random(-0.25, 0.25);

    positions[i * 3 + 1] =
      random(-0.45, 0.45) *
      (1 - radius / 9);

    positions[i * 3 + 2] =
      Math.sin(angle) * radius +
      random(-0.25, 0.25);

    const color = colorA.clone().lerp(
      Math.random() > 0.5 ? colorB : colorC,
      radius / 8
    );

    colors[i * 3] = color.r;
    colors[i * 3 + 1] = color.g;
    colors[i * 3 + 2] = color.b;
  }

  const geometry = new THREE.BufferGeometry();

  geometry.setAttribute(
    "position",
    new THREE.BufferAttribute(positions, 3)
  );

  geometry.setAttribute(
    "color",
    new THREE.BufferAttribute(colors, 3)
  );

  const material = new THREE.PointsMaterial({
    size: mobile ? 0.045 : 0.06,
    vertexColors: true,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });

  const object = new THREE.Points(
    geometry,
    material
  );

  object.rotation.x = 0.55;
  object.position.set(0, 0, -3);

  group.add(object);
  world.add(group);

  return group;
}

/* --------------------------------------------------
   REACTOR
-------------------------------------------------- */

function createReactor() {
  const group = new THREE.Group();

  const core = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.65, 4),

    new THREE.MeshPhysicalMaterial({
      color: "#071b38",
      emissive: "#007dff",
      emissiveIntensity: 1.5,
      metalness: 0.85,
      roughness: 0.15,
      clearcoat: 1
    })
  );

  group.add(core);

  const wire = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.85, 2),

    new THREE.MeshBasicMaterial({
      color: "#00f5ff",
      wireframe: true,
      transparent: true,
      opacity: 0.45
    })
  );

  group.add(wire);

  const inner = new THREE.Mesh(
    new THREE.SphereGeometry(0.85, 48, 48),

    new THREE.MeshBasicMaterial({
      color: "#ff00a8",
      transparent: true,
      opacity: 0.15
    })
  );

  group.add(inner);

  const ringColors = [
    "#00f5ff",
    "#ff00a8",
    "#8b5cf6"
  ];

  for (let i = 0; i < 5; i++) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(
        2.3 + i * 0.13,
        0.012,
        8,
        180
      ),

      new THREE.MeshBasicMaterial({
        color: ringColors[i % ringColors.length],
        transparent: true,
        opacity: 0.8
      })
    );

    ring.rotation.set(
      random(-1, 1),
      random(-1, 1),
      random(-1, 1)
    );

    group.add(ring);
  }

  const satelliteGeometry =
    new THREE.SphereGeometry(0.075, 16, 16);

  for (let i = 0; i < 12; i++) {
    const satellite = new THREE.Mesh(
      satelliteGeometry,

      new THREE.MeshBasicMaterial({
        color: i % 2 ? "#ff00a8" : "#00f5ff"
      })
    );

    const angle = (i / 12) * Math.PI * 2;

    satellite.position.set(
      Math.cos(angle) * 3.2,
      Math.sin(angle * 2) * 0.7,
      Math.sin(angle) * 3.2
    );

    group.add(satellite);
  }

  group.position.set(3.1, 0.1, -2.2);

  group.scale.setScalar(mobile ? 0.78 : 1);

  world.add(group);

  interactiveObjects.push(core, wire);

  return group;
}

/* --------------------------------------------------
   DIMENSIONAL TUNNEL
-------------------------------------------------- */

function createEnergyTunnels() {
  const group = new THREE.Group();

  for (let i = 0; i < 24; i++) {
    const radius = 3 + i * 0.34;

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(
        radius,
        0.008,
        4,
        120
      ),

      new THREE.MeshBasicMaterial({
        color: i % 2 ? "#00eaff" : "#ff00a8",
        transparent: true,
        opacity: 0.24 - i * 0.006,
        blending: THREE.AdditiveBlending
      })
    );

    ring.position.z = -8 - i * 1.1;
    ring.rotation.z = i * 0.08;

    group.add(ring);
  }

  scene.add(group);

  return group;
}

/* --------------------------------------------------
   DIGITAL GRID
-------------------------------------------------- */

function createDigitalGrid() {
  const object = new THREE.GridHelper(
    180,
    90,
    0x00eaff,
    0x263a77
  );

  object.position.y = -5.5;
  object.position.z = -8;

  object.material.transparent = true;
  object.material.opacity = 0.23;

  scene.add(object);

  return object;
}

/* --------------------------------------------------
   FLOATING GEOMETRIES
-------------------------------------------------- */

function createFloatingStructures() {
  const group = new THREE.Group();

  const geometries = [
    new THREE.OctahedronGeometry(0.7, 0),
    new THREE.TetrahedronGeometry(0.65, 0),
    new THREE.IcosahedronGeometry(0.55, 1),
    new THREE.TorusKnotGeometry(0.4, 0.08, 80, 8)
  ];

  for (let i = 0; i < 28; i++) {
    const geometry =
      geometries[i % geometries.length];

    const mesh = new THREE.Mesh(
      geometry,

      new THREE.MeshBasicMaterial({
        color: i % 2 ? "#00eaff" : "#ff00a8",
        wireframe: true,
        transparent: true,
        opacity: random(0.15, 0.55)
      })
    );

    mesh.position.set(
      random(-13, 13),
      random(-8, 8),
      random(-15, 5)
    );

    mesh.rotation.set(
      random(0, Math.PI),
      random(0, Math.PI),
      random(0, Math.PI)
    );

    mesh.userData.speed = random(0.001, 0.008);

    group.add(mesh);
  }

  scene.add(group);

  return group;
}

/* --------------------------------------------------
   ENERGY LINES
-------------------------------------------------- */

function createEnergyLines() {
  const group = new THREE.Group();

  for (let i = 0; i < 80; i++) {
    const points = [
      new THREE.Vector3(
        random(-16, 16),
        random(-9, 9),
        random(-25, 5)
      ),

      new THREE.Vector3(
        random(-16, 16),
        random(-9, 9),
        random(-25, 5)
      )
    ];

    const geometry =
      new THREE.BufferGeometry().setFromPoints(points);

    const line = new THREE.Line(
      geometry,

      new THREE.LineBasicMaterial({
        color: i % 2 ? "#00f5ff" : "#ff00a8",
        transparent: true,
        opacity: random(0.08, 0.35),
        blending: THREE.AdditiveBlending
      })
    );

    group.add(line);
  }

  scene.add(group);

  return group;
}

/* --------------------------------------------------
   ATMOSPHERE
-------------------------------------------------- */

function createAtmosphere() {
  const geometry = new THREE.SphereGeometry(
    70,
    32,
    32
  );

  const material = new THREE.MeshBasicMaterial({
    color: "#080d30",
    side: THREE.BackSide,
    transparent: true,
    opacity: 0.18
  });

  const object = new THREE.Mesh(
    geometry,
    material
  );

  scene.add(object);

  return object;
}

/* --------------------------------------------------
   INTERACTION
-------------------------------------------------- */

function setupInteraction() {
  window.addEventListener(
    "pointermove",
    event => {
      targetPointer.x =
        (event.clientX / innerWidth) * 2 - 1;

      targetPointer.y =
        -(event.clientY / innerHeight) * 2 + 1;
    },
    { passive: true }
  );

  window.addEventListener("click", () => {
    raycaster.setFromCamera(targetPointer, camera);

    const hits = raycaster.intersectObjects(
      interactiveObjects
    );

    if (!hits.length) return;

    const object = hits[0].object;

    object.scale.setScalar(1.12);

    window.setTimeout(() => {
      if (!disposed) {
        object.scale.setScalar(1);
      }
    }, 180);
  });

  window.addEventListener(
    "scroll",
    () => {
      const maxScroll =
        document.documentElement.scrollHeight - innerHeight;

      const progress = maxScroll > 0
        ? scrollY / maxScroll
        : 0;

      world.rotation.y = progress * Math.PI * 0.7;
      world.position.y = -progress * 1.6;
    },
    { passive: true }
  );
}

/* --------------------------------------------------
   RESIZE
-------------------------------------------------- */

function resize() {
  if (!renderer) return;

  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();

  renderer.setSize(innerWidth, innerHeight);

  if (composer) {
    composer.setSize(innerWidth, innerHeight);
  }
}

/* --------------------------------------------------
   ANIMATION
-------------------------------------------------- */

function animate() {
  if (disposed || document.hidden) return;

  animationId = requestAnimationFrame(animate);

  const delta = Math.min(clock.getDelta(), 0.04);
  const time = clock.elapsedTime;

  pointer.lerp(targetPointer, 0.045);

  camera.position.x +=
    (pointer.x * 0.8 - camera.position.x) * 0.025;

  camera.position.y +=
    (pointer.y * 0.55 - camera.position.y) * 0.025;

  camera.lookAt(0, 0, -2);

  if (galaxy) {
    galaxy.rotation.y += delta * 0.035;
    galaxy.rotation.z += delta * 0.012;
  }

  if (stars) {
    stars.rotation.y += delta * 0.003;
  }

  if (reactor) {
    reactor.rotation.y += delta * 0.18;
    reactor.rotation.x += delta * 0.08;

    reactor.children.forEach((child, index) => {
      if (child.geometry?.type === "TorusGeometry") {
        child.rotation.z +=
          delta * (index % 2 ? 0.22 : -0.16);
      }
    });
  }

  if (structures) {
    structures.children.forEach(mesh => {
      mesh.rotation.x += mesh.userData.speed;
      mesh.rotation.y += mesh.userData.speed * 0.7;

      mesh.position.y +=
        Math.sin(time + mesh.id) * delta * 0.12;
    });
  }

  if (tunnels) {
    tunnels.rotation.z += delta * 0.012;
  }

  if (composer) {
    composer.render();
  } else {
    renderer.render(scene, camera);
  }
}

/* --------------------------------------------------
   INITIALIZATION
-------------------------------------------------- */

function initialize() {
  const available = createRenderer();

  if (!available) return;

  addLights();

  stars = createStarfield();
  galaxy = createGalaxy();
  reactor = createReactor();
  tunnels = createEnergyTunnels();
  grid = createDigitalGrid();
  structures = createFloatingStructures();
  energyLines = createEnergyLines();

  createAtmosphere();

  setupInteraction();

  window.addEventListener("resize", resize);

  document.addEventListener(
    "visibilitychange",
    () => {
      if (document.hidden) {
        cancelAnimationFrame(animationId);
      } else if (!reducedMotion) {
        clock.start();
        animate();
      }
    }
  );

  if (reducedMotion) {
    renderer.render(scene, camera);
  } else {
    animate();
  }

  window.addEventListener(
    "pagehide",
    () => {
      disposed = true;

      cancelAnimationFrame(animationId);

      renderer.dispose();
      composer?.dispose();

      scene.traverse(object => {
        object.geometry?.dispose();

        if (Array.isArray(object.material)) {
          object.material.forEach(material => material.dispose());
        } else {
          object.material?.dispose();
        }
      });
    },
    { once: true }
  );
}

initialize();
