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
    grad.addColorStop(0, "rgba(255,255,255,0.92)");
    grad.addColorStop(0.24, "rgba(255,255,255,0.4)");
    grad.addColorStop(0.58, "rgba(255,255,255,0.08)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

function createCircularAvatarTexture(
  imageUrl: string,
  ringStroke: string,
): { texture: THREE.CanvasTexture; cancel: () => void } {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  const drawPlaceholder = () => {
    if (!ctx) return;
    ctx.clearRect(0, 0, size, size);
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size / 2 - 8, 0, Math.PI * 2);
    ctx.fillStyle = "#18181b";
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = ringStroke;
    ctx.stroke();
  };

  drawPlaceholder();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearFilter;
  texture.needsUpdate = true;

  let cancelled = false;
  const img = new window.Image();
  img.crossOrigin = "anonymous";
  img.onload = () => {
    if (cancelled || !ctx) return;
    ctx.clearRect(0, 0, size, size);

    const pad = 8;
    const radius = size / 2 - pad;

    // Circular clip with cover crop
    ctx.save();
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, radius, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();

    const imgAspect = img.width / Math.max(img.height, 1);
    const drawSize = radius * 2;
    let sx = 0;
    let sy = 0;
    let sWidth = img.width;
    let sHeight = img.height;

    if (imgAspect > 1) {
      sWidth = img.height;
      sx = (img.width - sWidth) / 2;
    } else if (imgAspect < 1) {
      sHeight = img.width;
      sy = (img.height - sHeight) / 2;
    }

    ctx.drawImage(
      img,
      sx,
      sy,
      sWidth,
      sHeight,
      pad,
      pad,
      drawSize,
      drawSize,
    );
    ctx.restore();

    // Subtle crisp outer ring
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, radius, 0, Math.PI * 2);
    ctx.lineWidth = 4;
    ctx.strokeStyle = ringStroke;
    ctx.stroke();

    texture.needsUpdate = true;
  };
  img.src = imageUrl;

  return {
    texture,
    cancel: () => {
      cancelled = true;
    },
  };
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
  const fontSize = options.fontSize ?? 20;
  const padX = 14;
  const padY = 8;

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
      ? "rgba(14, 14, 17, 0.82)"
      : "rgba(255, 255, 255, 0.9)";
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
  const mult = options.scaleMultiplier ?? 0.0068;
  sprite.scale.set(width * mult, height * mult, 1);
  sprite.renderOrder = 20;

  return { sprite, texture };
}

