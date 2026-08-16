import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.185.1/build/three.module.js";

const container = document.getElementById("canvas-container");

if (container) {
  const scene = new THREE.Scene();

  scene.background = new THREE.Color(0x050b1a);
  scene.fog = new THREE.FogExp2(0x050b1a, 0.008);

  const camera = new THREE.PerspectiveCamera(
    45,
    window.innerWidth / window.innerHeight,
    0.1,
    1000,
  );

  camera.position.set(0, 1, 6);
  camera.lookAt(0, 0, 0);

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: false,
  });

  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  container.appendChild(renderer.domElement);

  const ambientLight = new THREE.AmbientLight(0x404060, 1);
  scene.add(ambientLight);

  const dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
  dirLight.position.set(2, 3, 4);
  scene.add(dirLight);

  const fillLight = new THREE.PointLight(0x4466cc, 0.5);
  fillLight.position.set(0, -2, 1);
  scene.add(fillLight);

  const rimLight = new THREE.PointLight(0xff66aa, 0.6);
  rimLight.position.set(-1, 1, -3);
  scene.add(rimLight);

  const movingLight = new THREE.PointLight(0x3b82f6, 0.8);
  scene.add(movingLight);

  const knotGeometry = new THREE.TorusKnotGeometry(0.9, 0.25, 180, 24, 3, 4);

  const knotMaterial = new THREE.MeshStandardMaterial({
    color: 0x3b82f6,
    emissive: 0x1e3a8a,
    emissiveIntensity: 0.45,
    metalness: 0.85,
    roughness: 0.25,
  });

  const torusKnot = new THREE.Mesh(knotGeometry, knotMaterial);
  scene.add(torusKnot);

  const edgesGeometry = new THREE.EdgesGeometry(knotGeometry);

  const edgesMaterial = new THREE.LineBasicMaterial({
    color: 0x60a5fa,
  });

  const wireframe = new THREE.LineSegments(edgesGeometry, edgesMaterial);

  torusKnot.add(wireframe);

  const orbGroup = new THREE.Group();

  const orbCount = 32;
  const orbRadius = 1.6;

  for (let i = 0; i < orbCount; i++) {
    const sphereGeometry = new THREE.SphereGeometry(0.08, 12, 12);

    const sphereMaterial = new THREE.MeshStandardMaterial({
      color: 0x8b5cf6,
      emissive: 0x4c1d95,
      emissiveIntensity: 0.6,
    });

    const sphere = new THREE.Mesh(sphereGeometry, sphereMaterial);

    const angle = (i / orbCount) * Math.PI * 2;

    sphere.position.x = Math.cos(angle) * orbRadius;
    sphere.position.z = Math.sin(angle) * orbRadius;
    sphere.position.y = Math.sin(angle * 2) * 0.3;

    orbGroup.add(sphere);
  }

  scene.add(orbGroup);

  const cubeRingGroup = new THREE.Group();

  const cubeCount = 24;

  for (let i = 0; i < cubeCount; i++) {
    const cubeGeometry = new THREE.BoxGeometry(0.12, 0.12, 0.12);

    const cubeMaterial = new THREE.MeshStandardMaterial({
      color: 0x3b82f6,
      emissive: 0x1e40af,
      emissiveIntensity: 0.4,
    });

    const cube = new THREE.Mesh(cubeGeometry, cubeMaterial);

    const angle = (i / cubeCount) * Math.PI * 2;

    cube.position.x = Math.cos(angle) * 2.2;
    cube.position.z = Math.sin(angle) * 2.2;

    cubeRingGroup.add(cube);
  }

  scene.add(cubeRingGroup);

  const starGeometry = new THREE.BufferGeometry();

  const starCount = 1000;
  const starPositions = new Float32Array(starCount * 3);

  for (let i = 0; i < starCount; i++) {
    starPositions[i * 3] = (Math.random() - 0.5) * 200;

    starPositions[i * 3 + 1] = (Math.random() - 0.5) * 100;

    starPositions[i * 3 + 2] = (Math.random() - 0.5) * 80 - 40;
  }

  starGeometry.setAttribute(
    "position",
    new THREE.BufferAttribute(starPositions, 3),
  );

  const starMaterial = new THREE.PointsMaterial({
    color: 0xaaccff,
    size: 0.12,
    transparent: true,
    opacity: 0.7,
  });

  const stars = new THREE.Points(starGeometry, starMaterial);

  scene.add(stars);

  const dustGeometry = new THREE.BufferGeometry();

  const dustCount = 300;
  const dustPositions = new Float32Array(dustCount * 3);

  for (let i = 0; i < dustCount; i++) {
    dustPositions[i * 3] = (Math.random() - 0.5) * 6;

    dustPositions[i * 3 + 1] = (Math.random() - 0.5) * 4;

    dustPositions[i * 3 + 2] = (Math.random() - 0.5) * 5;
  }

  dustGeometry.setAttribute(
    "position",
    new THREE.BufferAttribute(dustPositions, 3),
  );

  const dustMaterial = new THREE.PointsMaterial({
    color: 0x88aaff,
    size: 0.03,
    transparent: true,
    opacity: 0.5,
  });

  const dustParticles = new THREE.Points(dustGeometry, dustMaterial);

  scene.add(dustParticles);

  const gridHelper = new THREE.GridHelper(12, 20, 0x3b82f6, 0x2d4a8a);

  gridHelper.position.y = -1.6;

  if (Array.isArray(gridHelper.material)) {
    gridHelper.material.forEach((material) => {
      material.transparent = true;
      material.opacity = 0.2;
    });
  } else {
    gridHelper.material.transparent = true;
    gridHelper.material.opacity = 0.2;
  }

  scene.add(gridHelper);

  let time = 0;

  function animate() {
    requestAnimationFrame(animate);

    time += 0.012;

    torusKnot.rotation.x = Math.sin(time * 0.3) * 0.2;

    torusKnot.rotation.y = time * 0.5;

    torusKnot.rotation.z = Math.cos(time * 0.2) * 0.1;

    orbGroup.rotation.y = time * 0.4;

    orbGroup.rotation.x = Math.sin(time * 0.2) * 0.2;

    cubeRingGroup.rotation.y = -time * 0.35;

    cubeRingGroup.rotation.z = Math.sin(time * 0.5) * 0.1;

    movingLight.position.x = Math.sin(time * 0.7) * 2.2;

    movingLight.position.z = Math.cos(time * 0.5) * 2.5;

    movingLight.position.y = Math.sin(time * 1.2) * 1.2;

    stars.rotation.y += 0.0005;
    stars.rotation.x += 0.0003;

    dustParticles.rotation.y += 0.002;

    camera.position.x += (0 - camera.position.x) * 0.02;

    camera.lookAt(0, 0.3, 0);

    renderer.render(scene, camera);
  }

  animate();

  function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;

    camera.updateProjectionMatrix();

    renderer.setSize(window.innerWidth, window.innerHeight);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  }

  window.addEventListener("resize", onWindowResize);

  console.log("3D portfolio background loaded successfully.");
}

