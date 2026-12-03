"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

/**
 * A dotted globe with one red, dashed arc between two places: you, and them.
 * Pauses off screen; renders a single still frame under reduced motion.
 */
export default function Globe({ className = "" }: { className?: string }) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
    } catch {
      return; // no WebGL: the grid paper behind stays as the ground
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    el.appendChild(renderer.domElement);
    renderer.domElement.style.display = "block";

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
    camera.position.set(0, 0, 4.6);

    const globe = new THREE.Group();
    globe.rotation.x = 0.32;
    scene.add(globe);

    // Even dot spread (Fibonacci sphere)
    const N = 3200;
    const positions = new Float32Array(N * 3);
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const t = golden * i;
      positions.set([Math.cos(t) * r, y, Math.sin(t) * r], i * 3);
    }
    const dotsGeo = new THREE.BufferGeometry();
    dotsGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const dotsMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uColor: { value: new THREE.Color("#1c1a17") },
        uSize: { value: 3.2 * renderer.getPixelRatio() },
      },
      vertexShader: /* glsl */ `
        uniform float uSize;
        varying float vFacing;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vec3 n = normalize(normalMatrix * position);
          vFacing = smoothstep(-0.15, 0.75, n.z);
          gl_PointSize = uSize * (0.55 + 0.45 * vFacing);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor;
        varying float vFacing;
        void main() {
          vec2 c = gl_PointCoord - 0.5;
          if (dot(c, c) > 0.25) discard;
          gl_FragColor = vec4(uColor, mix(0.05, 0.42, vFacing));
        }`,
    });
    globe.add(new THREE.Points(dotsGeo, dotsMat));

    // Two places and the long way between them
    const toVec = (lat: number, lon: number) => {
      const phi = THREE.MathUtils.degToRad(90 - lat);
      const theta = THREE.MathUtils.degToRad(lon + 180);
      return new THREE.Vector3(-Math.sin(phi) * Math.cos(theta), Math.cos(phi), Math.sin(phi) * Math.sin(theta));
    };
    // Two places near opposite limbs, so they sit either side of the booth,
    // with the arc thrown up and over its top.
    const a = toVec(4, 72);
    const b = toVec(22, -70);
    const mid = a.clone().add(b).normalize().multiplyScalar(0.75).add(new THREE.Vector3(0, 1.2, 0));
    const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
    const red = new THREE.Color("#e2412e");

    const arcGeo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(120));
    const arcMat = new THREE.LineDashedMaterial({ color: red, dashSize: 0.05, gapSize: 0.035, transparent: true, opacity: 0.95 });
    const arc = new THREE.Line(arcGeo, arcMat);
    arc.computeLineDistances();
    globe.add(arc);

    const pinGeo = new THREE.SphereGeometry(0.03, 16, 16);
    const pinMat = new THREE.MeshBasicMaterial({ color: red });
    for (const p of [a, b]) {
      const pin = new THREE.Mesh(pinGeo, pinMat);
      pin.position.copy(p);
      globe.add(pin);
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.05, 0.062, 40),
        new THREE.MeshBasicMaterial({ color: red, transparent: true, opacity: 0.5, side: THREE.DoubleSide }),
      );
      ring.position.copy(p);
      ring.lookAt(p.clone().multiplyScalar(2));
      globe.add(ring);
    }
    const traveller = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 12), pinMat);
    globe.add(traveller);

    // Face the arc toward the viewer
    const facing = a.clone().add(b).setY(0).normalize();
    const baseY = Math.atan2(-facing.x, facing.z);
    globe.rotation.y = baseY;

    const resize = () => {
      const { clientWidth: w, clientHeight: h } = el;
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = `${w}px`;
      renderer.domElement.style.height = `${h}px`;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);

    let pointerX = 0;
    let pointerY = 0;
    const onPointer = (e: PointerEvent) => {
      pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("pointermove", onPointer, { passive: true });

    let visible = true;
    const io = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting));
    io.observe(el);

    const clock = new THREE.Clock();
    let raf = 0;
    const frame = () => {
      raf = requestAnimationFrame(frame);
      if (!visible) return;
      const t = clock.getElapsedTime();
      globe.rotation.y += (baseY + Math.sin(t * 0.12) * 0.35 + pointerX * 0.12 - globe.rotation.y) * 0.04;
      globe.rotation.x += (0.32 + pointerY * 0.06 - globe.rotation.x) * 0.04;
      traveller.position.copy(curve.getPoint((t * 0.16) % 1));
      renderer.render(scene, camera);
    };

    if (reduced) {
      traveller.position.copy(curve.getPoint(0.5));
      renderer.render(scene, camera);
    } else {
      frame();
    }

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onPointer);
      scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        mesh.geometry?.dispose();
        const mat = mesh.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
        else mat?.dispose();
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={host} aria-hidden className={`pointer-events-none ${className}`} />;
}
