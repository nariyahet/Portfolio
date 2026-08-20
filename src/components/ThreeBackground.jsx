import { useEffect, useRef } from "react";
import * as THREE from "three";

function ThreeBackground() {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;

    if (!container) return;

    const isMobile = window.innerWidth <= 768;
    const isLowPowerDevice =
      isMobile ||
      (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x050b1a);

    const camera = new THREE.PerspectiveCamera(
      45,
      window.innerWidth / window.innerHeight,
      0.1,
      60,
    );

    camera.position.set(0, 1.5, 12);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isLowPowerDevice,
      alpha: true,
      powerPreference: "high-performance",
    });

    const getPixelRatio = () => {
      if (isMobile) return 1;
      return Math.min(window.devicePixelRatio || 1, 1.5);
    };

    renderer.setPixelRatio(getPixelRatio());
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    container.appendChild(renderer.domElement);

    const ambient = new THREE.AmbientLight(0x223355, 0.8);
    scene.add(ambient);

    const blueLight = new THREE.PointLight(0x3b82f6, 2, 18);
    blueLight.position.set(-4, 3, 5);
    scene.add(blueLight);

    const purpleLight = new THREE.PointLight(0x8b5cf6, 1.5, 18);
    purpleLight.position.set(5, -2, -4);
    scene.add(purpleLight);

    const codeGroup = new THREE.Group();
    scene.add(codeGroup);

    const snippets = [
      "const app = express();",
      "npm install react",
      "const server = require('node');",
      "SELECT * FROM users;",
      "git push origin main",
      "fetch('/api/projects')",
      "const [data, setData] = useState([])",
      "app.listen(5000)",
      "Authorization: Bearer token",
      "CREATE DATABASE portfolio;",
      "<div className='hero'>",
      "return <Portfolio />;",
      "async function login() {}",
      "router.get('/projects')",
      "npm run build",
      "import React from 'react';",
    ];

    const colors = ["#60a5fa", "#a78bfa", "#38bdf8", "#c084fc", "#93c5fd"];

    const spriteResources = [];

    function createSprite(text, color) {
      const canvas = document.createElement("canvas");

      canvas.width = isMobile ? 500 : 700;
      canvas.height = isMobile ? 72 : 100;

      const ctx = canvas.getContext("2d");

      if (!ctx) return null;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const width = canvas.width;
      const height = canvas.height;

      ctx.fillStyle = "rgba(8, 15, 32, 0.72)";
      ctx.beginPath();

      if (typeof ctx.roundRect === "function") {
        ctx.roundRect(8, 8, width - 16, height - 16, isMobile ? 12 : 18);
      } else {
        ctx.rect(8, 8, width - 16, height - 16);
      }

      ctx.fill();

      ctx.strokeStyle = "rgba(96,165,250,0.22)";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.font = `${isMobile ? 17 : 22}px monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      ctx.shadowColor = color;
      ctx.shadowBlur = isMobile ? 7 : 12;
      ctx.fillStyle = color;

      ctx.fillText(text, width / 2, height / 2);

      const texture = new THREE.CanvasTexture(canvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.needsUpdate = true;

      const material = new THREE.SpriteMaterial({
        map: texture,
        transparent: true,
        opacity: 0.8,
        depthWrite: false,
      });

      const sprite = new THREE.Sprite(material);

      sprite.scale.set(isMobile ? 3.2 : 3.8, isMobile ? 0.45 : 0.55, 1);

      spriteResources.push({
        texture,
        material,
      });

      return sprite;
    }

    snippets.forEach((text, index) => {
      const angle = (index / snippets.length) * Math.PI * 2;

      const radius = 4.5 + Math.sin(index * 1.4) * (isMobile ? 0.45 : 0.7);

      const sprite = createSprite(text, colors[index % colors.length]);

      if (!sprite) return;

      sprite.position.set(
        Math.cos(angle) * radius,
        Math.sin(index * 1.7) * (isMobile ? 2.2 : 2.7),
        Math.sin(angle) * radius,
      );

      sprite.userData = {
        angle,
        radius,
        baseY: sprite.position.y,
        speed: 0.0005 + Math.random() * 0.0005,
        phase: Math.random() * 10,
      };

      codeGroup.add(sprite);
    });

    const coreGeometry = new THREE.IcosahedronGeometry(0.75, isMobile ? 1 : 2);

    const coreMaterial = new THREE.MeshStandardMaterial({
      color: 0x3b82f6,
      emissive: 0x1d4ed8,
      emissiveIntensity: 1.5,
      wireframe: true,
      transparent: true,
      opacity: 0.9,
    });

    const core = new THREE.Mesh(coreGeometry, coreMaterial);

    codeGroup.add(core);

    const ringObjects = [];
    const ringCount = isMobile ? 2 : 3;

    for (let i = 0; i < ringCount; i++) {
      const ringMaterial = new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? 0x60a5fa : 0xa78bfa,
        transparent: true,
        opacity: 0.2,
        wireframe: true,
      });

      const ringGeometry = new THREE.TorusGeometry(
        1.15,
        0.018,
        isMobile ? 8 : 10,
        isMobile ? 48 : 64,
      );

      const ring = new THREE.Mesh(ringGeometry, ringMaterial);

      ring.rotation.x = Math.PI / 2 + i * 0.6;
      ring.rotation.z = i * 0.8;

      ringObjects.push({
        mesh: ring,
        geometry: ringGeometry,
        material: ringMaterial,
      });

      codeGroup.add(ring);
    }

    const particleCount = isMobile ? 600 : isLowPowerDevice ? 900 : 1200;

    const particleGeometry = new THREE.BufferGeometry();

    const positions = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 50;

      positions[i * 3 + 1] = (Math.random() - 0.5) * 30;

      positions[i * 3 + 2] = (Math.random() - 0.5) * 30;
    }

    particleGeometry.setAttribute(
      "position",
      new THREE.BufferAttribute(positions, 3),
    );

    const particleMaterial = new THREE.PointsMaterial({
      color: 0x60a5fa,
      size: isMobile ? 0.055 : 0.045,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    });

    const particles = new THREE.Points(particleGeometry, particleMaterial);

    scene.add(particles);

    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;

    const handleMouseMove = (event) => {
      if (isMobile) return;

      mouseX = (event.clientX / window.innerWidth - 0.5) * 2;

      mouseY = (event.clientY / window.innerHeight - 0.5) * 2;
    };

    if (!isMobile) {
      window.addEventListener("mousemove", handleMouseMove, { passive: true });
    }

    let resizeTimeout;

    const handleResize = () => {
      clearTimeout(resizeTimeout);

      resizeTimeout = setTimeout(() => {
        camera.aspect = window.innerWidth / window.innerHeight;

        camera.updateProjectionMatrix();

        renderer.setSize(window.innerWidth, window.innerHeight);

        renderer.setPixelRatio(
          Math.min(window.devicePixelRatio || 1, isMobile ? 1 : 1.5),
        );
      }, 100);
    };

    window.addEventListener("resize", handleResize, { passive: true });

    let animationId;
    let isPageVisible = true;

    const handleVisibilityChange = () => {
      isPageVisible = document.visibilityState === "visible";
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    const clock = new THREE.Clock();

    const animate = () => {
      animationId = requestAnimationFrame(animate);

      if (!isPageVisible) return;

      const elapsed = clock.getElapsedTime();

      const time = elapsed * 1000;

      if (!isMobile) {
        targetX += (mouseX - targetX) * 0.025;

        targetY += (mouseY - targetY) * 0.025;
      }

      codeGroup.rotation.y += 0.0008;

      codeGroup.rotation.x = Math.sin(time * 0.00015) * 0.04 + targetY * 0.025;

      codeGroup.rotation.z = targetX * 0.02;

      for (let i = 0; i < codeGroup.children.length; i++) {
        const child = codeGroup.children[i];

        if (child.isSprite && child.userData.angle !== undefined) {
          const data = child.userData;

          child.position.y =
            data.baseY + Math.sin(time * data.speed + data.phase) * 0.35;

          child.material.opacity =
            0.6 + Math.sin(time * 0.001 + data.phase) * 0.15;
        }
      }

      core.rotation.x += 0.004;
      core.rotation.y += 0.006;

      for (let i = 0; i < ringObjects.length; i++) {
        const ring = ringObjects[i].mesh;

        ring.rotation.x += 0.002;
        ring.rotation.y += 0.004;
      }

      particles.rotation.y += 0.00008;
      particles.rotation.x += 0.00003;

      if (!isMobile) {
        camera.position.x += (targetX * 0.8 - camera.position.x) * 0.015;

        camera.position.y += (-targetY * 0.5 + 1.5 - camera.position.y) * 0.015;
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationId);

      clearTimeout(resizeTimeout);

      window.removeEventListener("resize", handleResize);

      if (!isMobile) {
        window.removeEventListener("mousemove", handleMouseMove);
      }

      document.removeEventListener("visibilitychange", handleVisibilityChange);

      spriteResources.forEach(({ texture, material }) => {
        texture.dispose();
        material.dispose();
      });

      coreGeometry.dispose();
      coreMaterial.dispose();

      ringObjects.forEach(({ geometry, material }) => {
        geometry.dispose();
        material.dispose();
      });

      particleGeometry.dispose();
      particleMaterial.dispose();

      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }

      scene.clear();
    };
  }, []);

  return <div id="canvas-container" ref={containerRef} />;
}

export default ThreeBackground;