const contactForm = document.getElementById("contactForm");

if (contactForm) {
  contactForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const name = document.getElementById("name")?.value.trim();

    const email = document.getElementById("email")?.value.trim();

    const project = document.getElementById("project")?.value.trim();

    const message = document.getElementById("message")?.value.trim();

    if (!name || !email) {
      alert("Please enter your name and email address.");
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email)) {
      alert("Please enter a valid email address.");
      return;
    }

    console.log({
      name,
      email,
      project,
      message,
    });

    alert(`Thank you, ${name}!\n\nYour project inquiry has been received.`);

    contactForm.reset();
  });
}

const menuToggle = document.getElementById("menuToggle");

const navLinksContainer = document.getElementById("navLinks");

if (menuToggle && navLinksContainer) {
  menuToggle.addEventListener("click", () => {
    const isOpen = navLinksContainer.classList.toggle("open");

    menuToggle.setAttribute("aria-expanded", String(isOpen));

    menuToggle.innerHTML = isOpen
      ? '<i class="fas fa-times"></i>'
      : '<i class="fas fa-bars"></i>';
  });

  navLinksContainer.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navLinksContainer.classList.remove("open");

      menuToggle.setAttribute("aria-expanded", "false");

      menuToggle.innerHTML = '<i class="fas fa-bars"></i>';
    });
  });
}

document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener("click", function (event) {
    const targetId = this.getAttribute("href");

    if (!targetId || targetId === "#") {
      return;
    }

    const target = document.querySelector(targetId);

    if (target) {
      event.preventDefault();

      target.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  });
});

const sections = document.querySelectorAll("section");

const navLinks = document.querySelectorAll(".nav-links a");

if (sections.length && navLinks.length) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          navLinks.forEach((link) => {
            link.classList.remove("active");

            if (link.getAttribute("href") === `#${entry.target.id}`) {
              link.classList.add("active");
            }
          });
        }
      });
    },
    {
      threshold: 0.35,
    },
  );

  sections.forEach((section) => {
    observer.observe(section);
  });
}
