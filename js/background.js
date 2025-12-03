// Three.js Background Scene - Underwater Theme
const canvas = document.getElementById('bg-canvas');
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true });

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);

// Underwater Environment
// Create Gradient Background
const canvasBg = document.createElement('canvas');
canvasBg.width = 32;
canvasBg.height = 32;
const contextBg = canvasBg.getContext('2d');
const gradientBg = contextBg.createLinearGradient(0, 0, 0, 32);
gradientBg.addColorStop(0, '#1a4f7a'); // Lighter Blue (Top)
gradientBg.addColorStop(1, '#001e40'); // Deep Blue (Bottom)
contextBg.fillStyle = gradientBg;
contextBg.fillRect(0, 0, 32, 32);
const bgTexture = new THREE.CanvasTexture(canvasBg);
scene.background = bgTexture;

scene.fog = new THREE.FogExp2(0x001e40, 0.02); // Fog for depth

// Lighting
const ambientLight = new THREE.AmbientLight(0x404040, 2); // Soft white light
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
directionalLight.position.set(0, 10, 5);
scene.add(directionalLight);

// Particles (Bubbles)
const particlesGeometry = new THREE.BufferGeometry();
const particlesCount = 1000;
const posArray = new Float32Array(particlesCount * 3);
const speedArray = new Float32Array(particlesCount); // Individual speeds

for (let i = 0; i < particlesCount * 3; i += 3) {
    posArray[i] = (Math.random() - 0.5) * 30;     // x
    posArray[i + 1] = (Math.random() - 0.5) * 30;   // y
    posArray[i + 2] = (Math.random() - 0.5) * 20;   // z

    speedArray[i / 3] = Math.random() * 0.02 + 0.005; // speed
}

particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
particlesGeometry.setAttribute('speed', new THREE.BufferAttribute(speedArray, 1));

const particlesMaterial = new THREE.PointsMaterial({
    size: 0.05,
    color: 0xaaccff,
    transparent: true,
    opacity: 0.6,
});

const particlesMesh = new THREE.Points(particlesGeometry, particlesMaterial);
scene.add(particlesMesh);

// Jellyfish & Tech Logos
const jellyfishGroup = [];

// Helper to create text texture
function createTextTexture(text, color) {
    const canvas = document.createElement('canvas');
    canvas.width = 512; // Increased size
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    // Background (transparent)
    ctx.fillStyle = 'rgba(0,0,0,0)';
    ctx.fillRect(0, 0, 512, 256);

    // Text
    ctx.font = 'bold 100px Arial'; // Using standard font for reliability
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 256, 128); // Centered

    const texture = new THREE.CanvasTexture(canvas);
    return texture;
}

function createJellyfish(color, x, y, z, techName) {
    const group = new THREE.Group();

    // Bell (Head) - Hemisphere
    const bellGeo = new THREE.SphereGeometry(0.6, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2);
    const bellMat = new THREE.MeshPhongMaterial({
        color: color,
        transparent: true,
        opacity: 0.8,
        shininess: 100,
        side: THREE.DoubleSide
    });
    const bell = new THREE.Mesh(bellGeo, bellMat);
    bell.rotation.x = Math.PI; // Face down
    group.add(bell);

    // Tentacles (Animated Lines)
    const tentacles = [];
    const tentacleCount = 6;

    for (let i = 0; i < tentacleCount; i++) {
        const points = [];
        for (let j = 0; j < 10; j++) {
            points.push(new THREE.Vector3(
                Math.cos(i * (Math.PI * 2 / tentacleCount)) * 0.3,
                -j * 0.15,
                Math.sin(i * (Math.PI * 2 / tentacleCount)) * 0.3
            ));
        }
        const tentacleGeo = new THREE.BufferGeometry().setFromPoints(points);
        const tentacleMat = new THREE.LineBasicMaterial({ color: color, transparent: true, opacity: 0.6 });
        const tentacle = new THREE.Line(tentacleGeo, tentacleMat);

        // Store initial positions for animation
        tentacle.userData = { initialPoints: points.map(p => p.clone()), offset: i };

        group.add(tentacle);
        tentacles.push(tentacle);
    }

    // Tech Logo (Floating above)
    if (techName) {
        const textTexture = createTextTexture(techName, '#ffffff');
        const labelGeo = new THREE.PlaneGeometry(1.5, 1.5);
        const labelMat = new THREE.MeshBasicMaterial({
            map: textTexture,
            transparent: true,
            side: THREE.DoubleSide
        });
        const label = new THREE.Mesh(labelGeo, labelMat);
        label.position.set(0, 0.8, 0); // Above the bell
        group.add(label);
    }

    group.position.set(x, y, z);
    scene.add(group);

    return {
        mesh: group,
        bell: bell,
        tentacles: tentacles,
        speed: Math.random() * 0.005 + 0.002, // Slower than fish
        offset: Math.random() * 100,
        baseY: y
    };
}

// Create Jellyfish with Tech Stacks
jellyfishGroup.push(createJellyfish(0xff5555, -5, 0, -5, "HTML"));
jellyfishGroup.push(createJellyfish(0x5555ff, 5, 2, -8, "CSS"));
jellyfishGroup.push(createJellyfish(0xf0db4f, -2, -3, -6, "JS"));
jellyfishGroup.push(createJellyfish(0x4b8bbe, 3, -1, -4, "Python"));
jellyfishGroup.push(createJellyfish(0x3ddc84, 0, 3, -7, "Android"));
jellyfishGroup.push(createJellyfish(0xff00ff, -4, 4, -9, "AI"));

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

    // Animate Bubbles (Rise up)
    const positions = particlesGeometry.attributes.position.array;
    for (let i = 1; i < particlesCount * 3; i += 3) {
        positions[i] += speedArray[(i - 1) / 3]; // Move y up

        // Reset if too high
        if (positions[i] > 10) {
            positions[i] = -10;
        }
    }
    particlesGeometry.attributes.position.needsUpdate = true;

    // Sway bubbles slightly
    particlesMesh.rotation.z = Math.sin(elapsedTime * 0.1) * 0.05;

    // Animate Jellyfish
    jellyfishGroup.forEach(jelly => {
        // Swim forward (slowly)
        jelly.mesh.position.x += jelly.speed;

        // Bob up and down (breathing motion)
        const pulse = Math.sin(elapsedTime * 2 + jelly.offset);
        jelly.mesh.position.y = jelly.baseY + pulse * 0.2;

        // Scale bell for propulsion effect
        const scale = 1 + pulse * 0.05;
        jelly.bell.scale.set(scale, scale, scale);

        // Animate Tentacles
        jelly.tentacles.forEach((tentacle, index) => {
            const positions = tentacle.geometry.attributes.position.array;
            const initial = tentacle.userData.initialPoints;

            for (let i = 0; i < initial.length; i++) {
                // Wiggle effect based on depth (i) and time
                const wiggle = Math.sin(elapsedTime * 3 + i * 0.5 + tentacle.userData.offset) * 0.1 * (i / 5);

                positions[i * 3] = initial[i].x + wiggle; // x
                // positions[i*3+1] = initial[i].y; // y stays mostly same
                positions[i * 3 + 2] = initial[i].z + wiggle; // z
            }
            tentacle.geometry.attributes.position.needsUpdate = true;
        });

        // Reset position
        if (jelly.mesh.position.x > 15) {
            jelly.mesh.position.x = -15;
            jelly.baseY = (Math.random() - 0.5) * 8;
        }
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
