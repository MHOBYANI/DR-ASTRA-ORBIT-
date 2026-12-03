import React, { useEffect, useRef, useState } from 'react';
import {
  Accessibility,
  Box,
  Eye,
  Layers,
  MessageSquare,
  MousePointerClick,
  Radio,
  RotateCcw,
  RotateCw,
  Scan,
  Volume2,
} from 'lucide-react';
import * as THREE from 'three';
import { BODY_REGIONS } from '../../data/medicalExplanations';
import {
  AccessibilityProfile,
  BodyRegionId,
  HealthDataMap,
  HealthStatus,
  TabId,
} from '../../types/astraOrbit';

interface BodyMapTabProps {
  selectedBodyRegion: BodyRegionId;
  onSelectRegion: (region: BodyRegionId) => void;
  healthData: HealthDataMap;
  accessibility: AccessibilityProfile;
  onUpdateAccessibility: (patch: Partial<AccessibilityProfile>) => void;
  onSpeakText: (text: string) => void;
  onAskDrAstraAboutRegion: (regionName: string) => void;
  onSelectTab: (tabId: TabId) => void;
}

const REGION_ORDER: BodyRegionId[] = [
  'head',
  'eyes',
  'cardiovascular',
  'immune',
  'arms',
  'legs',
  'prosthetic',
];

function getRegionStatus(
  region: BodyRegionId,
  healthData: HealthDataMap,
  accessibility: AccessibilityProfile
): HealthStatus {
  if (region === 'prosthetic') {
    if (accessibility.socketStatus === 'Pressure Sore Risk') return 'red';
    if (accessibility.socketStatus === 'Fluid-Shift Tightness') return 'yellow';
    return 'green';
  }
  const keys = BODY_REGIONS[region].relatedMetrics;
  let worst: HealthStatus = 'green';
  for (const key of keys) {
    const st = healthData[key]?.status;
    if (st === 'red') return 'red';
    if (st === 'yellow') worst = 'yellow';
  }
  return worst;
}

function getStatusColorHex(status: HealthStatus): number {
  if (status === 'red') return 0xef4444;
  if (status === 'yellow') return 0xf59e0b;
  return 0x10b981;
}

