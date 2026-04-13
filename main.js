import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';

// Renderer
const canvas = document.getElementById('canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;

// Scene
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x1a1a1a);

// Camera
const camera = new THREE.PerspectiveCamera(32, window.innerWidth / window.innerHeight, 0.01, 100);
camera.position.set(0, 0.6, 0.4);

// Orbit Controls
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.enabled = false;

// Keyframes
const keyframes = [
  {
    position: new THREE.Vector3(0, 0.6, 0.4),
    target: new THREE.Vector3(0, 0, 0),
  },
  {
    position: new THREE.Vector3(-0.2855332714555456, 0.27816541412590506, 0.17844597255777245),
    target: new THREE.Vector3(-0.23337623250776215, 0.0014733157151845273, -0.0013686075396122704),
  },
  {
    position: new THREE.Vector3(-0.2855332714555456, 0.27816541412590506, 0.17844597255777245),
    target: new THREE.Vector3(-0.23337623250776215, 0.0014733157151845273, -0.0013686075396122704),
  },
  {
    position: new THREE.Vector3(-0.40696825285953064, 0.12304425942983663, -0.0016987344669300037),
    target: new THREE.Vector3(-0.2138427387338746, 0.04019796991774147, 0.011453264682143749),
  },
  {
    position: new THREE.Vector3(-0.40696825285953064, 0.12304425942983663, -0.0016987344669300037),
    target: new THREE.Vector3(-0.2138427387338746, 0.04019796991774147, 0.011453264682143749),
  },
  {
    position: new THREE.Vector3(0.012945999747656365, 0.18894317569432414, 0.0931529048563107),
    target: new THREE.Vector3(0.01659720242810494, 0.1815280134799472, 0.09026751189350442),
  },
  {
    position: new THREE.Vector3(0.012945999747656365, 0.18894317569432414, 0.0931529048563107),
    target: new THREE.Vector3(0.01659720242810494, 0.1815280134799472, 0.09026751189350442),
  },
];

// Temporary vectors for lerping
const tempPos = new THREE.Vector3();
const tempTarget = new THREE.Vector3();

// Lights
const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
scene.add(ambientLight);

const dirLight = new THREE.DirectionalLight(0xffffff, 1.0);
dirLight.position.set(5, 8, 5);
scene.add(dirLight);

const light1 = new THREE.PointLight(0xffffff, 500, 100);
light1.position.set(8, 8, -8);
scene.add(light1);

const light2 = new THREE.PointLight(0xffffff, 120, 10);
light2.position.set(-3, 3, 2);
scene.add(light2);

const fillLight = new THREE.DirectionalLight(0xffffff, 0.3);
fillLight.position.set(-3, -2, -4);
scene.add(fillLight);

// Draco Loader
const dracoLoader = new DRACOLoader();
dracoLoader.setDecoderPath('https://cdn.jsdelivr.net/npm/three@0.168.0/examples/jsm/libs/draco/');

// GLTF Loader
const gltfLoader = new GLTFLoader();
gltfLoader.setDRACOLoader(dracoLoader);

// Load the keyboard model
gltfLoader.load(
  'EasyTouch 1300 - modified.glb',
  (gltf) => {
    const model = gltf.scene;

    model.traverse((child) => {
      if (child.isMesh) {
        child.material.emissiveIntensity = 1;
      }
    });

    // Center the model
    const box = new THREE.Box3().setFromObject(model);
    const center = box.getCenter(new THREE.Vector3());
    model.position.sub(center);

    scene.add(model);

    controls.target.set(0, 0, 0);
  },
  (progress) => {
    if (progress.total) {
      console.log(`Loading: ${Math.round((progress.loaded / progress.total) * 100)}%`);
    }
  },
  (error) => {
    console.error('Error loading model:', error);
  }
);

// ─── Scroll: camera animation ───
function updateCameraFromScroll() {
  const scrollY = window.scrollY;
  const maxScroll = document.body.scrollHeight - window.innerHeight;
  const progress = Math.min(Math.max(scrollY / maxScroll, 0), 1);

  const segments = keyframes.length - 1;
  const scaled = progress * segments;
  const index = Math.min(Math.floor(scaled), segments - 1);
  const t = scaled - index;

  const from = keyframes[index];
  const to = keyframes[index + 1];

  const smooth = t * t * (3 - 2 * t);

  tempPos.lerpVectors(from.position, to.position, smooth);
  tempTarget.lerpVectors(from.target, to.target, smooth);

  camera.position.copy(tempPos);
  controls.target.copy(tempTarget);
  controls.update();
}

// ─── Scroll: text section reveals ───
const sections = document.querySelectorAll('.section');

function updateTextSections() {
  sections.forEach((section) => {
    const rect = section.getBoundingClientRect();
    const inView = rect.top < window.innerHeight * 0.75 && rect.bottom > window.innerHeight * 0.2;

    if (inView) {
      section.classList.add('visible');
    } else {
      section.classList.remove('visible');
    }
  });
}

window.addEventListener('scroll', () => {
  updateCameraFromScroll();
  updateTextSections();
});

// Trigger on load for the hero section
updateTextSections();

// Resize
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// Render loop
function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
}
animate();