import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

// 1. SAHNE VE KURULUM
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0b0f19);

const sizes = {
  width: window.innerWidth,
  height: window.innerHeight
};

// 2. KAMERA VE RENDERER
const camera = new THREE.PerspectiveCamera(45, sizes.width / sizes.height, 0.1, 100);
camera.position.set(0, 3, 7);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(sizes.width, sizes.height);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.2;
document.body.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.target.set(0, 1, 0);

// 3. IŞIKLANDIRMA
const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
scene.add(ambientLight);

const dirLight = new THREE.DirectionalLight(0xffffff, 2);
dirLight.position.set(5, 10, 5);
dirLight.castShadow = true;
dirLight.shadow.mapSize.width = 2048;
dirLight.shadow.mapSize.height = 2048;
scene.add(dirLight);

// Zemin
const floorGeo = new THREE.PlaneGeometry(15, 15);
const floorMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 });
const floor = new THREE.Mesh(floorGeo, floorMat);
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
scene.add(floor);

// 4. ANIMASYON MIXER VE GLTF MODEL YÜKLEME
let mixer = null;
const loadingOverlay = document.getElementById('loading-overlay');
const loadingText = document.getElementById('loading-text');

const gltfLoader = new GLTFLoader();

// Three.js resmi animasyonlu örnek modeli (Soldier / Asker)
const modelUrl = 'https://threejs.org/examples/models/gltf/Soldier.glb';

gltfLoader.load(
  modelUrl,
  (gltf) => {
    const model = gltf.scene;
    model.position.set(0, 0, 0);
    model.scale.set(1.5, 1.5, 1.5);

    model.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });

    scene.add(model);

    // AnimationMixer Tanımlama ve İlk Animasyonu Oynatma
    mixer = new THREE.AnimationMixer(model);
    
    // Modelin barındırdığı animasyon kliplerini kontrol etme
    console.log('Mevcut Animasyonlar:', gltf.animations);

    if (gltf.animations && gltf.animations.length > 0) {
      // Örn. 0: Idle (Bekleme), 1: Run (Koşma), 2: Walk (Yürüme)
      const action = mixer.clipAction(gltf.animations[1]); // Koşma animasyonu
      action.play();
    }

    // Yükleme ekranını kaldır
    loadingOverlay.style.opacity = '0';
    setTimeout(() => loadingOverlay.remove(), 500);
  },
  (progress) => {
    if (progress.lengthComputable) {
      const percent = Math.round((progress.loaded / progress.total) * 100);
      loadingText.textContent = `Animasyonlu Model Yükleniyor... %${percent}`;
    }
  },
  (error) => {
    console.error('Model yüklenirken hata oluştu:', error);
    loadingText.textContent = 'Model yüklenemedi!';
  }
);

// 5. RESPONSIVE HESAPLAMA
window.addEventListener('resize', () => {
  sizes.width = window.innerWidth;
  sizes.height = window.innerHeight;

  camera.aspect = sizes.width / sizes.height;
  camera.updateProjectionMatrix();

  renderer.setSize(sizes.width, sizes.height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});

// 6. ANİMASYON DÖNGÜSÜ (MIXER UPDATE)
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const delta = clock.getDelta();

  // Animasyon yöneticisini her karede güncelleme
  if (mixer) {
    mixer.update(delta);
  }

  controls.update();
  renderer.render(scene, camera);
}

animate();