export const BodyMapTab: React.FC<BodyMapTabProps> = ({
  selectedBodyRegion,
  onSelectRegion,
  healthData,
  accessibility,
  onUpdateAccessibility,
  onSpeakText,
  onAskDrAstraAboutRegion,
}) => {
  const [viewMode, setViewMode] = useState<'3d' | '2d'>('3d');
  const [hoveredRegion, setHoveredRegion] = useState<BodyRegionId | null>(null);

  const canvasContainerRef = useRef<HTMLDivElement | null>(null);
  const hologramGroupRef = useRef<THREE.Group | null>(null);
  const regionMeshesRef = useRef<Record<BodyRegionId, THREE.Mesh[]>>({
    head: [],
    eyes: [],
    cardiovascular: [],
    immune: [],
    arms: [],
    legs: [],
    prosthetic: [],
  });
  const onSelectRegionRef = useRef(onSelectRegion);
  onSelectRegionRef.current = onSelectRegion;

  const rotateHologram = (deltaRadians: number) => {
    if (hologramGroupRef.current) {
      hologramGroupRef.current.rotation.y += deltaRadians;
    }
  };

  // Build interactive Three.js 3D body scanner with Raycaster clicking
  useEffect(() => {
    if (viewMode !== '3d' || !canvasContainerRef.current) return;

    const mount = canvasContainerRef.current;
    mount.innerHTML = '';

    const width = mount.clientWidth || 380;
    const height = 430;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 1000);
    camera.position.z = 7.2;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(window.devicePixelRatio);
    mount.appendChild(renderer.domElement);

    const hologramGroup = new THREE.Group();
    hologramGroupRef.current = hologramGroup;
    const clickableMeshes: THREE.Mesh[] = [];
    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];

    const createPart = (
      region: BodyRegionId,
      geometry: THREE.BufferGeometry,
      position: [number, number, number],
      rotationZ = 0
    ) => {
      const mat = new THREE.MeshBasicMaterial({
        color: 0x06b6d4,
        wireframe: true,
        transparent: true,
        opacity: 0.5,
      });
      const mesh = new THREE.Mesh(geometry, mat);
      mesh.position.set(...position);
      mesh.rotation.z = rotationZ;
      mesh.userData = { region };
      geometries.push(geometry);
      materials.push(mat);
      clickableMeshes.push(mesh);
      regionMeshesRef.current[region].push(mesh);
      hologramGroup.add(mesh);
      return mesh;
    };

    regionMeshesRef.current = {
      head: [],
      eyes: [],
      cardiovascular: [],
      immune: [],
      arms: [],
      legs: [],
      prosthetic: [],
    };

    // Head
    createPart('head', new THREE.SphereGeometry(0.54, 18, 18), [0, 2.32, 0]);

    // Eyes
    const eyeGeoL = new THREE.SphereGeometry(0.11, 12, 12);
    const eyeMatL = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.9,
    });
    const leftEye = new THREE.Mesh(eyeGeoL, eyeMatL);
    leftEye.position.set(-0.2, 2.38, 0.48);
    leftEye.userData = { region: 'eyes' };
    geometries.push(eyeGeoL);
    materials.push(eyeMatL);
    clickableMeshes.push(leftEye);
    regionMeshesRef.current.eyes.push(leftEye);
    hologramGroup.add(leftEye);

    const eyeGeoR = new THREE.SphereGeometry(0.11, 12, 12);
    const eyeMatR = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.9,
    });
    const rightEye = new THREE.Mesh(eyeGeoR, eyeMatR);
    rightEye.position.set(0.2, 2.38, 0.48);
    rightEye.userData = { region: 'eyes' };
    geometries.push(eyeGeoR);
    materials.push(eyeMatR);
    clickableMeshes.push(rightEye);
    regionMeshesRef.current.eyes.push(rightEye);
    hologramGroup.add(rightEye);

    // Chest / Heart (upper torso)
    createPart('cardiovascular', new THREE.CylinderGeometry(0.56, 0.47, 1.0, 14), [0, 1.32, 0]);

    // Abdomen / Immune (lower torso)
    createPart('immune', new THREE.CylinderGeometry(0.46, 0.39, 0.95, 14), [0, 0.32, 0]);

    // Arms (left & right; if upperLimbProsthesis is active, right forearm maps to prosthetic socket)
    createPart('arms', new THREE.CylinderGeometry(0.17, 0.14, 1.75, 10), [-0.96, 1.02, 0], 0.16);
    if (accessibility.mobilityProfile === 'upperLimbProsthesis') {
      createPart('arms', new THREE.CylinderGeometry(0.17, 0.15, 0.85, 10), [0.88, 1.44, 0], -0.16);
      createPart(
        'prosthetic',
        new THREE.CylinderGeometry(0.16, 0.12, 0.92, 12),
        [1.04, 0.60, 0],
        -0.16
      );
    } else {
      createPart('arms', new THREE.CylinderGeometry(0.17, 0.14, 1.75, 10), [0.96, 1.02, 0], -0.16);
    }

    // Legs (left & right; lower leg maps to prosthetic socket cuff)
    createPart('legs', new THREE.CylinderGeometry(0.22, 0.15, 2.15, 10), [-0.36, -1.25, 0]);
    if (accessibility.mobilityProfile === 'upperLimbProsthesis') {
      createPart('legs', new THREE.CylinderGeometry(0.22, 0.15, 2.15, 10), [0.36, -1.25, 0]);
    } else {
      createPart('legs', new THREE.CylinderGeometry(0.22, 0.18, 1.05, 10), [0.36, -0.7, 0]);
      createPart('prosthetic', new THREE.CylinderGeometry(0.18, 0.14, 1.05, 12), [0.36, -1.78, 0]);
    }

    // Base holographic ring
    const ringGeo = new THREE.TorusGeometry(2.25, 0.025, 16, 100);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x06b6d4,
      transparent: true,
      opacity: 0.35,
    });
    const ring1 = new THREE.Mesh(ringGeo, ringMat);
    ring1.position.y = -2.35;
    ring1.rotation.x = Math.PI / 2;
    geometries.push(ringGeo);
    materials.push(ringMat);
    hologramGroup.add(ring1);

    scene.add(hologramGroup);
    scene.add(new THREE.AmbientLight(0xffffff, 1));

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    let animationFrameId = 0;
    let isDragging = false;
    let dragDistance = 0;
    let prevMouseX = 0;
    let isHovered = false;

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      if (!isDragging && !isHovered) {
        hologramGroup.rotation.y += 0.005;
      }
      ring1.rotation.z += 0.01;
      renderer.render(scene, camera);
    };
    animate();

    const updatePointer = (e: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const pickRegion = (e: MouseEvent): BodyRegionId | null => {
      updatePointer(e);
      raycaster.setFromCamera(pointer, camera);
      const intersects = raycaster.intersectObjects(clickableMeshes, false);
      if (intersects.length > 0) {
        return (intersects[0].object.userData.region as BodyRegionId) || null;
      }
      return null;
    };

    const onMouseDown = (e: MouseEvent) => {
      isDragging = true;
      dragDistance = 0;
      prevMouseX = e.clientX;
    };

    const onMouseMove = (e: MouseEvent) => {
      if (isDragging) {
        const deltaX = e.clientX - prevMouseX;
        dragDistance += Math.abs(deltaX);
        hologramGroup.rotation.y += deltaX * 0.01;
        prevMouseX = e.clientX;
        return;
      }
      const hit = pickRegion(e);
      isHovered = hit !== null;
      setHoveredRegion(hit);
      renderer.domElement.style.cursor = hit ? 'pointer' : 'grab';
    };

    const onMouseUp = (e: MouseEvent) => {
      if (!isDragging) return;
      isDragging = false;
      if (dragDistance < 6) {
        const hit = pickRegion(e);
        if (hit) {
          onSelectRegionRef.current(hit);
        }
      }
    };

    const onMouseLeave = () => {
      isHovered = false;
      setHoveredRegion(null);
    };

    const domElem = renderer.domElement;
    domElem.addEventListener('mousedown', onMouseDown);
    domElem.addEventListener('mousemove', onMouseMove);
    domElem.addEventListener('mouseleave', onMouseLeave);
    window.addEventListener('mouseup', onMouseUp);

    const handleResize = () => {
      if (!mount) return;
      const w = mount.clientWidth || 380;
      camera.aspect = w / height;
      camera.updateProjectionMatrix();
      renderer.setSize(w, height);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationFrameId);
      domElem.removeEventListener('mousedown', onMouseDown);
      domElem.removeEventListener('mousemove', onMouseMove);
      domElem.removeEventListener('mouseleave', onMouseLeave);
      window.removeEventListener('mouseup', onMouseUp);
      window.removeEventListener('resize', handleResize);
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      renderer.dispose();
      hologramGroupRef.current = null;
      if (mount) mount.innerHTML = '';
    };
  }, [viewMode, accessibility.mobilityProfile]);

  // Update 3D mesh colors on selection, hover, or health status change
  useEffect(() => {
    if (viewMode !== '3d') return;
    REGION_ORDER.forEach((region) => {
      const meshes = regionMeshesRef.current[region] || [];
      const isSelected = selectedBodyRegion === region;
      const isHovered = hoveredRegion === region;
      const status = getRegionStatus(region, healthData, accessibility);
      const statusHex = getStatusColorHex(status);

      meshes.forEach((mesh) => {
        const mat = mesh.material as THREE.MeshBasicMaterial;
        if (isSelected) {
          mat.color.setHex(
            region === 'eyes' ? 0x38bdf8 : region === 'prosthetic' ? 0xa78bfa : statusHex
          );
          mat.opacity = 1.0;
        } else if (isHovered) {
          mat.color.setHex(0x67e8f9);
          mat.opacity = 0.85;
        } else {
          mat.color.setHex(
            region === 'prosthetic' && accessibility.mobilityProfile !== 'standard'
              ? 0x818cf8
              : status === 'green'
              ? 0x06b6d4
              : statusHex
          );
          mat.opacity = status === 'green' ? 0.45 : 0.72;
        }
      });
    });
  }, [selectedBodyRegion, hoveredRegion, healthData, accessibility, viewMode]);

  const activeRegion = BODY_REGIONS[selectedBodyRegion];
  const activeStatus = getRegionStatus(selectedBodyRegion, healthData, accessibility);

  const svgFillFor = (region: BodyRegionId) => {
    const isSelected = selectedBodyRegion === region;
    const isHovered = hoveredRegion === region;
    const status = getRegionStatus(region, healthData, accessibility);
    if (isSelected) {
      if (region === 'prosthetic') return 'rgba(129, 140, 248, 0.45)';
      return status === 'red'
        ? 'rgba(239, 68, 68, 0.45)'
        : status === 'yellow'
        ? 'rgba(245, 158, 11, 0.45)'
        : 'rgba(6, 182, 212, 0.45)';
    }
    if (isHovered) return 'rgba(103, 232, 249, 0.30)';
    if (status === 'red') return 'rgba(239, 68, 68, 0.18)';
    if (status === 'yellow') return 'rgba(245, 158, 11, 0.18)';
    return region === 'prosthetic' ? 'rgba(129, 140, 248, 0.16)' : 'rgba(6, 182, 212, 0.10)';
  };

  const svgStrokeFor = (region: BodyRegionId) => {
    const isSelected = selectedBodyRegion === region;
    const status = getRegionStatus(region, healthData, accessibility);
    if (isSelected) return region === 'prosthetic' ? '#a5b4fc' : '#22d3ee';
    if (status === 'red') return '#ef4444';
    if (status === 'yellow') return '#f59e0b';
    return region === 'prosthetic' ? '#818cf8' : '#0891b2';
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="bg-[#121214] border border-[#27272a] p-6 rounded-2xl shadow-xl flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Scan className="w-6 h-6 text-cyan-400 animate-pulse" />
            <h2 className="text-xl font-bold text-white">
              Interactive 2D / 3D Full-Body &amp; Parastronaut Scanner
            </h2>
          </div>
          <p className="text-xs text-slate-400">
            Click directly on <strong>Head</strong>, <strong>Eyes</strong>, <strong>Chest / Heart</strong>, <strong>Abdomen</strong>, <strong>Arms</strong>, <strong>Legs</strong>, or <strong>Prosthetic / Socket</strong> in 3D or 2D mode.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="bg-[#18181b] border border-[#27272a] p-1 rounded-xl flex items-center gap-1">
            <button
              type="button"
              onClick={() => setViewMode('3d')}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold flex items-center gap-1.5 transition ${
                viewMode === '3d'
                  ? 'bg-cyan-500 text-slate-950 shadow'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Box className="w-3.5 h-3.5" /> 3D Hologram
            </button>
            <button
              type="button"
              onClick={() => setViewMode('2d')}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold flex items-center gap-1.5 transition ${
                viewMode === '2d'
                  ? 'bg-cyan-500 text-slate-950 shadow'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Layers className="w-3.5 h-3.5" /> 2D Clickable Map
            </button>
          </div>

          <span className="text-xs font-mono uppercase bg-cyan-500/20 text-cyan-300 px-3 py-1.5 rounded-xl border border-cyan-800/40 font-bold">
            {activeRegion.shortLabel}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 bg-[#121214] border border-[#27272a] p-4 rounded-2xl shadow-xl flex flex-col items-center justify-center relative overflow-hidden">
          <div className="w-full flex items-center justify-between mb-2 z-10">
            <div className="text-[10px] font-mono uppercase bg-[#18181b] text-cyan-400 px-2.5 py-1 rounded border border-cyan-800/40 flex items-center gap-1">
              <Radio className="w-3 h-3 animate-spin" />
              {viewMode === '3d' ? 'Interactive 3D Body' : 'Interactive 2D Body Map'}
            </div>
            <div className="text-[11px] font-mono text-slate-300 bg-[#18181b] px-2.5 py-1 rounded border border-[#27272a] flex items-center gap-1">
              <MousePointerClick className="w-3.5 h-3.5 text-cyan-400" />
              {hoveredRegion ? BODY_REGIONS[hoveredRegion].shortLabel : 'Click a body part'}
            </div>
          </div>

          {viewMode === '3d' ? (
            <div
              ref={canvasContainerRef}
              className="w-full h-[430px] flex items-center justify-center"
            ></div>
          ) : (
            <div className="w-full h-[430px] flex items-center justify-center relative select-none">
              <svg
                viewBox="0 0 320 420"
                className="w-full h-full max-w-[340px]"
                role="img"
                aria-label="Interactive 2D astronaut body map"
              >
                <defs>
                  <pattern id="grid2d" width="24" height="24" patternUnits="userSpaceOnUse">
                    <path
                      d="M 24 0 L 0 0 0 24"
                      fill="none"
                      stroke="rgba(6,182,212,0.08)"
                      strokeWidth="1"
                    />
                  </pattern>
                </defs>
                <rect width="320" height="420" rx="16" fill="url(#grid2d)" />

                {/* Head */}
                <g
                  onClick={() => onSelectRegion('head')}
                  onMouseEnter={() => setHoveredRegion('head')}
                  onMouseLeave={() => setHoveredRegion(null)}
                  className="cursor-pointer transition-all"
                >
                  <circle
                    cx="160"
                    cy="58"
                    r="34"
                    fill={svgFillFor('head')}
                    stroke={svgStrokeFor('head')}
                    strokeWidth={selectedBodyRegion === 'head' ? 3 : 2}
                  />
                </g>

                {/* Eyes */}
                <g
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectRegion('eyes');
                  }}
                  onMouseEnter={() => setHoveredRegion('eyes')}
                  onMouseLeave={() => setHoveredRegion(null)}
                  className="cursor-pointer"
                >
                  <rect
                    x="136"
                    y="45"
                    width="48"
                    height="18"
                    rx="9"
                    fill={
                      selectedBodyRegion === 'eyes'
                        ? 'rgba(56,189,248,0.45)'
                        : 'rgba(56,189,248,0.22)'
                    }
                    stroke={selectedBodyRegion === 'eyes' ? '#38bdf8' : '#0ea5e9'}
                    strokeWidth={selectedBodyRegion === 'eyes' ? 2.5 : 1.5}
                  />
                  <circle cx="149" cy="54" r="4" fill="#e0f2fe" />
                  <circle cx="171" cy="54" r="4" fill="#e0f2fe" />
                </g>

                {/* Neck */}
                <rect
                  x="148"
                  y="92"
                  width="24"
                  height="14"
                  rx="4"
                  fill="rgba(6,182,212,0.12)"
                  stroke="#0e7490"
                />

                {/* Chest / Heart */}
                <g
                  onClick={() => onSelectRegion('cardiovascular')}
                  onMouseEnter={() => setHoveredRegion('cardiovascular')}
                  onMouseLeave={() => setHoveredRegion(null)}
                  className="cursor-pointer"
                >
                  <path
                    d="M 114 108 L 206 108 L 198 188 L 122 188 Z"
                    fill={svgFillFor('cardiovascular')}
                    stroke={svgStrokeFor('cardiovascular')}
                    strokeWidth={selectedBodyRegion === 'cardiovascular' ? 3 : 2}
                  />
                  <circle
                    cx="172"
                    cy="145"
                    r="10"
                    fill="rgba(244,63,94,0.45)"
                    stroke="#fb7185"
                    strokeWidth="1.5"
                  />
                </g>

                {/* Abdomen / Immune */}
                <g
                  onClick={() => onSelectRegion('immune')}
                  onMouseEnter={() => setHoveredRegion('immune')}
                  onMouseLeave={() => setHoveredRegion(null)}
                  className="cursor-pointer"
                >
                  <path
                    d="M 122 192 L 198 192 L 192 262 L 128 262 Z"
                    fill={svgFillFor('immune')}
                    stroke={svgStrokeFor('immune')}
                    strokeWidth={selectedBodyRegion === 'immune' ? 3 : 2}
                  />
                </g>

                {/* Left Arm */}
                <g
                  onClick={() => onSelectRegion('arms')}
                  onMouseEnter={() => setHoveredRegion('arms')}
                  onMouseLeave={() => setHoveredRegion(null)}
                  className="cursor-pointer"
                >
                  <rect
                    x="74"
                    y="112"
                    width="32"
                    height="136"
                    rx="14"
                    transform="rotate(7 90 180)"
                    fill={svgFillFor('arms')}
                    stroke={svgStrokeFor('arms')}
                    strokeWidth={selectedBodyRegion === 'arms' ? 3 : 2}
                  />
                </g>

                {/* Right Arm (splits into prosthetic cuff if upperLimbProsthesis) */}
                {accessibility.mobilityProfile === 'upperLimbProsthesis' ? (
                  <>
                    <rect
                      x="214"
                      y="112"
                      width="32"
                      height="66"
                      rx="12"
                      transform="rotate(-7 230 145)"
                      fill={svgFillFor('arms')}
                      stroke={svgStrokeFor('arms')}
                      strokeWidth={selectedBodyRegion === 'arms' ? 3 : 2}
                      onClick={() => onSelectRegion('arms')}
                      className="cursor-pointer"
                    />
                    <rect
                      x="220"
                      y="180"
                      width="30"
                      height="68"
                      rx="10"
                      transform="rotate(-7 235 214)"
                      fill={svgFillFor('prosthetic')}
                      stroke={svgStrokeFor('prosthetic')}
                      strokeWidth={selectedBodyRegion === 'prosthetic' ? 3 : 2}
                      onClick={() => onSelectRegion('prosthetic')}
                      className="cursor-pointer"
                    />
                  </>
                ) : (
                  <rect
                    x="214"
                    y="112"
                    width="32"
                    height="136"
                    rx="14"
                    transform="rotate(-7 230 180)"
                    fill={svgFillFor('arms')}
                    stroke={svgStrokeFor('arms')}
                    strokeWidth={selectedBodyRegion === 'arms' ? 3 : 2}
                    onClick={() => onSelectRegion('arms')}
                    className="cursor-pointer"
                  />
                )}

                {/* Left Leg */}
                <g
                  onClick={() => onSelectRegion('legs')}
                  onMouseEnter={() => setHoveredRegion('legs')}
                  onMouseLeave={() => setHoveredRegion(null)}
                  className="cursor-pointer"
                >
                  <rect
                    x="126"
                    y="268"
                    width="30"
                    height="132"
                    rx="13"
                    fill={svgFillFor('legs')}
                    stroke={svgStrokeFor('legs')}
                    strokeWidth={selectedBodyRegion === 'legs' ? 3 : 2}
                  />
                </g>

                {/* Right Leg (with lower prosthetic socket zone) */}
                {accessibility.mobilityProfile === 'upperLimbProsthesis' ? (
                  <rect
                    x="164"
                    y="268"
                    width="30"
                    height="132"
                    rx="13"
                    fill={svgFillFor('legs')}
                    stroke={svgStrokeFor('legs')}
                    strokeWidth={selectedBodyRegion === 'legs' ? 3 : 2}
                    onClick={() => onSelectRegion('legs')}
                    className="cursor-pointer"
                  />
                ) : (
                  <>
                    <rect
                      x="164"
                      y="268"
                      width="30"
                      height="64"
                      rx="10"
                      fill={svgFillFor('legs')}
                      stroke={svgStrokeFor('legs')}
                      strokeWidth={selectedBodyRegion === 'legs' ? 3 : 2}
                      onClick={() => onSelectRegion('legs')}
                      className="cursor-pointer"
                    />
                    <rect
                      x="164"
                      y="336"
                      width="30"
                      height="64"
                      rx="10"
                      fill={svgFillFor('prosthetic')}
                      stroke={svgStrokeFor('prosthetic')}
                      strokeWidth={selectedBodyRegion === 'prosthetic' ? 3 : 2}
                      onClick={() => onSelectRegion('prosthetic')}
                      className="cursor-pointer"
                    />
                  </>
                )}

                {/* Callout labels */}
                <g onClick={() => onSelectRegion('head')} className="cursor-pointer">
                  <line x1="194" y1="40" x2="232" y2="28" stroke="#22d3ee" strokeWidth="1" />
                  <text x="236" y="32" fill="#e2e8f0" fontSize="11" fontFamily="monospace">Head</text>
                </g>
                <g onClick={() => onSelectRegion('eyes')} className="cursor-pointer">
                  <line x1="136" y1="54" x2="88" y2="54" stroke="#38bdf8" strokeWidth="1" />
                  <text x="42" y="58" fill="#7dd3fc" fontSize="11" fontFamily="monospace">Eyes</text>
                </g>
                <g onClick={() => onSelectRegion('cardiovascular')} className="cursor-pointer">
                  <line x1="204" y1="142" x2="246" y2="128" stroke="#22d3ee" strokeWidth="1" />
                  <text x="249" y="132" fill="#e2e8f0" fontSize="11" fontFamily="monospace">Heart</text>
                </g>
                <g onClick={() => onSelectRegion('arms')} className="cursor-pointer">
                  <line x1="76" y1="184" x2="46" y2="184" stroke="#22d3ee" strokeWidth="1" />
                  <text x="10" y="188" fill="#e2e8f0" fontSize="11" fontFamily="monospace">Arms</text>
                </g>
                <g onClick={() => onSelectRegion('immune')} className="cursor-pointer">
                  <line x1="196" y1="228" x2="246" y2="228" stroke="#22d3ee" strokeWidth="1" />
                  <text x="249" y="232" fill="#e2e8f0" fontSize="11" fontFamily="monospace">Immune</text>
                </g>
                <g onClick={() => onSelectRegion('legs')} className="cursor-pointer">
                  <line x1="126" y1="310" x2="72" y2="310" stroke="#22d3ee" strokeWidth="1" />
                  <text x="34" y="314" fill="#e2e8f0" fontSize="11" fontFamily="monospace">Legs</text>
                </g>
                <g onClick={() => onSelectRegion('prosthetic')} className="cursor-pointer">
                  <line x1="194" y1="368" x2="238" y2="368" stroke="#a5b4fc" strokeWidth="1" />
                  <text x="241" y="372" fill="#c7d2fe" fontSize="11" fontFamily="monospace">Socket</text>
                </g>
              </svg>
            </div>
          )}

          {/* Accessible 3D rotation buttons (no drag required) */}
          {viewMode === '3d' && (
            <div className="flex items-center justify-center gap-2 mt-1">
              <button
                type="button"
                onClick={() => rotateHologram(-0.45)}
                className="bg-[#18181b] hover:bg-[#27272a] border border-[#27272a] text-slate-300 text-[11px] font-mono px-2.5 py-1 rounded-lg flex items-center gap-1 transition"
                title="Rotate 3D model left without mouse drag"
              >
                <RotateCcw className="w-3 h-3 text-cyan-400" /> Rotate Left
              </button>
              <button
                type="button"
                onClick={() => rotateHologram(0.45)}
                className="bg-[#18181b] hover:bg-[#27272a] border border-[#27272a] text-slate-300 text-[11px] font-mono px-2.5 py-1 rounded-lg flex items-center gap-1 transition"
                title="Rotate 3D model right without mouse drag"
              >
                Rotate Right <RotateCw className="w-3 h-3 text-cyan-400" />
              </button>
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 w-full mt-4">
            {REGION_ORDER.map((regionId) => {
              const reg = BODY_REGIONS[regionId];
              const st = getRegionStatus(regionId, healthData, accessibility);
              const dotColor =
                st === 'red' ? 'bg-red-400' : st === 'yellow' ? 'bg-amber-400' : 'bg-emerald-400';

              return (
                <button
                  key={regionId}
                  onClick={() => onSelectRegion(regionId)}
                  className={`text-[11px] font-mono py-2 px-2.5 rounded-xl border text-center transition flex items-center justify-center gap-1.5 ${
                    selectedBodyRegion === regionId
                      ? 'bg-cyan-500 text-slate-950 font-bold border-cyan-400 shadow-md shadow-cyan-500/20'
                      : 'bg-[#18181b] text-slate-300 border-[#27272a] hover:border-slate-500'
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full flex-shrink-0 ${
                      selectedBodyRegion === regionId ? 'bg-slate-950' : dotColor
                    }`}
                  />
                  {regionId === 'eyes' && <Eye className="w-3 h-3 flex-shrink-0" />}
                  {regionId === 'prosthetic' && <Accessibility className="w-3 h-3 flex-shrink-0" />}
                  <span className="truncate">{reg.shortLabel}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-7 bg-[#121214] border border-[#27272a] p-6 rounded-2xl shadow-xl flex flex-col justify-between">
          {activeRegion && (
            <div className="space-y-5">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <span className="text-xs font-mono px-2.5 py-1 rounded-md bg-[#18181b] text-cyan-300 border border-cyan-800/40 uppercase">
                    Space Hazard: {activeRegion.hazard}
                  </span>
                  <span
                    className={`text-xs font-mono font-bold uppercase px-2.5 py-1 rounded-md border ${
                      activeStatus === 'red'
                        ? 'bg-red-950/50 text-red-300 border-red-700/50'
                        : activeStatus === 'yellow'
                        ? 'bg-amber-950/50 text-amber-300 border-amber-700/50'
                        : 'bg-emerald-950/50 text-emerald-300 border-emerald-700/50'
                    }`}
                  >
                    Status:{' '}
                    {activeStatus === 'green'
                      ? 'Nominal'
                      : activeStatus === 'yellow'
                      ? 'Watch / Prevent'
                      : 'Action Needed'}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-2xl font-black text-white">{activeRegion.name}</h3>
                  <button
                    type="button"
                    onClick={() =>
                      onSpeakText(
                        `${activeRegion.name}. Symptoms: ${activeRegion.symptom}. What to do: ${activeRegion.action}`
                      )
                    }
                    className="bg-[#18181b] hover:bg-[#27272a] border border-[#27272a] text-cyan-300 px-3 py-1.5 rounded-lg text-xs font-mono flex items-center gap-1.5 flex-shrink-0 transition"
                    title="Read this body region guide aloud"
                  >
                    <Volume2 className="w-3.5 h-3.5" /> Read Aloud
                  </button>
                </div>
              </div>

              {/* Prosthetic Socket Fit Control (Parastronaut Support) */}
              {(selectedBodyRegion === 'prosthetic' ||
                accessibility.mobilityProfile !== 'standard') && (
                <div className="bg-indigo-950/25 border border-indigo-700/40 p-4 rounded-xl space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono text-indigo-300 font-bold flex items-center gap-1.5">
                      <Accessibility className="w-4 h-4" /> PAR-ASTRONAUT SOCKET &amp; LIMB FIT LOG
                    </span>
                    <span className="text-[11px] font-mono text-slate-300">
                      {accessibility.socketStatus}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        'Nominal Fit',
                        'Fluid-Shift Tightness',
                        'Pressure Sore Risk',
                      ] as const
                    ).map((fit) => (
                      <button
                        key={fit}
                        type="button"
                        onClick={() => onUpdateAccessibility({ socketStatus: fit })}
                        className={`text-[11px] font-mono py-1.5 px-2 rounded-lg border transition ${
                          accessibility.socketStatus === fit
                            ? 'bg-indigo-500 text-slate-950 font-bold border-indigo-400'
                            : 'bg-[#18181b] text-slate-300 border-[#27272a] hover:border-indigo-500/50'
                        }`}
                      >
                        {fit}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Linked xEHR Telemetry Pills */}
              <div className="flex flex-wrap gap-2">
                {activeRegion.relatedMetrics.map((metricKey) => {
                  const m = healthData[metricKey];
                  return (
                    <div
                      key={metricKey}
                      className="bg-[#18181b] border border-[#27272a] px-3 py-1.5 rounded-lg text-xs font-mono flex items-center gap-2"
                    >
                      <span className="text-slate-400 uppercase">
                        {metricKey.replace(/([A-Z])/g, ' $1')}:
                      </span>
                      <span className="text-cyan-300 font-bold">
                        {m.value} {m.unit}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="space-y-4">
                <div className="bg-[#18181b] p-4 rounded-xl border border-[#27272a]">
                  <h4 className="text-xs font-mono text-slate-400 uppercase mb-1">
                    What Astronauts Notice (Symptoms)
                  </h4>
                  <p className="text-sm text-slate-200 font-medium">{activeRegion.symptom}</p>
                </div>

                <div className="bg-[#18181b] p-4 rounded-xl border border-[#27272a]">
                  <h4 className="text-xs font-mono text-slate-400 uppercase mb-1">
                    How to Check It in Space
                  </h4>
                  <p className="text-sm text-slate-200 font-medium">{activeRegion.measure}</p>
                </div>

                <div className="bg-cyan-950/20 p-4 rounded-xl border border-cyan-800/40">
                  <h4 className="text-xs font-mono text-cyan-400 uppercase mb-1">
                    What to Do Right Now
                  </h4>
                  <p className="text-sm text-cyan-100 font-medium">{activeRegion.action}</p>
                </div>
              </div>
            </div>
          )}

          <div className="mt-8 pt-4 border-t border-[#27272a] flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-slate-400">
            <span>Synced with xEHR indicators &amp; Dr. Astra CDSS</span>
            <button
              onClick={() => onAskDrAstraAboutRegion(activeRegion.name)}
              className="w-full sm:w-auto bg-cyan-500 hover:bg-cyan-400 text-slate-950 px-4 py-2.5 rounded-xl font-bold transition shadow-lg shadow-cyan-500/20 flex items-center justify-center gap-2"
            >
              <MessageSquare className="w-4 h-4" /> Ask Dr. Astra About {activeRegion.shortLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
