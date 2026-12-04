import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

// 1. SAHNE VE KURULUM
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x030712);

const sizes = {
  width: window.innerWidth,
  height: window.innerHeight
};

// 2. KAMERA VE RENDERER
const camera = new THREE.PerspectiveCamera(50, sizes.width / sizes.height, 0.1, 100);
camera.position.set(0, 4, 6);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(sizes.width, sizes.height);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
document.body.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;

// 3. PARÇACIK SİSTEMİ OLUŞTURMA (KOZMİK GALAKSİ)
const particleCount = 15000;
const geometry = new THREE.BufferGeometry();

const positions = new Float32Array(particleCount * 3);
const colors = new Float32Array(particleCount * 3);

const colorInside = new THREE.Color(0x38bdf8); // İç kısım açık mavi
const colorOutside = new THREE.Color(0xf43f5e); // Dış kısım pembe/kırmızı

for (let i = 0; i < particleCount; i++) {
  const i3 = i * 3;

  // Pozisyon (Spiral Galaksi Dağılımı)
  const radius = Math.random() * 4;
  const spinAngle = radius * 1.5;
  const branchAngle = ((i % 3) / 3) * Math.PI * 2;

  const randomX = Math.pow(Math.random(), 3) * (Math.random() < 0.5 ? 1 : -1) * 0.5;
  const randomY = Math.pow(Math.random(), 3) * (Math.random() < 0.5 ? 1 : -1) * 0.5;
  const randomZ = Math.pow(Math.random(), 3) * (Math.random() < 0.5 ? 1 : -1) * 0.5;

  positions[i3] = Math.cos(branchAngle + spinAngle) * radius + randomX;
  positions[i3 + 1] = randomY;
  positions[i3 + 2] = Math.sin(branchAngle + spinAngle) * radius + randomZ;

  // Renk Geçişleri
  const mixedColor = colorInside.clone();
  mixedColor.lerp(colorOutside, radius / 4);

  colors[i3] = mixedColor.r;
  colors[i3 + 1] = mixedColor.g;
  colors[i3 + 2] = mixedColor.b;
}

geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

// Parçacık Materyali
const material = new THREE.PointsMaterial({
  size: 0.03,
  sizeAttenuation: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
  vertexColors: true
});

const particleSystem = new THREE.Points(geometry, material);
scene.add(particleSystem);

// 4. RESPONSIVE HESAPLAMA
window.addEventListener('resize', () => {
  sizes.width = window.innerWidth;
  sizes.height = window.innerHeight;

  camera.aspect = sizes.width / sizes.height;
  camera.updateProjectionMatrix();

  renderer.setSize(sizes.width, sizes.height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});

// 5. ANİMASYON DÖNGÜSÜ
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const elapsedTime = clock.getElapsedTime();

  // Galaksi sistemini yavaşça döndürme
  particleSystem.rotation.y = elapsedTime * 0.1;

  controls.update();
  renderer.render(scene, camera);
}

animate();
