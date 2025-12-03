// Three.js Background Scene
const canvas = document.getElementById('bg-canvas');
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true });

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);

// Particles (Stars)
const particlesGeometry = new THREE.BufferGeometry();
const particlesCount = 2000;
const posArray = new Float32Array(particlesCount * 3);

for (let i = 0; i < particlesCount * 3; i++) {
    posArray[i] = (Math.random() - 0.5) * 20; // Spread particles
}

particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));

const particlesMaterial = new THREE.PointsMaterial({
    size: 0.02,
    color: 0xffffff,
    transparent: true,
    opacity: 0.8,
});

const particlesMesh = new THREE.Points(particlesGeometry, particlesMaterial);
scene.add(particlesMesh);

// Floating Planets
const planets = [];

function createPlanet(size, color, x, y, z) {
    const geometry = new THREE.SphereGeometry(size, 32, 32);
    const material = new THREE.MeshBasicMaterial({
        color: color,
        wireframe: true, // Keeping wireframe for a holographic look, or remove for solid
        transparent: true,
        opacity: 0.6
    });
    const planet = new THREE.Mesh(geometry, material);
    planet.position.set(x, y, z);
    scene.add(planet);

    // Add a ring for some planets (optional)
    if (Math.random() > 0.5) {
        const ringGeo = new THREE.RingGeometry(size * 1.4, size * 1.6, 32);
        const ringMat = new THREE.MeshBasicMaterial({
            color: color,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.3
        });
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.rotation.x = Math.PI / 2;
        planet.add(ring);
    }

    return {
        mesh: planet,
        speedX: (Math.random() - 0.5) * 0.001,
        speedY: (Math.random() - 0.5) * 0.001,
        rotSpeed: (Math.random() - 0.5) * 0.005
    };
}

// Earth-like (Blue/Green)
planets.push(createPlanet(2, 0x00aaff, -5, 2, -5));

// Mars-like (Red/Orange)
planets.push(createPlanet(1.5, 0xff4500, 6, -3, -8));

// Alien Planet (Purple)
planets.push(createPlanet(1.2, 0x9932cc, -4, -4, -6));

camera.position.z = 5;

// Mouse Parallax
let mouseX = 0;
let mouseY = 0;

document.addEventListener('mousemove', (event) => {
    mouseX = event.clientX / window.innerWidth - 0.5;
    mouseY = event.clientY / window.innerHeight - 0.5;
});

// Animation Loop
const clock = new THREE.Clock();

function animate() {
    const elapsedTime = clock.getElapsedTime();

    // Rotate stars slowly
    particlesMesh.rotation.y = elapsedTime * 0.05;
    particlesMesh.rotation.x = mouseY * 0.1;

    // Animate planets
    planets.forEach(item => {
        item.mesh.rotation.y += item.rotSpeed;
        item.mesh.position.x += item.speedX;
        item.mesh.position.y += item.speedY;

        // Reset position if too far
        if (Math.abs(item.mesh.position.x) > 15) item.mesh.position.x *= -1;
        if (Math.abs(item.mesh.position.y) > 10) item.mesh.position.y *= -1;
    });

    // Parallax
    camera.position.x += (mouseX * 0.5 - camera.position.x) * 0.05;
    camera.position.y += (-mouseY * 0.5 - camera.position.y) * 0.05;

    renderer.render(scene, camera);
    requestAnimationFrame(animate);
}

animate();

// Resize Handler
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});
