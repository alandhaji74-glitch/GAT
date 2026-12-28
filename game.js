import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

// المشهد والكاميرا والمحرك
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);
scene.fog = new THREE.Fog(0x87ceeb, 65, 190);

const camera = new THREE.PerspectiveCamera(
  70, window.innerWidth / window.innerHeight, 0.1, 500
);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

// الإضاءة
const sunlight = new THREE.DirectionalLight(0xffffff, 2.2);
sunlight.position.set(35, 55, 25);
sunlight.castShadow = true;
scene.add(sunlight);
scene.add(new THREE.HemisphereLight(0xffffff, 0x9b805b, 1.5));

// الأرض الرملية
const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(220, 220),
  new THREE.MeshStandardMaterial({ color: 0xcbb486 })
);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

// الطرق
function createRoad(x, z, width, length) {
  const road = new THREE.Mesh(
    new THREE.PlaneGeometry(width, length),
    new THREE.MeshStandardMaterial({ color: 0x34383d, roughness: 1 })
  );
  road.rotation.x = -Math.PI / 2;
  road.position.set(x, 0.025, z);
  scene.add(road);
}
createRoad(0, 0, 15, 220);
createRoad(0, 0, 220, 15);

// خطوط متقطعة في منتصف الطرق
function createMark(x, z, width, length) {
  const mark = new THREE.Mesh(
    new THREE.PlaneGeometry(width, length),
    new THREE.MeshBasicMaterial({ color: 0xf5e7b5 })
  );
  mark.rotation.x = -Math.PI / 2;
  mark.position.set(x, 0.05, z);
  scene.add(mark);
}
for (let i = -100; i <= 100; i += 14) {
  createMark(0, i, 0.22, 6);
  createMark(i, 0, 6, 0.22);
}

// مبانٍ بألوان مستوحاة من العمارة الخليجية
function createBuilding(x, z, width, height, depth, color) {
  const building = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, depth),
    new THREE.MeshStandardMaterial({ color, roughness: 0.9 })
  );
  building.position.set(x, height / 2, z);
  building.castShadow = true;
  building.receiveShadow = true;
  scene.add(building);

  // نوافذ بسيطة على الواجهة الأمامية
  const windowMaterial = new THREE.MeshStandardMaterial({
    color: 0x426477, metalness: 0.15, roughness: 0.35
  });
  const rows = Math.max(1, Math.floor(height / 4));
  for (let row = 0; row < rows; row++) {
    for (let col = -1; col <= 1; col++) {
      const windowMesh = new THREE.Mesh(
        new THREE.BoxGeometry(1.15, 1.35, 0.12),
        windowMaterial
      );
      windowMesh.position.set(
        x + col * 2.8,
        2.5 + row * 3.2,
        z + depth / 2 + 0.07
      );
      scene.add(windowMesh);
    }
  }
}

const colors = [0xe8d7b8, 0xd7bd91, 0xf0e3c9, 0xc8b18d, 0xd8d5ca];
for (let x = -85; x <= 85; x += 28) {
  for (let z = -85; z <= 85; z += 28) {
    if (Math.abs(x) < 18 || Math.abs(z) < 18) continue;
    const h = 9 + Math.random() * 22;
    const color = colors[Math.floor(Math.random() * colors.length)];
    createBuilding(x, z, 13, h, 13, color);
  }
}

// نخيل مبسط
function createPalm(x, z) {
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.25, 0.4, 5, 8),
    new THREE.MeshStandardMaterial({ color: 0x80552f })
  );
  trunk.position.set(x, 2.5, z);
  trunk.castShadow = true;
  scene.add(trunk);

  const leavesMaterial = new THREE.MeshStandardMaterial({ color: 0x287447 });
  for (let i = 0; i < 7; i++) {
    const leaf = new THREE.Mesh(
      new THREE.BoxGeometry(0.35, 0.18, 3.4),
      leavesMaterial
    );
    leaf.position.set(x, 5.1, z);
    leaf.rotation.y = (Math.PI * 2 * i) / 7;
    leaf.rotation.x = -0.22;
    scene.add(leaf);
  }
}
for (const p of [[-12,-12],[12,12],[-12,12],[12,-12],[-35,18],[35,-18]]) {
  createPalm(p[0], p[1]);
}

// شخصية اللاعب
const player = new THREE.Group();
const body = new THREE.Mesh(
  new THREE.BoxGeometry(0.9, 1.45, 0.55),
  new THREE.MeshStandardMaterial({ color: 0x1768aa })
);
body.position.y = 1.05;
body.castShadow = true;
player.add(body);

const head = new THREE.Mesh(
  new THREE.SphereGeometry(0.32, 18, 18),
  new THREE.MeshStandardMaterial({ color: 0xc98e66 })
);
head.position.y = 2.0;
player.add(head);
player.position.set(0, 0, 0);
scene.add(player);

// تحكم لوحة المفاتيح
const keys = {};
window.addEventListener('keydown', (event) => {
  keys[event.key.toLowerCase()] = true;
});
window.addEventListener('keyup', (event) => {
  keys[event.key.toLowerCase()] = false;
});
window.addEventListener('blur', () => {
  for (const key in keys) keys[key] = false;
});

const clock = new THREE.Clock();
const cameraOffset = new THREE.Vector3(0, 6, 9);

function updatePlayer(delta) {
  let x = 0;
  let z = 0;
  if (keys.w || keys.arrowup) z -= 1;
  if (keys.s || keys.arrowdown) z += 1;
  if (keys.a || keys.arrowleft) x -= 1;
  if (keys.d || keys.arrowright) x += 1;

  const direction = new THREE.Vector3(x, 0, z);
  if (direction.lengthSq() > 0) {
    direction.normalize();
    player.position.addScaledVector(direction, 11 * delta);
    player.rotation.y = Math.atan2(direction.x, direction.z);
  }

  player.position.x = THREE.MathUtils.clamp(player.position.x, -103, 103);
  player.position.z = THREE.MathUtils.clamp(player.position.z, -103, 103);
}

function updateCamera() {
  const offset = cameraOffset.clone().applyAxisAngle(
    new THREE.Vector3(0, 1, 0), player.rotation.y
  );
  const desired = player.position.clone().add(offset);
  camera.position.lerp(desired, 0.09);
  camera.lookAt(player.position.x, 1.2, player.position.z);
}

function animate() {
  requestAnimationFrame(animate);
  const delta = Math.min(clock.getDelta(), 0.05);
  updatePlayer(delta);
  updateCamera();
  renderer.render(scene, camera);
}
animate();

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

document.getElementById('loading').style.display = 'none';
document.getElementById('status').textContent = 'المدينة جاهزة - استمتع بالاستكشاف!';
