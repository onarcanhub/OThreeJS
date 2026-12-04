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
camera.position.set(0, 5, 8);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(sizes.width, sizes.height);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
document.body.appendChild(renderer.domElement);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
// 3. IŞIKLANDIRMA
const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
scene.add(ambientLight);
const dirLight = new THREE.DirectionalLight(0x38bdf8, 2);
dirLight.position.set(5, 8, 5);
scene.add(dirLight);
// 4. ÖZEL BUFFERGEOMETRY OLUŞTURMA (Dinamik Izgara / Arazi)
const geometry = new THREE.BufferGeometry();
const segments = 40;
const size = 6;
const count = (segments + 1) * (segments + 1);
const positions = new Float32Array(count * 3);
const indices = [];
// Köşe Pozisyonlarının Oluşturulması
let index = 0;
for (let i = 0; i <= segments; i++) {
  const z = (i / segments) * size - size / 2;
  for (let j = 0; j <= segments; j++) {
    const x = (j / segments) * size - size / 2;
    positions[index * 3] = x;
    positions[index * 3 + 1] = 0; // Başlangıç yüksekliği
    positions[index * 3 + 2] = z;
    index++;
  }
}
// Üçgen İndekslerinin Oluşturulması
for (let i = 0; i < segments; i++) {
  for (let j = 0; j < segments; j++) {
    const a = i * (segments + 1) + j;
    const b = (i + 1) * (segments + 1) + j;
    const c = i * (segments + 1) + (j + 1);
    const d = (i + 1) * (segments + 1) + (j + 1);
    // İki üçgen (Bir kare yüzey)
    indices.push(a, b, c);
    indices.push(b, d, c);
  }
}
geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
geometry.setIndex(indices);
geometry.computeVertexNormals(); // Işıklandırma için normal hesaplama
// Materyal (Tel Kafes + Katı Görünüm)
const material = new THREE.MeshStandardMaterial({
  color: 0x6366f1,
  roughness: 0.3,
  metalness: 0.2,
  wireframe: false,
  side: THREE.DoubleSide
});
const customMesh = new THREE.Mesh(geometry, material);
scene.add(customMesh);
// 5. RESPONSIVE HESAPLAMA
window.addEventListener('resize', () => {
  sizes.width = window.innerWidth;
  sizes.height = window.innerHeight;
  camera.aspect = sizes.width / sizes.height;
  camera.updateProjectionMatrix();
  renderer.setSize(sizes.width, sizes.height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});
// 6. ANİMASYON DÖNGÜSÜ (KÖŞE NOKTALARINI MATEMATİKSEL OLARAK HAREKET ETTİRME)
const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const elapsedTime = clock.getElapsedTime();
  const positionAttribute = geometry.attributes.position;
  // Her köşenin Y (yükseklik) pozisyonunu sinüs dalgasıyla güncelleme
  for (let i = 0; i < positionAttribute.count; i++) {
    const x = positionAttribute.getX(i);
    const z = positionAttribute.getZ(i);
    const y = Math.sin(x + elapsedTime * 2) * Math.cos(z + elapsedTime * 2) * 0.4;
    positionAttribute.setY(i, y);
  }
  positionAttribute.needsUpdate = true; // GPU'ya değişiklikleri bildir
  geometry.computeVertexNormals(); // Işıkların dalgaya göre güncellenmesi
  customMesh.rotation.y = elapsedTime * 0.1;
  controls.update();
  renderer.render(scene, camera);
}
animate();