interface InteractiveNode {
  hitMesh: THREE.Mesh;
  visualObject: THREE.Object3D;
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
    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 100);

    // High-contrast 3D lighting so spheres & facets read with depth and specular sheen
    const ambientLight = new THREE.AmbientLight(
      isDark ? 0xd4d4d8 : 0xf4f4f5,
      isDark ? 0.55 : 0.95,
    );
    scene.add(ambientLight);

    const dirKeyLight = new THREE.DirectionalLight(0xffffff, isDark ? 1.85 : 2.1);
    dirKeyLight.position.set(7, 10, 9);
    scene.add(dirKeyLight);

    const coolRimLight = new THREE.PointLight(
      isOrange ? 0xf97316 : 0x38bdf8,
      2.2,
      28,
    );
    coolRimLight.position.set(-8, 4, -6);
    scene.add(coolRimLight);

    const warmFillLight = new THREE.PointLight(0xf43f5e, 1.4, 24);
    warmFillLight.position.set(6, -6, -7);
    scene.add(warmFillLight);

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
    const vendorShellHex = isOrange ? 0xfbbf24 : isDark ? 0xd4d4d8 : 0x52525b;
    const ringHex = isOrange ? 0xf97316 : isDark ? 0x71717a : 0xa1a1aa;

    // Subtle orbital rings
    const innerRingGeo = track(new THREE.TorusGeometry(2.2, 0.007, 8, 96));
    const innerRingMat = track(
      new THREE.MeshBasicMaterial({
        color: ringHex,
        transparent: true,
        opacity: isDark ? 0.18 : 0.24,
      }),
    );
    const innerRing = new THREE.Mesh(innerRingGeo, innerRingMat);
    innerRing.rotation.x = Math.PI / 2 + 0.12;
    graphGroup.add(innerRing);

    const outerRingGeo = track(new THREE.TorusGeometry(3.75, 0.007, 8, 128));
    const outerRingMat = track(
      new THREE.MeshBasicMaterial({
        color: ringHex,
        transparent: true,
        opacity: isDark ? 0.12 : 0.18,
      }),
    );
    const outerRing = new THREE.Mesh(outerRingGeo, outerRingMat);
    outerRing.rotation.x = Math.PI / 2 - 0.15;
    outerRing.rotation.y = 0.22;
    graphGroup.add(outerRing);

    const interactiveNodes: InteractiveNode[] = [];
    const hitMeshes: THREE.Mesh[] = [];
    const edges: EdgeRecord[] = [];
    const packets: PacketRecord[] = [];
    const spinningVendorShells: THREE.Mesh[] = [];
    const criticalRings: THREE.Mesh[] = [];

    // Shared geometries
    const hitSphereGeo = track(new THREE.SphereGeometry(1, 12, 12));
    const hubCageGeo = track(new THREE.IcosahedronGeometry(0.76, 1));
    const vendorCoreGeo = track(new THREE.SphereGeometry(0.15, 20, 20));
    const vendorShellGeo = track(new THREE.OctahedronGeometry(0.28, 0));
    const cveSphereGeo = track(new THREE.SphereGeometry(1, 28, 28));
    const criticalOrbitGeo = track(new THREE.TorusGeometry(1.5, 0.06, 8, 48));
    const hitMat = track(
      new THREE.MeshBasicMaterial({
        transparent: true,
        opacity: 0,
        depthWrite: false,
      }),
    );

    // Center hub (@efek — Circular Profile Avatar inside rotating geodesic wireframe cage)
    const hubVisualGroup = new THREE.Group();
    graphGroup.add(hubVisualGroup);

    const avatarAsset = createCircularAvatarTexture(
      "/images/efek.jpg",
      isOrange
        ? "rgba(249, 115, 22, 0.85)"
        : isDark
          ? "rgba(255, 255, 255, 0.35)"
          : "rgba(24, 24, 27, 0.35)",
    );
    track(avatarAsset.texture);

    const avatarMat = track(
      new THREE.SpriteMaterial({
        map: avatarAsset.texture,
        transparent: true,
        depthTest: true,
        depthWrite: false,
      }),
    );
    const avatarSprite = new THREE.Sprite(avatarMat);
    avatarSprite.scale.set(0.96, 0.96, 1);
    hubVisualGroup.add(avatarSprite);

    const hubCageMat = track(
      new THREE.MeshBasicMaterial({
        color: accentHex,
        wireframe: true,
        transparent: true,
        opacity: isDark ? 0.28 : 0.34,
      }),
    );
    const hubCage = new THREE.Mesh(hubCageGeo, hubCageMat);
    hubVisualGroup.add(hubCage);

    const hubGlowMat = track(
      new THREE.SpriteMaterial({
        map: glowTexture,
        color: accentHex,
        transparent: true,
        opacity: isDark ? 0.28 : 0.16,
        blending: isDark ? THREE.AdditiveBlending : THREE.NormalBlending,
        depthWrite: false,
      }),
    );
    const hubGlow = new THREE.Sprite(hubGlowMat);
    hubGlow.scale.set(2.1, 2.1, 1);
    hubVisualGroup.add(hubGlow);

    const hubLabel = createLabelSprite("@efek", {
      isDark,
      accentColor: isOrange
        ? "rgba(249,115,22,0.55)"
        : isDark
          ? "rgba(255,255,255,0.28)"
          : "rgba(24,24,27,0.28)",
      fontSize: 20,
      scaleMultiplier: 0.0076,
    });
    track(hubLabel.texture);
    track(hubLabel.sprite.material);
    hubLabel.sprite.position.set(0, 0.96, 0);
    graphGroup.add(hubLabel.sprite);

    const hubHit = new THREE.Mesh(hitSphereGeo, hitMat);
    hubHit.scale.setScalar(0.75);
    graphGroup.add(hubHit);
    hitMeshes.push(hubHit);
    interactiveNodes.push({
      hitMesh: hubHit,
      visualObject: hubVisualGroup,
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
    const selectionRingGeo = track(new THREE.TorusGeometry(0.42, 0.02, 12, 48));
    const selectionRingMat = track(
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.92,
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
      const vendorRadius = 2.15;
      const vendorPos = new THREE.Vector3(
        Math.cos(baseAngle) * vendorRadius,
        (vIdx % 2 === 0 ? 1 : -1) * 0.34,
        Math.sin(baseAngle) * vendorRadius,
      );

      // Cyber-glass vendor node: dark metallic core + crisp spinning wireframe octahedron shell
      const vendorGroup = new THREE.Group();
      vendorGroup.position.copy(vendorPos);

      const vendorCoreMat = track(
        new THREE.MeshPhongMaterial({
          color: isDark ? 0x18181b : 0x27272a,
          emissive: accentHex,
          emissiveIntensity: isDark ? 0.22 : 0.14,
          specular: 0xffffff,
          shininess: 100,
        }),
      );
      const vendorCore = new THREE.Mesh(vendorCoreGeo, vendorCoreMat);
      vendorGroup.add(vendorCore);

      const vendorShellMat = track(
        new THREE.MeshBasicMaterial({
          color: vendorShellHex,
          wireframe: true,
          transparent: true,
          opacity: isDark ? 0.58 : 0.65,
        }),
      );
      const vendorShell = new THREE.Mesh(vendorShellGeo, vendorShellMat);
      vendorGroup.add(vendorShell);
      spinningVendorShells.push(vendorShell);

      const vendorGlowMat = track(
        new THREE.SpriteMaterial({
          map: glowTexture,
          color: vendorShellHex,
          transparent: true,
          opacity: isDark ? 0.2 : 0.12,
          blending: isDark ? THREE.AdditiveBlending : THREE.NormalBlending,
          depthWrite: false,
        }),
      );
      const vendorGlow = new THREE.Sprite(vendorGlowMat);
      vendorGlow.scale.set(0.85, 0.85, 1);
      vendorGroup.add(vendorGlow);

      graphGroup.add(vendorGroup);

      const vendorLabel = createLabelSprite(vendorName, {
        isDark,
        fontSize: 19,
        scaleMultiplier: 0.0068,
      });
      track(vendorLabel.texture);
      track(vendorLabel.sprite.material);
      vendorLabel.sprite.position.set(
        vendorPos.x,
        vendorPos.y + 0.46,
        vendorPos.z,
      );
      graphGroup.add(vendorLabel.sprite);

      const vendorHit = new THREE.Mesh(hitSphereGeo, hitMat);
      vendorHit.position.copy(vendorPos);
      vendorHit.scale.setScalar(0.5);
      graphGroup.add(vendorHit);
      hitMeshes.push(vendorHit);
      interactiveNodes.push({
        hitMesh: vendorHit,
        visualObject: vendorGroup,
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
          opacity: isDark ? 0.34 : 0.4,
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
          opacity: isDark ? 0.72 : 0.6,
          depthWrite: false,
        }),
      );
      const packetSprite = new THREE.Sprite(packetMat);
      packetSprite.scale.set(0.2, 0.2, 1);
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
      const arcSpan = count === 1 ? 0 : Math.min(0.84, 0.38 * (count - 1));

      vendorCves.forEach((cve, cIdx) => {
        const offsetAngle =
          count === 1 ? 0 : -arcSpan / 2 + (cIdx / (count - 1)) * arcSpan;
        const cveAngle = baseAngle + offsetAngle;
        const cveRadius = 3.65 + (cIdx % 2 === 1 ? 0.2 : 0);
        const ySpread =
          count === 1
            ? vendorPos.y * 1.35
            : vendorPos.y + (cIdx - (count - 1) / 2) * 0.76;

        const cvePos = new THREE.Vector3(
          Math.cos(cveAngle) * cveRadius,
          ySpread,
          Math.sin(cveAngle) * cveRadius,
        );

        const colorHex = SEVERITY_COLORS[cve.severity];
        const cvssVal = parseFloat(cve.cvss) || 6.0;
        const nodeRadius = 0.16 + (cvssVal / 10) * 0.12;

        const cveGroup = new THREE.Group();
        cveGroup.position.copy(cvePos);
        cveGroup.scale.setScalar(nodeRadius);

        const cveMat = track(
          new THREE.MeshPhongMaterial({
            color: colorHex,
            emissive: colorHex,
            emissiveIntensity: isDark ? 0.28 : 0.16,
            specular: 0xffffff,
            shininess: 120,
          }),
        );
        const cveMesh = new THREE.Mesh(cveSphereGeo, cveMat);
        cveGroup.add(cveMesh);

        // Critical CVE gets a crisp tilting orbital ring to stand out
        if (cve.severity === "CRITICAL") {
          const critRingMat = track(
            new THREE.MeshBasicMaterial({
              color: colorHex,
              transparent: true,
              opacity: 0.65,
            }),
          );
          const critRing = new THREE.Mesh(criticalOrbitGeo, critRingMat);
          critRing.rotation.x = Math.PI / 3;
          cveGroup.add(critRing);
          criticalRings.push(critRing);
        }

        graphGroup.add(cveGroup);

        // Soft glow halo behind each CVE node
        const cveGlowMat = track(
          new THREE.SpriteMaterial({
            map: glowTexture,
            color: colorHex,
            transparent: true,
            opacity: cve.severity === "CRITICAL" ? 0.5 : 0.28,
            blending: isDark ? THREE.AdditiveBlending : THREE.NormalBlending,
            depthWrite: false,
          }),
        );
        const cveGlow = new THREE.Sprite(cveGlowMat);
        cveGlow.position.copy(cvePos);
        const haloScale = cve.severity === "CRITICAL" ? 1.25 : 0.88;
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
          fontSize: 17,
          scaleMultiplier: 0.0063,
        });
        track(cveLabel.texture);
        track(cveLabel.sprite.material);
        cveLabel.sprite.position.set(
          cvePos.x,
          cvePos.y + nodeRadius + 0.3,
          cvePos.z,
        );
        graphGroup.add(cveLabel.sprite);

        const cveHit = new THREE.Mesh(hitSphereGeo, hitMat);
        cveHit.position.copy(cvePos);
        cveHit.scale.setScalar(Math.max(0.52, nodeRadius * 2.3));
        graphGroup.add(cveHit);
        hitMeshes.push(cveHit);
        interactiveNodes.push({
          hitMesh: cveHit,
          visualObject: cveGroup,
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
            opacity: isDark ? 0.4 : 0.48,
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
            opacity: isDark ? 0.78 : 0.62,
            depthWrite: false,
          }),
        );
        const cvePacket = new THREE.Sprite(cvePacketMat);
        cvePacket.scale.set(0.18, 0.18, 1);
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
    const starCount = 150;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const r = 6.5 + Math.random() * 10;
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
        size: 0.05,
        transparent: true,
        opacity: isDark ? 0.35 : 0.22,
        sizeAttenuation: true,
      }),
    );
    const stars = new THREE.Points(starsGeo, starsMat);
    scene.add(stars);

    // Aspect-aware default framing so tall mobile screens don't clip left/right labels
    const getDefaultRadius = (w: number, h: number) => {
      const aspect = w / Math.max(h, 1);
      if (aspect < 0.72) return 14.8;
      if (aspect < 1.0) return 12.2;
      return 9.4;
    };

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

      const desiredTheta = Math.atan2(pos.x, pos.z);
      const deltaTheta = Math.atan2(
        Math.sin(desiredTheta - orbit.targetTheta),
        Math.cos(desiredTheta - orbit.targetTheta),
      );
      orbit.targetTheta += deltaTheta;
      orbit.targetPhi = THREE.MathUtils.clamp(
        1.24 - pos.y * 0.14,
        0.72,
        2.15,
      );
    };

    focusTriggerRef.current = focusNode;
    if (selectedCveIdRef.current) {
      focusNode(selectedCveIdRef.current);
    }

    // Pointer, pinch-to-zoom & raycaster interaction
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2(-10, -10);
    const activePointers = new Map<number, { x: number; y: number }>();
    let lastPinchDist = 0;
    let isDragging = false;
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

    const getPinchDistance = (): number => {
      const pts = Array.from(activePointers.values());
      if (pts.length < 2) return 0;
      return Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
    };

    const handlePointerDown = (e: PointerEvent) => {
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (activePointers.size === 1) {
        isDragging = true;
        dragDistance = 0;
        lastX = e.clientX;
        lastY = e.clientY;
        domEl.style.cursor = "grabbing";
      } else if (activePointers.size === 2) {
        isDragging = false;
        dragDistance = 999; // prevent tap-select after pinch
        lastPinchDist = getPinchDistance();
      }
      try {
        domEl.setPointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      updatePointerNdc(e.clientX, e.clientY);

      if (activePointers.has(e.pointerId)) {
        activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      }

      if (activePointers.size === 2) {
        const dist = getPinchDistance();
        if (lastPinchDist > 0 && dist > 0) {
          const delta = lastPinchDist - dist;
          orbit.targetRadius = THREE.MathUtils.clamp(
            orbit.targetRadius + delta * 0.025,
            5.8,
            18,
          );
        }
        lastPinchDist = dist;
        return;
      }

      if (isDragging) {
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
      const wasSingleDrag = isDragging && activePointers.size === 1;
      activePointers.delete(e.pointerId);
      if (activePointers.size < 2) {
        lastPinchDist = 0;
      }
      if (activePointers.size === 0) {
        isDragging = false;
      }
      try {
        domEl.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }

      if (!wasSingleDrag) return;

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
      if (!isDragging && hoveredNode) {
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
        5.8,
        18,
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

      if (
        !prefersReducedMotion &&
        activePointers.size === 0 &&
        !hoveredNode &&
        !selectedCveIdRef.current
      ) {
        orbit.targetTheta += 0.0018;
      }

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

      if (!prefersReducedMotion) {
        hubCage.rotation.y = elapsed * 0.2;
        hubCage.rotation.x = elapsed * 0.12;
        stars.rotation.y = elapsed * 0.015;
        for (let i = 0; i < spinningVendorShells.length; i++) {
          spinningVendorShells[i].rotation.y = elapsed * (0.35 + i * 0.06);
          spinningVendorShells[i].rotation.x = elapsed * 0.18;
        }
        for (const ring of criticalRings) {
          ring.rotation.z = elapsed * 0.85;
          ring.rotation.y = elapsed * 0.45;
        }
      }

      if (selectionRing.visible) {
        selectionRing.lookAt(camera.position);
        const pulse = prefersReducedMotion
          ? 1
          : 1 + Math.sin(elapsed * 3.5) * 0.1;
        selectionRing.scale.setScalar(pulse);
      }

      const activeId = selectedCveIdRef.current;
      const activeVendor = activeId
        ? cveList.find((c) => c.id === activeId)?.vendor
        : hoveredNode?.vendor;

      for (const node of interactiveNodes) {
        const isHighlighted =
          hoveredNode === node ||
          (activeId !== null && node.id === activeId);
        const scaleBoost = node.kind === "hub" ? 1.08 : 1.3;
        const targetScalar = node.baseScale * (isHighlighted ? scaleBoost : 1.0);
        const nextScale = THREE.MathUtils.lerp(
          node.visualObject.scale.x,
          targetScalar,
          0.16,
        );
        node.visualObject.scale.setScalar(nextScale);
      }

      for (const edge of edges) {
        let targetOpacity = isDark ? 0.34 : 0.4;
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
          targetOpacity = isHoveredPath ? 0.85 : isDark ? 0.15 : 0.2;
        }
        edge.material.opacity = THREE.MathUtils.lerp(
          edge.material.opacity,
          targetOpacity,
          0.14,
        );
      }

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
      avatarAsset.cancel();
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
