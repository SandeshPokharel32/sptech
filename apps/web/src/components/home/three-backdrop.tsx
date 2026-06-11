'use client';

import { useEffect, useRef } from 'react';

/**
 * Subtle Three.js particle field behind the hero. Loaded lazily, skipped on
 * small screens and for reduced-motion users; degrades to nothing on failure.
 */
export function ThreeBackdrop() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (window.innerWidth < 768) return;

    let disposed = false;
    let frame = 0;
    let cleanup: (() => void) | undefined;

    import('three')
      .then((THREE) => {
        if (disposed || !mount) return;

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(60, mount.clientWidth / mount.clientHeight, 0.1, 50);
        camera.position.z = 6;

        const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.setSize(mount.clientWidth, mount.clientHeight);
        mount.appendChild(renderer.domElement);

        // Particle sphere
        const count = 900;
        const positions = new Float32Array(count * 3);
        for (let i = 0; i < count; i++) {
          const r = 3.4 + Math.random() * 2.2;
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.acos(2 * Math.random() - 1);
          positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
          positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.6;
          positions[i * 3 + 2] = r * Math.cos(phi);
        }
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        const material = new THREE.PointsMaterial({
          color: 0x3b82f6,
          size: 0.025,
          transparent: true,
          opacity: 0.5,
          depthWrite: false,
        });
        const points = new THREE.Points(geometry, material);
        scene.add(points);

        // Wireframe accent shape
        const icoGeometry = new THREE.IcosahedronGeometry(1.6, 1);
        const icoMaterial = new THREE.MeshBasicMaterial({
          color: 0x2563eb,
          wireframe: true,
          transparent: true,
          opacity: 0.12,
        });
        const ico = new THREE.Mesh(icoGeometry, icoMaterial);
        ico.position.set(2.6, 0.4, -1);
        scene.add(ico);

        let mouseX = 0;
        let mouseY = 0;
        const onMouse = (e: MouseEvent) => {
          mouseX = (e.clientX / window.innerWidth - 0.5) * 0.4;
          mouseY = (e.clientY / window.innerHeight - 0.5) * 0.25;
        };
        const onResize = () => {
          if (!mount) return;
          camera.aspect = mount.clientWidth / mount.clientHeight;
          camera.updateProjectionMatrix();
          renderer.setSize(mount.clientWidth, mount.clientHeight);
        };
        window.addEventListener('mousemove', onMouse);
        window.addEventListener('resize', onResize);

        const animate = () => {
          frame = requestAnimationFrame(animate);
          points.rotation.y += 0.0009;
          ico.rotation.x += 0.002;
          ico.rotation.y += 0.0016;
          camera.position.x += (mouseX - camera.position.x) * 0.04;
          camera.position.y += (-mouseY - camera.position.y) * 0.04;
          camera.lookAt(scene.position);
          renderer.render(scene, camera);
        };
        animate();

        cleanup = () => {
          cancelAnimationFrame(frame);
          window.removeEventListener('mousemove', onMouse);
          window.removeEventListener('resize', onResize);
          geometry.dispose();
          material.dispose();
          icoGeometry.dispose();
          icoMaterial.dispose();
          renderer.dispose();
          renderer.domElement.remove();
        };
      })
      .catch(() => {
        /* decorative only */
      });

    return () => {
      disposed = true;
      cleanup?.();
    };
  }, []);

  return <div ref={mountRef} className="pointer-events-none absolute inset-0" aria-hidden />;
}
