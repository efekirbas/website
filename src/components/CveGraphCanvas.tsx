"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { cveList, type CveItem } from "@/data/cves";

export type GraphHoverInfo =
  | { kind: "hub"; label: string; subtitle: string }
  | { kind: "vendor"; label: string; subtitle: string }
  | { kind: "cve"; cve: CveItem }
  | null;

interface CveGraphCanvasProps {
  selectedCveId: string | null;
  onSelectCve: (cve: CveItem | null) => void;
  onHoverChange: (info: GraphHoverInfo) => void;
  resetSignal: number;
}

const SEVERITY_COLORS: Record<CveItem["severity"], number> = {
  CRITICAL: 0xf43f5e,
  HIGH: 0xfb7185,
  MEDIUM: 0xf59e0b,
};

function createGlowTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      2,
      size / 2,
      size / 2,
      size / 2,
    );
    grad.addColorStop(0, "rgba(255,255,255,0.95)");
    grad.addColorStop(0.25, "rgba(255,255,255,0.45)");
    grad.addColorStop(0.6, "rgba(255,255,255,0.1)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

function createLabelSprite(
  text: string,
  options: {
    isDark: boolean;
    accentColor?: string;
    fontSize?: number;
    scaleMultiplier?: number;
  },
): { sprite: THREE.Sprite; texture: THREE.CanvasTexture } {
  const dpr = 2;
  const fontSize = options.fontSize ?? 22;
  const padX = 16;
  const padY = 9;

  const measureCanvas = document.createElement("canvas");
  const measureCtx = measureCanvas.getContext("2d");
  const font = `600 ${fontSize}px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`;
  let textWidth = text.length * fontSize * 0.62;
  if (measureCtx) {
    measureCtx.font = font;
    textWidth = measureCtx.measureText(text).width;
  }

  const width = Math.ceil(textWidth + padX * 2);
  const height = Math.ceil(fontSize + padY * 2);

  const canvas = document.createElement("canvas");
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    ctx.scale(dpr, dpr);
    const radius = 8;
    ctx.beginPath();
    ctx.roundRect(0.5, 0.5, width - 1, height - 1, radius);
    ctx.fillStyle = options.isDark
      ? "rgba(15, 15, 18, 0.78)"
      : "rgba(255, 255, 255, 0.88)";
    ctx.fill();
    ctx.lineWidth = 1.25;
    ctx.strokeStyle =
      options.accentColor ??
      (options.isDark ? "rgba(255,255,255,0.16)" : "rgba(24,24,27,0.16)");
    ctx.stroke();

    ctx.font = font;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = options.isDark ? "#f4f4f5" : "#18181b";
    ctx.fillText(text, width / 2, height / 2 + 0.5);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearFilter;
  texture.needsUpdate = true;

  const material = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  });

  const sprite = new THREE.Sprite(material);
  const mult = options.scaleMultiplier ?? 0.0085;
  sprite.scale.set(width * mult, height * mult, 1);
  sprite.renderOrder = 20;

  return { sprite, texture };
}

interface InteractiveNode {
  hitMesh: THREE.Mesh;
  visualMesh: THREE.Mesh;
  baseScale: number;
  position: THREE.Vector3;
  kind: "hub" | "vendor" | "cve";
  id: string;
  vendor?: string;
  cve?: CveItem;
  hoverInfo: Exclude<GraphHoverInfo, null>;
}

interface EdgeRecord {
  line: THREE.Line;
  material: THREE.LineBasicMaterial;
  vendor: string;
  cveId?: string;
  from: THREE.Vector3;
  to: THREE.Vector3;
}

interface PacketRecord {
  sprite: THREE.Sprite;
  from: THREE.Vector3;
  to: THREE.Vector3;
  progress: number;
  speed: number;
}

function hasWebGLSupport(): boolean {
  if (typeof document === "undefined") return true;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl")),
    );
  } catch {
    return false;
  }
}

