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
camera.position.set(0, 2, 5);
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
// 3. IŞIKLANDIRMA
const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
scene.add(ambientLight);
const dirLight = new THREE.DirectionalLight(0xffffff, 2);
dirLight.position.set(5, 8, 5);
dirLight.castShadow = true;
dirLight.shadow.mapSize.width = 2048;
dirLight.shadow.mapSize.height = 2048;
scene.add(dirLight);
// Zemin
const floorGeo = new THREE.PlaneGeometry(10, 10);
const floorMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4 });
const floor = new THREE.Mesh(floorGeo, floorMat);
floor.rotation.x = -Math.PI / 2;
floor.position.y = -1;
floor.receiveShadow = true;
scene.add(floor);
// 4. GLTF LOADER İLE MODEL YÜKLEME
const loadingOverlay = document.getElementById('loading-overlay');
const loadingText = document.getElementById('loading-text');
const gltfLoader = new GLTFLoader();
// Örnek resmi Three.js Duck (Ördek) modelini yüklüyoruz
//const modelUrl = 'https://threejs.org/examples/models/gltf/Duck/glTF/Duck.gltf';
const modelUrl = 'https://threejs.org/examples/models/gltf/RobotExpressive/RobotExpressive.glb';
gltfLoader.load(
  modelUrl,
  (gltf) => {
    const model = gltf.scene;
    
    // Model boyut ve konum optimizasyonu
    model.position.set(0, -1, 0);
    model.scale.set(1.5, 1.5, 1.5);
    // Modeldeki tüm alt objelere gölge verme yetkisi ekleme
    model.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
    scene.add(model);
    // Yükleme ekranını kaldır
    loadingOverlay.style.opacity = '0';
    setTimeout(() => loadingOverlay.remove(), 500);
    console.log('Model başarıyla yüklendi:', gltf);
  },
  (progress) => {
    if (progress.lengthComputable) {
      const percent = Math.round((progress.loaded / progress.total) * 100);
      loadingText.textContent = `3D Model Yükleniyor... %${percent}`;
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
// 6. ANİMASYON DÖNGÜSÜ
function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
}
animate();

