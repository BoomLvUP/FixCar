"use client";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { Eye, RotateCw, Lightbulb, Sparkles, CheckCircle2, Wrench } from "lucide-react";

interface Car3DViewerProps {
  vehicleName?: string;
  onInspectPart?: (part: "tires" | "engine" | "brakes") => void;
}

const CAR_COLORS = [
  { name: "Pearl White", hex: 0xf1f5f9, css: "#f1f5f9" },
  { name: "Racing Red", hex: 0xdc2626, css: "#dc2626" },
  { name: "Electric Blue", hex: 0x2563eb, css: "#2563eb" },
  { name: "Midnight Black", hex: 0x111827, css: "#111827" },
  { name: "Nardo Grey", hex: 0x64748b, css: "#64748b" },
];

export default function Car3DViewer({ vehicleName, onInspectPart }: Car3DViewerProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [selectedColor, setSelectedColor] = useState(CAR_COLORS[2]); // Default Electric Blue
  const [headlightsOn, setHeadlightsOn] = useState(true);
  const [autoRotate, setAutoRotate] = useState(true);
  const [activePin, setActivePin] = useState<string | null>(null);

  // References to 3D objects
  const carBodyMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const headlightsLightsRef = useRef<THREE.SpotLight[]>([]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const width = mount.clientWidth || 320;
    const height = 220;

    // 1. Scene & Camera
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0f1d);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(4.5, 2.5, 4.5);
    camera.lookAt(0, 0.4, 0);

    // 2. Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    mount.appendChild(renderer.domElement);

    // 3. Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.2);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0xffffff, 2.0);
    dirLight1.position.set(5, 8, 5);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0x38bdf8, 1.0);
    dirLight2.position.set(-5, 4, -5);
    scene.add(dirLight2);

    // 4. Ground Shadow Grid
    const grid = new THREE.GridHelper(10, 20, 0x1e293b, 0x0f172a);
    grid.position.y = -0.01;
    scene.add(grid);

    // 5. Build Procedural Stylized Sports Car Group
    const carGroup = new THREE.Group();

    // Car Body Material
    const carMat = new THREE.MeshStandardMaterial({
      color: selectedColor.hex,
      roughness: 0.2,
      metalness: 0.8,
    });
    carBodyMatRef.current = carMat;

    // Lower Chassis
    const lowerBodyGeo = new THREE.BoxGeometry(2.8, 0.5, 1.3);
    const lowerBody = new THREE.Mesh(lowerBodyGeo, carMat);
    lowerBody.position.y = 0.45;
    carGroup.add(lowerBody);

    // Cabin / Roof
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.1,
      metalness: 0.9,
      transparent: true,
      opacity: 0.85,
    });
    const cabinGeo = new THREE.BoxGeometry(1.4, 0.45, 1.15);
    const cabin = new THREE.Mesh(cabinGeo, glassMat);
    cabin.position.set(-0.15, 0.85, 0);
    carGroup.add(cabin);

    // Wheels (4 wheels)
    const wheelGeo = new THREE.CylinderGeometry(0.26, 0.26, 0.2, 24);
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.8 });
    const rimMat = new THREE.MeshStandardMaterial({ color: 0xd4d4d8, metalness: 0.9, roughness: 0.2 });

    const wheelPositions = [
      { x: 0.85, z: 0.65 },
      { x: 0.85, z: -0.65 },
      { x: -0.85, z: 0.65 },
      { x: -0.85, z: -0.65 },
    ];

    wheelPositions.forEach((pos) => {
      const tire = new THREE.Mesh(wheelGeo, wheelMat);
      tire.rotation.x = Math.PI / 2;
      tire.position.set(pos.x, 0.26, pos.z);

      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.21, 16), rimMat);
      tire.add(rim);
      carGroup.add(tire);
    });

    // Headlights (Twin front LED lights)
    const headlightGeo = new THREE.BoxGeometry(0.08, 0.1, 0.24);
    const headlightMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

    const leftHeadlight = new THREE.Mesh(headlightGeo, headlightMat);
    leftHeadlight.position.set(1.4, 0.48, 0.42);
    carGroup.add(leftHeadlight);

    const rightHeadlight = new THREE.Mesh(headlightGeo, headlightMat);
    rightHeadlight.position.set(1.4, 0.48, -0.42);
    carGroup.add(rightHeadlight);

    // Headlight Spotlights
    const spot1 = new THREE.SpotLight(0x38bdf8, 4.0, 8, Math.PI / 6, 0.5);
    spot1.position.set(1.5, 0.48, 0.42);
    spot1.target.position.set(5, 0.1, 0.42);
    scene.add(spot1);
    scene.add(spot1.target);

    const spot2 = new THREE.SpotLight(0x38bdf8, 4.0, 8, Math.PI / 6, 0.5);
    spot2.position.set(1.5, 0.48, -0.42);
    spot2.target.position.set(5, 0.1, -0.42);
    scene.add(spot2);
    scene.add(spot2.target);

    headlightsLightsRef.current = [spot1, spot2];

    scene.add(carGroup);

    // 6. Interactive Touch & Drag Rotation Handling
    let isDragging = false;
    let previousMousePosition = { x: 0, y: 0 };
    let rotationVelocityY = 0;

    const onPointerDown = (e: MouseEvent | TouchEvent) => {
      isDragging = true;
      const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
      const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;
      previousMousePosition = { x: clientX, y: clientY };
    };

    const onPointerMove = (e: MouseEvent | TouchEvent) => {
      if (!isDragging) return;
      const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
      const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;

      const deltaX = clientX - previousMousePosition.x;
      carGroup.rotation.y += deltaX * 0.015;
      rotationVelocityY = deltaX * 0.015;

      previousMousePosition = { x: clientX, y: clientY };
    };

    const onPointerUp = () => {
      isDragging = false;
    };

    mount.addEventListener("mousedown", onPointerDown);
    mount.addEventListener("mousemove", onPointerMove);
    window.addEventListener("mouseup", onPointerUp);

    mount.addEventListener("touchstart", onPointerDown, { passive: true });
    mount.addEventListener("touchmove", onPointerMove, { passive: true });
    window.addEventListener("touchend", onPointerUp);

    // 7. Render Loop
    let reqId: number;
    const animate = () => {
      reqId = requestAnimationFrame(animate);

      // Auto-rotation when not dragging
      if (autoRotate && !isDragging) {
        carGroup.rotation.y += 0.008;
      } else if (!isDragging && Math.abs(rotationVelocityY) > 0.0001) {
        carGroup.rotation.y += rotationVelocityY;
        rotationVelocityY *= 0.92; // Damping
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(reqId);
      mount.removeEventListener("mousedown", onPointerDown);
      mount.removeEventListener("mousemove", onPointerMove);
      window.removeEventListener("mouseup", onPointerUp);
      mount.removeEventListener("touchstart", onPointerDown);
      mount.removeEventListener("touchmove", onPointerMove);
      window.removeEventListener("touchend", onPointerUp);
      if (mount.contains(renderer.domElement)) {
        mount.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, []);

  // Update Color
  useEffect(() => {
    if (carBodyMatRef.current) {
      carBodyMatRef.current.color.setHex(selectedColor.hex);
    }
  }, [selectedColor]);

  // Update Headlights
  useEffect(() => {
    headlightsLightsRef.current.forEach((light) => {
      light.intensity = headlightsOn ? 4.0 : 0.0;
    });
  }, [headlightsOn]);

  return (
    <div className="w-full bg-slate-950 rounded-3xl p-3 border border-slate-800 text-white shadow-xl relative overflow-hidden select-none">
      {/* 3D Header Bar */}
      <div className="flex items-center justify-between pb-2 px-1">
        <div className="flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-[11px] font-black text-slate-300">
            3D CAR INSPECTOR (360°)
          </span>
        </div>
        <div className="flex items-center gap-1">
          {/* Headlights Toggle */}
          <button
            onClick={() => setHeadlightsOn((prev) => !prev)}
            className={`p-1.5 rounded-xl text-xs transition active:scale-95 ${
              headlightsOn ? "bg-cyan-500/20 text-cyan-400" : "bg-slate-800 text-slate-400"
            }`}
            title="เปิด/ปิดไฟหน้า"
          >
            <Lightbulb size={14} />
          </button>

          {/* Auto Rotate Toggle */}
          <button
            onClick={() => setAutoRotate((prev) => !prev)}
            className={`p-1.5 rounded-xl text-xs transition active:scale-95 ${
              autoRotate ? "bg-blue-500/20 text-[#38bdf8]" : "bg-slate-800 text-slate-400"
            }`}
            title="หมุนอัตโนมัติ"
          >
            <RotateCw size={14} className={autoRotate ? "animate-spin" : ""} />
          </button>
        </div>
      </div>

      {/* 3D WebGL Canvas Container */}
      <div
        ref={mountRef}
        className="w-full h-[210px] rounded-2xl cursor-grab active:cursor-grabbing relative overflow-hidden flex items-center justify-center bg-gradient-to-b from-[#080d1a] to-[#04060c]"
      >
        <span className="absolute bottom-2 left-3 text-[10px] text-slate-400 pointer-events-none font-mono">
          🖐️ ใช้นิ้วลากเพื่อหมุน 360°
        </span>

        {/* Hotspots Overlay Buttons */}
        <div className="absolute top-2 right-2 flex flex-col gap-1.5 z-10">
          <button
            onClick={() => {
              setActivePin("engine");
              if (onInspectPart) onInspectPart("engine");
            }}
            className="px-2 py-1 bg-slate-900/90 hover:bg-indigo-600/90 text-white rounded-lg text-[10px] font-bold border border-slate-700 flex items-center gap-1 transition shadow-sm"
          >
            <span>⚡</span>
            <span>ห้องเครื่อง</span>
          </button>
          <button
            onClick={() => {
              setActivePin("tires");
              if (onInspectPart) onInspectPart("tires");
            }}
            className="px-2 py-1 bg-slate-900/90 hover:bg-blue-600/90 text-white rounded-lg text-[10px] font-bold border border-slate-700 flex items-center gap-1 transition shadow-sm"
          >
            <span>🛞</span>
            <span>ล้อ & ยาง</span>
          </button>
        </div>
      </div>

      {/* Hotspot Info Popup */}
      {activePin && (
        <div className="mt-2 p-2 bg-slate-900 border border-slate-700 rounded-xl text-xs flex items-center justify-between animate-in fade-in">
          <div className="flex items-center gap-2">
            <Wrench size={14} className="text-[#38bdf8] shrink-0" />
            <span className="text-[11px] text-slate-200 font-medium">
              {activePin === "engine"
                ? "ห้องเครื่อง: แบตเตอรี่ & น้ำมันเครื่องยนต์ปกติ"
                : "ล้อและยาง: แนะนำสลับยางทุก 10,000 กม."}
            </span>
          </div>
          <button
            onClick={() => setActivePin(null)}
            className="text-[10px] text-slate-400 hover:text-white ml-2"
          >
            ปิด
          </button>
        </div>
      )}

      {/* Color Palette Switcher */}
      <div className="mt-2.5 pt-2 border-t border-slate-800 flex items-center justify-between">
        <span className="text-[10px] font-bold text-slate-400">เลือกสีรถของคุณ:</span>
        <div className="flex items-center gap-1.5">
          {CAR_COLORS.map((c) => (
            <button
              key={c.name}
              onClick={() => setSelectedColor(c)}
              className={`w-5 h-5 rounded-full border transition-all active:scale-90 ${
                selectedColor.name === c.name
                  ? "ring-2 ring-[#38bdf8] scale-110 border-white"
                  : "border-slate-700 hover:scale-105"
              }`}
              style={{ backgroundColor: c.css }}
              title={c.name}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