export default function CveGraphCanvas({
  selectedCveId,
  onSelectCve,
  onHoverChange,
  resetSignal,
}: CveGraphCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [webglUnsupported] = useState(() => !hasWebGLSupport());

  const selectedCveIdRef = useRef<string | null>(selectedCveId);
  const onSelectCveRef = useRef(onSelectCve);
  const onHoverChangeRef = useRef(onHoverChange);
  const focusTriggerRef = useRef<(cveId: string | null) => void>(() => {});
  const resetViewRef = useRef<() => void>(() => {});

  useEffect(() => {
    selectedCveIdRef.current = selectedCveId;
    focusTriggerRef.current(selectedCveId);
  }, [selectedCveId]);

  useEffect(() => {
    onSelectCveRef.current = onSelectCve;
  }, [onSelectCve]);

  useEffect(() => {
    onHoverChangeRef.current = onHoverChange;
  }, [onHoverChange]);

  useEffect(() => {
    if (resetSignal > 0) {
      resetViewRef.current();
    }
  }, [resetSignal]);

  useEffect(() => {
    if (webglUnsupported) return;
    const container = containerRef.current;
    if (!container) return;

    const isDark = document.documentElement.classList.contains("dark");
    const isOrange = document.documentElement.dataset.cveOrange === "true";
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      const msg = document.createElement("div");
      msg.className =
        "flex h-full w-full items-center justify-center p-6 text-center text-sm text-muted";
      msg.textContent = "WebGL is not available in this browser environment.";
      container.replaceChildren(msg);
      return;
    }

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 520;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);

    // Lighting
    const ambientLight = new THREE.AmbientLight(
      isDark ? 0xffffff : 0xf4f4f5,
      isDark ? 0.75 : 1.15,
    );
    scene.add(ambientLight);

    const keyLight = new THREE.PointLight(
      isOrange ? 0xf97316 : 0x38bdf8,
      2.6,
      30,
    );
    keyLight.position.set(6, 7, 8);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0xf43f5e, 1.8, 28);
    rimLight.position.set(-7, -4, -6);
    scene.add(rimLight);

    const disposables: Array<{ dispose: () => void }> = [];
    const track = <T extends { dispose: () => void }>(item: T): T => {
      disposables.push(item);
      return item;
    };

    const glowTexture = track(createGlowTexture());

    // Graph root group
    const graphGroup = new THREE.Group();
    scene.add(graphGroup);

    const accentHex = isOrange ? 0xf97316 : isDark ? 0x34d399 : 0x059669;
    const vendorHex = isOrange ? 0xfbbf24 : isDark ? 0xe4e4e7 : 0x3f3f46;
    const ringHex = isOrange ? 0xf97316 : isDark ? 0x71717a : 0xa1a1aa;

    // Subtle orbital rings
    const innerRingGeo = track(new THREE.TorusGeometry(2.55, 0.008, 8, 96));
    const innerRingMat = track(
      new THREE.MeshBasicMaterial({
        color: ringHex,
        transparent: true,
        opacity: isDark ? 0.2 : 0.28,
      }),
    );
    const innerRing = new THREE.Mesh(innerRingGeo, innerRingMat);
    innerRing.rotation.x = Math.PI / 2 + 0.12;
    graphGroup.add(innerRing);

    const outerRingGeo = track(new THREE.TorusGeometry(4.5, 0.008, 8, 128));
    const outerRingMat = track(
      new THREE.MeshBasicMaterial({
        color: ringHex,
        transparent: true,
        opacity: isDark ? 0.14 : 0.2,
      }),
    );
    const outerRing = new THREE.Mesh(outerRingGeo, outerRingMat);
    outerRing.rotation.x = Math.PI / 2 - 0.16;
    outerRing.rotation.y = 0.22;
    graphGroup.add(outerRing);

    const interactiveNodes: InteractiveNode[] = [];
    const hitMeshes: THREE.Mesh[] = [];
    const edges: EdgeRecord[] = [];
    const packets: PacketRecord[] = [];

    // Shared geometries
    const hitSphereGeo = track(new THREE.SphereGeometry(1, 12, 12));
    const hubCoreGeo = track(new THREE.SphereGeometry(0.42, 32, 32));
    const hubCageGeo = track(new THREE.IcosahedronGeometry(0.68, 1));
    const vendorGeo = track(new THREE.OctahedronGeometry(0.28, 1));
    const cveSphereGeo = track(new THREE.SphereGeometry(1, 24, 24));
    const hitMat = track(
      new THREE.MeshBasicMaterial({
        transparent: true,
        opacity: 0,
        depthWrite: false,
      }),
    );

    // Center hub (@efek)
    const hubCoreMat = track(
      new THREE.MeshStandardMaterial({
        color: accentHex,
        emissive: accentHex,
        emissiveIntensity: isDark ? 0.55 : 0.28,
        roughness: 0.25,
        metalness: 0.3,
      }),
    );
    const hubMesh = new THREE.Mesh(hubCoreGeo, hubCoreMat);
    graphGroup.add(hubMesh);

    const hubCageMat = track(
      new THREE.MeshBasicMaterial({
        color: accentHex,
        wireframe: true,
        transparent: true,
        opacity: isDark ? 0.35 : 0.42,
      }),
    );
    const hubCage = new THREE.Mesh(hubCageGeo, hubCageMat);
    graphGroup.add(hubCage);

    const hubGlowMat = track(
      new THREE.SpriteMaterial({
        map: glowTexture,
        color: accentHex,
        transparent: true,
        opacity: isDark ? 0.42 : 0.22,
        blending: isDark ? THREE.AdditiveBlending : THREE.NormalBlending,
        depthWrite: false,
      }),
    );
    const hubGlow = new THREE.Sprite(hubGlowMat);
    hubGlow.scale.set(2.3, 2.3, 1);
    graphGroup.add(hubGlow);

    const hubLabel = createLabelSprite("@efek", {
      isDark,
      accentColor: isOrange
        ? "rgba(249,115,22,0.55)"
        : "rgba(52,211,153,0.55)",
      fontSize: 22,
      scaleMultiplier: 0.009,
    });
    track(hubLabel.texture);
    track(hubLabel.sprite.material);
    hubLabel.sprite.position.set(0, 0.98, 0);
    graphGroup.add(hubLabel.sprite);

    const hubHit = new THREE.Mesh(hitSphereGeo, hitMat);
    hubHit.scale.setScalar(0.75);
    graphGroup.add(hubHit);
    hitMeshes.push(hubHit);
    interactiveNodes.push({
      hitMesh: hubHit,
      visualMesh: hubMesh,
      baseScale: 1,
      position: new THREE.Vector3(0, 0, 0),
      kind: "hub",
      id: "hub",
      hoverInfo: {
        kind: "hub",
        label: "Efe KIRBAŞ (@efek)",
        subtitle: `${cveList.length} Published CVEs · Vulnerability Researcher`,
      },
    });

    // Selection ring that locks onto active CVE
    const selectionRingGeo = track(new THREE.TorusGeometry(0.46, 0.022, 12, 48));
    const selectionRingMat = track(
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.9,
      }),
    );
    const selectionRing = new THREE.Mesh(selectionRingGeo, selectionRingMat);
    selectionRing.visible = false;
    graphGroup.add(selectionRing);

    // Group CVEs by vendor
    const vendorMap = new Map<string, CveItem[]>();
    for (const cve of cveList) {
      const list = vendorMap.get(cve.vendor) ?? [];
      list.push(cve);
      vendorMap.set(cve.vendor, list);
    }
    const vendors = Array.from(vendorMap.entries());

    // Build vendors & CVE branches
    vendors.forEach(([vendorName, vendorCves], vIdx) => {
      const baseAngle = (vIdx / vendors.length) * Math.PI * 2 + Math.PI / 5;
      const vendorRadius = 2.5;
      const vendorPos = new THREE.Vector3(
        Math.cos(baseAngle) * vendorRadius,
        (vIdx % 2 === 0 ? 1 : -1) * 0.42,
        Math.sin(baseAngle) * vendorRadius,
      );

      const vendorMat = track(
        new THREE.MeshStandardMaterial({
          color: vendorHex,
          emissive: vendorHex,
          emissiveIntensity: isDark ? 0.25 : 0.1,
          roughness: 0.35,
          metalness: 0.4,
        }),
      );
      const vendorMesh = new THREE.Mesh(vendorGeo, vendorMat);
      vendorMesh.position.copy(vendorPos);
      graphGroup.add(vendorMesh);

      const vendorLabel = createLabelSprite(vendorName, {
        isDark,
        fontSize: 20,
        scaleMultiplier: 0.0078,
      });
      track(vendorLabel.texture);
      track(vendorLabel.sprite.material);
      vendorLabel.sprite.position.set(
        vendorPos.x,
        vendorPos.y + 0.52,
        vendorPos.z,
      );
      graphGroup.add(vendorLabel.sprite);

      const vendorHit = new THREE.Mesh(hitSphereGeo, hitMat);
      vendorHit.position.copy(vendorPos);
      vendorHit.scale.setScalar(0.55);
      graphGroup.add(vendorHit);
      hitMeshes.push(vendorHit);
      interactiveNodes.push({
        hitMesh: vendorHit,
        visualMesh: vendorMesh,
        baseScale: 1,
        position: vendorPos,
        kind: "vendor",
        id: `vendor:${vendorName}`,
        vendor: vendorName,
        hoverInfo: {
          kind: "vendor",
          label: vendorName,
          subtitle: `${vendorCves.length} ${vendorCves.length === 1 ? "CVE" : "CVEs"} disclosed`,
        },
      });

      // Hub -> Vendor edge
      const hubEdgeGeo = track(
        new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(0, 0, 0),
          vendorPos,
        ]),
      );
      const hubEdgeMat = track(
        new THREE.LineBasicMaterial({
          color: accentHex,
          transparent: true,
          opacity: isDark ? 0.36 : 0.42,
        }),
      );
      const hubEdge = new THREE.Line(hubEdgeGeo, hubEdgeMat);
      graphGroup.add(hubEdge);
      edges.push({
        line: hubEdge,
        material: hubEdgeMat,
        vendor: vendorName,
        from: new THREE.Vector3(0, 0, 0),
        to: vendorPos,
      });

      // Packet Hub -> Vendor
      const packetMat = track(
        new THREE.SpriteMaterial({
          map: glowTexture,
          color: accentHex,
          transparent: true,
          opacity: isDark ? 0.75 : 0.65,
          depthWrite: false,
        }),
      );
      const packetSprite = new THREE.Sprite(packetMat);
      packetSprite.scale.set(0.24, 0.24, 1);
      graphGroup.add(packetSprite);
      packets.push({
        sprite: packetSprite,
        from: new THREE.Vector3(0, 0, 0),
        to: vendorPos,
        progress: (vIdx * 0.27) % 1,
        speed: 0.0042,
      });

      // Vendor -> CVEs
      const count = vendorCves.length;
      const arcSpan = count === 1 ? 0 : Math.min(0.86, 0.4 * (count - 1));

      vendorCves.forEach((cve, cIdx) => {
        const offsetAngle =
          count === 1 ? 0 : -arcSpan / 2 + (cIdx / (count - 1)) * arcSpan;
        const cveAngle = baseAngle + offsetAngle;
        const cveRadius = 4.55 + (cIdx % 2 === 1 ? 0.22 : 0);
        const ySpread =
          count === 1
            ? vendorPos.y * 1.4
            : vendorPos.y + (cIdx - (count - 1) / 2) * 0.92;

        const cvePos = new THREE.Vector3(
          Math.cos(cveAngle) * cveRadius,
          ySpread,
          Math.sin(cveAngle) * cveRadius,
        );

        const colorHex = SEVERITY_COLORS[cve.severity];
        const cvssVal = parseFloat(cve.cvss) || 6.0;
        const nodeRadius = 0.2 + (cvssVal / 10) * 0.14;

        const cveMat = track(
          new THREE.MeshStandardMaterial({
            color: colorHex,
            emissive: colorHex,
            emissiveIntensity: isDark ? 0.45 : 0.24,
            roughness: 0.28,
            metalness: 0.22,
          }),
        );
        const cveMesh = new THREE.Mesh(cveSphereGeo, cveMat);
        cveMesh.position.copy(cvePos);
        cveMesh.scale.setScalar(nodeRadius);
        graphGroup.add(cveMesh);

        // Soft glow halo behind each CVE node
        const cveGlowMat = track(
          new THREE.SpriteMaterial({
            map: glowTexture,
            color: colorHex,
            transparent: true,
            opacity: cve.severity === "CRITICAL" ? 0.55 : 0.32,
            blending: isDark ? THREE.AdditiveBlending : THREE.NormalBlending,
            depthWrite: false,
          }),
        );
        const cveGlow = new THREE.Sprite(cveGlowMat);
        cveGlow.position.copy(cvePos);
        const haloScale = cve.severity === "CRITICAL" ? 1.45 : 1.05;
        cveGlow.scale.set(haloScale, haloScale, 1);
        graphGroup.add(cveGlow);

        const cveLabel = createLabelSprite(cve.id, {
          isDark,
          accentColor:
            cve.severity === "CRITICAL"
              ? "rgba(244,63,94,0.65)"
              : cve.severity === "HIGH"
                ? "rgba(251,113,133,0.45)"
                : "rgba(245,158,11,0.45)",
          fontSize: 18,
          scaleMultiplier: 0.0072,
        });
        track(cveLabel.texture);
        track(cveLabel.sprite.material);
        cveLabel.sprite.position.set(
          cvePos.x,
          cvePos.y + nodeRadius + 0.34,
          cvePos.z,
        );
        graphGroup.add(cveLabel.sprite);

        const cveHit = new THREE.Mesh(hitSphereGeo, hitMat);
        cveHit.position.copy(cvePos);
        cveHit.scale.setScalar(Math.max(0.55, nodeRadius * 2.2));
        graphGroup.add(cveHit);
        hitMeshes.push(cveHit);
        interactiveNodes.push({
          hitMesh: cveHit,
          visualMesh: cveMesh,
          baseScale: nodeRadius,
          position: cvePos,
          kind: "cve",
          id: cve.id,
          vendor: vendorName,
          cve,
          hoverInfo: { kind: "cve", cve },
        });

        // Vendor -> CVE edge
        const cveEdgeGeo = track(
          new THREE.BufferGeometry().setFromPoints([vendorPos, cvePos]),
        );
        const cveEdgeMat = track(
          new THREE.LineBasicMaterial({
            color: colorHex,
            transparent: true,
            opacity: isDark ? 0.42 : 0.5,
          }),
        );
        const cveEdge = new THREE.Line(cveEdgeGeo, cveEdgeMat);
        graphGroup.add(cveEdge);
        edges.push({
          line: cveEdge,
          material: cveEdgeMat,
          vendor: vendorName,
          cveId: cve.id,
          from: vendorPos,
          to: cvePos,
        });

        // Packet Vendor -> CVE
        const cvePacketMat = track(
          new THREE.SpriteMaterial({
            map: glowTexture,
            color: colorHex,
            transparent: true,
            opacity: isDark ? 0.8 : 0.65,
            depthWrite: false,
          }),
        );
        const cvePacket = new THREE.Sprite(cvePacketMat);
        cvePacket.scale.set(0.2, 0.2, 1);
        graphGroup.add(cvePacket);
        packets.push({
          sprite: cvePacket,
          from: vendorPos,
          to: cvePos,
          progress: ((vIdx * 3 + cIdx) * 0.19) % 1,
          speed: 0.0052 + (cIdx % 3) * 0.0008,
        });
      });
    });

    // Ambient starfield for depth
    const starCount = 160;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const r = 7.5 + Math.random() * 10;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = r * Math.cos(phi);
      starPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const starsGeo = track(new THREE.BufferGeometry());
    starsGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(starPositions, 3),
    );
    const starsMat = track(
      new THREE.PointsMaterial({
        color: isDark ? 0xa1a1aa : 0x71717a,
        size: 0.055,
        transparent: true,
        opacity: isDark ? 0.38 : 0.25,
        sizeAttenuation: true,
      }),
    );
    const stars = new THREE.Points(starsGeo, starsMat);
    scene.add(stars);

    // Spherical orbit camera state
    const getDefaultRadius = (w: number, h: number) =>
      w / Math.max(h, 1) < 1.1 ? 13.4 : 10.6;

    const orbit = {
      theta: 0.52,
      phi: 1.18,
      radius: getDefaultRadius(width, height),
      targetTheta: 0.52,
      targetPhi: 1.18,
      targetRadius: getDefaultRadius(width, height),
    };

    resetViewRef.current = () => {
      orbit.targetTheta = 0.52;
      orbit.targetPhi = 1.18;
      orbit.targetRadius = getDefaultRadius(
        container.clientWidth || 800,
        container.clientHeight || 520,
      );
    };

    const focusNode = (cveId: string | null) => {
      if (!cveId) {
        selectionRing.visible = false;
        return;
      }
      const target = interactiveNodes.find(
        (n) => n.kind === "cve" && n.id === cveId,
      );
      if (!target) {
        selectionRing.visible = false;
        return;
      }
      const pos = target.position;
      selectionRing.position.copy(pos);
      selectionRingMat.color.setHex(
        target.cve ? SEVERITY_COLORS[target.cve.severity] : 0xffffff,
      );
      selectionRing.visible = true;

      // Rotate camera smoothly so target node sits in front of the viewer
      const desiredTheta = Math.atan2(pos.x, pos.z);
      const deltaTheta =
        Math.atan2(
          Math.sin(desiredTheta - orbit.targetTheta),
          Math.cos(desiredTheta - orbit.targetTheta),
        );
      orbit.targetTheta += deltaTheta;
      orbit.targetPhi = THREE.MathUtils.clamp(
        1.25 - pos.y * 0.12,
        0.72,
        2.15,
      );
    };

    focusTriggerRef.current = focusNode;
    if (selectedCveIdRef.current) {
      focusNode(selectedCveIdRef.current);
    }

    // Pointer & raycaster interaction
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2(-10, -10);
    let isPointerDown = false;
    let dragDistance = 0;
    let lastX = 0;
    let lastY = 0;
    let hoveredNode: InteractiveNode | null = null;

    const domEl = renderer.domElement;
    domEl.style.touchAction = "none";
    domEl.style.cursor = "grab";

    const updatePointerNdc = (clientX: number, clientY: number) => {
      const rect = domEl.getBoundingClientRect();
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    };

    const pickNode = (): InteractiveNode | null => {
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(hitMeshes, false);
      if (hits.length === 0) return null;
      const firstHit = hits[0].object;
      return interactiveNodes.find((n) => n.hitMesh === firstHit) ?? null;
    };

    const handlePointerDown = (e: PointerEvent) => {
      isPointerDown = true;
      dragDistance = 0;
      lastX = e.clientX;
      lastY = e.clientY;
      domEl.style.cursor = "grabbing";
      try {
        domEl.setPointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      updatePointerNdc(e.clientX, e.clientY);

      if (isPointerDown) {
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        dragDistance += Math.hypot(dx, dy);
        lastX = e.clientX;
        lastY = e.clientY;

        orbit.targetTheta -= dx * 0.0065;
        orbit.targetPhi = THREE.MathUtils.clamp(
          orbit.targetPhi - dy * 0.0065,
          0.35,
          Math.PI - 0.35,
        );
        return;
      }

      const hit = pickNode();
      if (hit !== hoveredNode) {
        hoveredNode = hit;
        domEl.style.cursor = hit ? "pointer" : "grab";
        onHoverChangeRef.current(hit ? hit.hoverInfo : null);
      }
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (!isPointerDown) return;
      isPointerDown = false;
      try {
        domEl.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }

      updatePointerNdc(e.clientX, e.clientY);
      const hit = pickNode();
      domEl.style.cursor = hit ? "pointer" : "grab";

      if (dragDistance < 6) {
        if (hit?.kind === "cve" && hit.cve) {
          onSelectCveRef.current(hit.cve);
        } else if (hit?.kind === "vendor" && hit.vendor) {
          const firstForVendor = cveList.find((c) => c.vendor === hit.vendor);
          if (firstForVendor) {
            onSelectCveRef.current(firstForVendor);
          }
        } else {
          onSelectCveRef.current(null);
        }
      }
    };

    const handlePointerLeave = () => {
      if (!isPointerDown && hoveredNode) {
        hoveredNode = null;
        onHoverChangeRef.current(null);
        domEl.style.cursor = "grab";
      }
    };

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      e.stopPropagation();
      orbit.targetRadius = THREE.MathUtils.clamp(
        orbit.targetRadius + e.deltaY * 0.006,
        6.2,
        15.5,
      );
    };

    domEl.addEventListener("pointerdown", handlePointerDown);
    domEl.addEventListener("pointermove", handlePointerMove);
    domEl.addEventListener("pointerup", handlePointerUp);
    domEl.addEventListener("pointercancel", handlePointerUp);
    domEl.addEventListener("pointerleave", handlePointerLeave);
    domEl.addEventListener("wheel", handleWheel, { passive: false });

    // Resize observer
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(entry.contentRect.width, 1);
        const h = Math.max(entry.contentRect.height, 1);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    resizeObserver.observe(container);

    // Animation loop
    let rafId = 0;
    const clock = new THREE.Clock();
    const tempVec = new THREE.Vector3();

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      // Gentle idle auto-orbit
      if (
        !prefersReducedMotion &&
        !isPointerDown &&
        !hoveredNode &&
        !selectedCveIdRef.current
      ) {
        orbit.targetTheta += 0.0018;
      }

      // Smooth camera damping
      const damp = prefersReducedMotion ? 0.25 : 0.085;
      orbit.theta += (orbit.targetTheta - orbit.theta) * damp;
      orbit.phi += (orbit.targetPhi - orbit.phi) * damp;
      orbit.radius += (orbit.targetRadius - orbit.radius) * damp;

      camera.position.set(
        orbit.radius * Math.sin(orbit.phi) * Math.sin(orbit.theta),
        orbit.radius * Math.cos(orbit.phi),
        orbit.radius * Math.sin(orbit.phi) * Math.cos(orbit.theta),
      );
      camera.lookAt(0, 0, 0);

      // Subtle core + ring life
      if (!prefersReducedMotion) {
        hubCage.rotation.y = elapsed * 0.22;
        hubCage.rotation.x = elapsed * 0.14;
        stars.rotation.y = elapsed * 0.015;
      }

      // Selection ring faces camera & breathes gently
      if (selectionRing.visible) {
        selectionRing.lookAt(camera.position);
        const pulse = prefersReducedMotion
          ? 1
          : 1 + Math.sin(elapsed * 3.5) * 0.1;
        selectionRing.scale.setScalar(pulse);
      }

      // Smooth node hover/selection scaling
      const activeId = selectedCveIdRef.current;
      const activeVendor = activeId
        ? cveList.find((c) => c.id === activeId)?.vendor
        : hoveredNode?.vendor;

      for (const node of interactiveNodes) {
        const isHighlighted =
          hoveredNode === node ||
          (activeId !== null && node.id === activeId);
        const targetScalar =
          node.baseScale * (isHighlighted ? 1.32 : 1.0);
        const nextScale = THREE.MathUtils.lerp(
          node.visualMesh.scale.x,
          targetScalar,
          0.16,
        );
        node.visualMesh.scale.setScalar(nextScale);
      }

      // Edge opacity focus
      for (const edge of edges) {
        let targetOpacity = isDark ? 0.36 : 0.42;
        if (activeId) {
          const isPathEdge =
            edge.cveId === activeId ||
            (!edge.cveId && edge.vendor === activeVendor);
          targetOpacity = isPathEdge ? 0.92 : isDark ? 0.1 : 0.14;
        } else if (hoveredNode) {
          const isHoveredPath =
            (hoveredNode.kind === "cve" &&
              (edge.cveId === hoveredNode.id ||
                (!edge.cveId && edge.vendor === hoveredNode.vendor))) ||
            (hoveredNode.kind === "vendor" &&
              edge.vendor === hoveredNode.vendor);
          targetOpacity = isHoveredPath ? 0.85 : isDark ? 0.16 : 0.2;
        }
        edge.material.opacity = THREE.MathUtils.lerp(
          edge.material.opacity,
          targetOpacity,
          0.14,
        );
      }

      // Traveling data packets along edges
      if (!prefersReducedMotion) {
        for (const p of packets) {
          p.progress = (p.progress + p.speed) % 1;
          tempVec.lerpVectors(p.from, p.to, p.progress);
          p.sprite.position.copy(tempVec);
        }
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      domEl.removeEventListener("pointerdown", handlePointerDown);
      domEl.removeEventListener("pointermove", handlePointerMove);
      domEl.removeEventListener("pointerup", handlePointerUp);
      domEl.removeEventListener("pointercancel", handlePointerUp);
      domEl.removeEventListener("pointerleave", handlePointerLeave);
      domEl.removeEventListener("wheel", handleWheel);

      for (const item of disposables) {
        item.dispose();
      }
      renderer.dispose();
      if (domEl.parentNode === container) {
        container.removeChild(domEl);
      }
    };
  }, [webglUnsupported]);

  if (webglUnsupported) {
    return (
      <div className="flex h-full w-full items-center justify-center p-6 text-center text-sm text-muted">
        WebGL is not available in this browser environment.
      </div>
    );
  }

  return <div ref={containerRef} className="h-full w-full" />;
}
