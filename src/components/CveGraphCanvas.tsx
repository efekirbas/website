"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { cveList, type CveItem } from "@/data/cves";
import { useLanguage } from "@/components/LanguageProvider";

export type GraphHoverInfo =
  | { kind: "hub"; label: string; cveCount: number }
  | { kind: "vendor"; label: string; cveCount: number }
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
  MEDIUM: 0xffe08a,
};

const VENDOR_LOGOS: Record<string, { src: string; insetRatio: number }> = {
  PayTR: { src: "/images/vendors/paytr.png", insetRatio: 0.1 },
  HAVELSAN: { src: "/images/vendors/havelsan.jpg", insetRatio: 0.1 },
  Trendyol: { src: "/images/vendors/trendyol.jpg", insetRatio: 0.12 },
  "Wiro AI": { src: "/images/vendors/wiro-ai.jpg", insetRatio: 0.12 },
};

function createTightGlowTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      4,
      size / 2,
      size / 2,
      size / 2,
    );
    grad.addColorStop(0, "rgba(255,255,255,0.65)");
    grad.addColorStop(0.32, "rgba(255,255,255,0.18)");
    grad.addColorStop(0.7, "rgba(255,255,255,0.03)");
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
  options?: { bgColor?: string; insetRatio?: number },
): { texture: THREE.CanvasTexture; cancel: () => void } {
  const size = 256;
  const bgColor = options?.bgColor ?? "#18181b";
  const insetRatio = options?.insetRatio ?? 0;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  const drawPlaceholder = () => {
    if (!ctx) return;
    ctx.clearRect(0, 0, size, size);
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size / 2 - 8, 0, Math.PI * 2);
    ctx.fillStyle = bgColor;
    ctx.fill();
    ctx.lineWidth = 3;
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

    ctx.save();
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, radius, 0, Math.PI * 2);
    ctx.closePath();
    ctx.fillStyle = bgColor;
    ctx.fill();
    ctx.clip();

    const insetPx = radius * 2 * insetRatio;
    const drawSize = radius * 2 - insetPx * 2;
    const dest = pad + insetPx;

    const imgAspect = img.width / Math.max(img.height, 1);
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
      dest,
      dest,
      drawSize,
      drawSize,
    );
    ctx.restore();

    ctx.beginPath();
    ctx.arc(size / 2, size / 2, radius, 0, Math.PI * 2);
    ctx.lineWidth = 3;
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
    textColor?: string;
    fontSize?: number;
    fontWeight?: number;
    scaleMultiplier?: number;
  },
): {
  sprite: THREE.Sprite;
  material: THREE.SpriteMaterial;
  texture: THREE.CanvasTexture;
} {
  const dpr = 2;
  const fontSize = options.fontSize ?? 19;
  const fontWeight = options.fontWeight ?? 500;
  const padX = 10;
  const padY = 8;

  const measureCanvas = document.createElement("canvas");
  const measureCtx = measureCanvas.getContext("2d");
  const font = `${fontWeight} ${fontSize}px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`;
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
    ctx.font = font;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.shadowColor = options.isDark
      ? "rgba(0, 0, 0, 0.92)"
      : "rgba(255, 255, 255, 0.95)";
    ctx.shadowBlur = 7;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 1;
    ctx.fillStyle =
      options.textColor ?? (options.isDark ? "#e4e4e7" : "#18181b");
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
  const mult = options.scaleMultiplier ?? 0.0062;
  sprite.scale.set(width * mult, height * mult, 1);
  sprite.renderOrder = 20;

  return { sprite, material, texture };
}

interface InteractiveNode {
  hitMesh: THREE.Mesh;
  visualObject: THREE.Object3D;
  labelMaterial: THREE.SpriteMaterial;
  baseScale: number;
  position: THREE.Vector3;
  kind: "hub" | "vendor" | "cve";
  id: string;
  vendor?: string;
  cve?: CveItem;
  hoverInfo: Exclude<GraphHoverInfo, null>;
}

interface EdgeRecord {
  material: THREE.LineBasicMaterial;
  vendor: string;
  cveId?: string;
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
  const { locale } = useLanguage();
  const webglErrorText =
    locale === "tr"
      ? "Bu tarayıcı ortamında WebGL kullanılamıyor."
      : "WebGL is not available in this browser environment.";
  const webglErrorTextRef = useRef(webglErrorText);
  useEffect(() => {
    webglErrorTextRef.current = webglErrorText;
  }, [webglErrorText]);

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
      msg.textContent = webglErrorTextRef.current;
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
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);

    const disposables: Array<{ dispose: () => void }> = [];
    const track = <T extends { dispose: () => void }>(item: T): T => {
      disposables.push(item);
      return item;
    };

    const glowTexture = track(createTightGlowTexture());

    const graphGroup = new THREE.Group();
    scene.add(graphGroup);

    // Monochrome site palette (switches to orange accent in CVE Orange Mode)
    const structureHex = isOrange ? 0xf97316 : isDark ? 0xa1a1aa : 0x52525b;
    const vendorDotHex = isOrange ? 0xfb923c : isDark ? 0xe4e4e7 : 0x27272a;
    const ringHex = isOrange ? 0xf97316 : isDark ? 0x52525b : 0xa1a1aa;

    // Minimal orbital reference guides
    const innerRingGeo = track(new THREE.TorusGeometry(2.15, 0.005, 8, 96));
    const innerRingMat = track(
      new THREE.MeshBasicMaterial({
        color: ringHex,
        transparent: true,
        opacity: isDark ? 0.22 : 0.24,
      }),
    );
    const innerRing = new THREE.Mesh(innerRingGeo, innerRingMat);
    innerRing.rotation.x = Math.PI / 2;
    graphGroup.add(innerRing);

    const outerRingGeo = track(new THREE.TorusGeometry(3.6, 0.005, 8, 128));
    const outerRingMat = track(
      new THREE.MeshBasicMaterial({
        color: ringHex,
        transparent: true,
        opacity: isDark ? 0.14 : 0.16,
      }),
    );
    const outerRing = new THREE.Mesh(outerRingGeo, outerRingMat);
    outerRing.rotation.x = Math.PI / 2;
    graphGroup.add(outerRing);

    const interactiveNodes: InteractiveNode[] = [];
    const hitMeshes: THREE.Mesh[] = [];
    const edges: EdgeRecord[] = [];
    const billboardRings: THREE.Object3D[] = [];
    const criticalPulseRings: THREE.Mesh[] = [];
    const cancelImageLoads: Array<() => void> = [];

    // Shared crisp unlit beacon geometries
    const hitSphereGeo = track(new THREE.SphereGeometry(1, 12, 12));
    const hubRingGeo = track(new THREE.RingGeometry(0.56, 0.585, 64));
    const vendorCoreGeo = track(new THREE.SphereGeometry(0.085, 20, 20));
    const vendorRingGeo = track(new THREE.RingGeometry(0.16, 0.18, 40));
    const vendorLogoRingGeo = track(new THREE.RingGeometry(0.255, 0.272, 48));
    const cveCoreGeo = track(new THREE.SphereGeometry(1, 24, 24));
    const cveRingGeo = track(new THREE.RingGeometry(1.75, 1.96, 48));
    const cveOuterCriticalRingGeo = track(new THREE.RingGeometry(2.45, 2.6, 48));
    const hitMat = track(
      new THREE.MeshBasicMaterial({
        transparent: true,
        opacity: 0,
        depthWrite: false,
      }),
    );

    // Center hub (@efek — Circular Profile Avatar + thin monochrome halo ring)
    const hubVisualGroup = new THREE.Group();
    graphGroup.add(hubVisualGroup);

    const avatarAsset = createCircularAvatarTexture(
      "/images/efek.jpg",
      isOrange
        ? "rgba(249, 115, 22, 0.8)"
        : isDark
          ? "rgba(255, 255, 255, 0.28)"
          : "rgba(24, 24, 27, 0.25)",
    );
    track(avatarAsset.texture);
    cancelImageLoads.push(avatarAsset.cancel);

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

    const hubRingMat = track(
      new THREE.MeshBasicMaterial({
        color: structureHex,
        transparent: true,
        opacity: isDark ? 0.3 : 0.35,
        side: THREE.DoubleSide,
      }),
    );
    const hubRing = new THREE.Mesh(hubRingGeo, hubRingMat);
    hubVisualGroup.add(hubRing);
    billboardRings.push(hubRing);

    const hubLabel = createLabelSprite("@efek", {
      isDark,
      textColor: isDark ? "#ffffff" : "#18181b",
      fontSize: 20,
      fontWeight: 600,
      scaleMultiplier: 0.0072,
    });
    track(hubLabel.texture);
    track(hubLabel.material);
    hubLabel.sprite.position.set(0, 0.78, 0);
    graphGroup.add(hubLabel.sprite);

    const hubHit = new THREE.Mesh(hitSphereGeo, hitMat);
    hubHit.scale.setScalar(0.68);
    graphGroup.add(hubHit);
    hitMeshes.push(hubHit);
    interactiveNodes.push({
      hitMesh: hubHit,
      visualObject: hubVisualGroup,
      labelMaterial: hubLabel.material,
      baseScale: 1,
      position: new THREE.Vector3(0, 0, 0),
      kind: "hub",
      id: "hub",
      hoverInfo: {
        kind: "hub",
        label: "Efe KIRBAŞ (@efek)",
        cveCount: cveList.length,
      },
    });

    // Crisp selection target ring
    const selectionRingGeo = track(new THREE.RingGeometry(0.32, 0.355, 48));
    const selectionRingMat = track(
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.95,
        side: THREE.DoubleSide,
      }),
    );
    const selectionRing = new THREE.Mesh(selectionRingGeo, selectionRingMat);
    selectionRing.visible = false;
    graphGroup.add(selectionRing);
    billboardRings.push(selectionRing);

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
        (vIdx % 2 === 0 ? 1 : -1) * 0.3,
        Math.sin(baseAngle) * vendorRadius,
      );

      const vendorGroup = new THREE.Group();
      vendorGroup.position.copy(vendorPos);

      const logoConfig = VENDOR_LOGOS[vendorName];
      if (logoConfig) {
        const vendorLogoAsset = createCircularAvatarTexture(
          logoConfig.src,
          isOrange
            ? "rgba(249, 115, 22, 0.55)"
            : isDark
              ? "rgba(255, 255, 255, 0.25)"
              : "rgba(24, 24, 27, 0.18)",
          { bgColor: "#ffffff", insetRatio: logoConfig.insetRatio },
        );
        track(vendorLogoAsset.texture);
        cancelImageLoads.push(vendorLogoAsset.cancel);

        const vendorLogoMat = track(
          new THREE.SpriteMaterial({
            map: vendorLogoAsset.texture,
            transparent: true,
            depthTest: true,
            depthWrite: false,
          }),
        );
        const vendorLogoSprite = new THREE.Sprite(vendorLogoMat);
        vendorLogoSprite.scale.set(0.46, 0.46, 1);
        vendorGroup.add(vendorLogoSprite);

        const vendorRingMat = track(
          new THREE.MeshBasicMaterial({
            color: structureHex,
            transparent: true,
            opacity: isDark ? 0.32 : 0.36,
            side: THREE.DoubleSide,
          }),
        );
        const vendorRing = new THREE.Mesh(vendorLogoRingGeo, vendorRingMat);
        vendorGroup.add(vendorRing);
        billboardRings.push(vendorRing);
      } else {
        const vendorCoreMat = track(
          new THREE.MeshBasicMaterial({
            color: vendorDotHex,
          }),
        );
        const vendorCore = new THREE.Mesh(vendorCoreGeo, vendorCoreMat);
        vendorGroup.add(vendorCore);

        const vendorRingMat = track(
          new THREE.MeshBasicMaterial({
            color: structureHex,
            transparent: true,
            opacity: isDark ? 0.45 : 0.5,
            side: THREE.DoubleSide,
          }),
        );
        const vendorRing = new THREE.Mesh(vendorRingGeo, vendorRingMat);
        vendorGroup.add(vendorRing);
        billboardRings.push(vendorRing);
      }

      graphGroup.add(vendorGroup);

      const vendorLabel = createLabelSprite(vendorName, {
        isDark,
        textColor: isDark ? "#f4f4f5" : "#18181b",
        fontSize: 19,
        fontWeight: 600,
        scaleMultiplier: 0.0064,
      });
      track(vendorLabel.texture);
      track(vendorLabel.material);
      vendorLabel.sprite.position.set(
        vendorPos.x,
        vendorPos.y + (logoConfig ? 0.39 : 0.34),
        vendorPos.z,
      );
      graphGroup.add(vendorLabel.sprite);

      const vendorHit = new THREE.Mesh(hitSphereGeo, hitMat);
      vendorHit.position.copy(vendorPos);
      vendorHit.scale.setScalar(0.45);
      graphGroup.add(vendorHit);
      hitMeshes.push(vendorHit);
      interactiveNodes.push({
        hitMesh: vendorHit,
        visualObject: vendorGroup,
        labelMaterial: vendorLabel.material,
        baseScale: 1,
        position: vendorPos,
        kind: "vendor",
        id: `vendor:${vendorName}`,
        vendor: vendorName,
        hoverInfo: {
          kind: "vendor",
          label: vendorName,
          cveCount: vendorCves.length,
        },
      });

      // Hub -> Vendor hairline edge
      const hubEdgeGeo = track(
        new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(0, 0, 0),
          vendorPos,
        ]),
      );
      const hubEdgeMat = track(
        new THREE.LineBasicMaterial({
          color: structureHex,
          transparent: true,
          opacity: isDark ? 0.24 : 0.28,
        }),
      );
      const hubEdge = new THREE.Line(hubEdgeGeo, hubEdgeMat);
      graphGroup.add(hubEdge);
      edges.push({
        material: hubEdgeMat,
        vendor: vendorName,
      });

      // Vendor -> CVEs
      const count = vendorCves.length;
      const arcSpan = count === 1 ? 0 : Math.min(0.95, 0.44 * (count - 1));

      vendorCves.forEach((cve, cIdx) => {
        const offsetAngle =
          count === 1 ? 0 : -arcSpan / 2 + (cIdx / (count - 1)) * arcSpan;
        const cveAngle = baseAngle + offsetAngle;
        const cveRadius = 3.55 + (cIdx % 2 === 1 ? 0.24 : 0);
        const ySpread =
          count === 1
            ? vendorPos.y * 1.4
            : vendorPos.y + (cIdx - (count - 1) / 2) * 0.85;

        const cvePos = new THREE.Vector3(
          Math.cos(cveAngle) * cveRadius,
          ySpread,
          Math.sin(cveAngle) * cveRadius,
        );

        const colorHex = SEVERITY_COLORS[cve.severity];
        const cvssVal = parseFloat(cve.cvss) || 6.0;
        // Sharp compact beacon size scaled gently by CVSS
        const coreRadius = 0.075 + (cvssVal / 10) * 0.045;

        const cveGroup = new THREE.Group();
        cveGroup.position.copy(cvePos);
        cveGroup.scale.setScalar(coreRadius);

        // Clean flat luminous core (no glossy plastic billiard highlight)
        const cveCoreMat = track(
          new THREE.MeshBasicMaterial({
            color: colorHex,
          }),
        );
        const cveCore = new THREE.Mesh(cveCoreGeo, cveCoreMat);
        cveGroup.add(cveCore);

        // Razor-thin outer beacon ring
        const cveRingMat = track(
          new THREE.MeshBasicMaterial({
            color: colorHex,
            transparent: true,
            opacity: cve.severity === "CRITICAL" ? 0.8 : 0.48,
            side: THREE.DoubleSide,
          }),
        );
        const cveRing = new THREE.Mesh(cveRingGeo, cveRingMat);
        cveGroup.add(cveRing);
        billboardRings.push(cveRing);

        // Subtle second radar ring for CRITICAL (9.1)
        if (cve.severity === "CRITICAL") {
          const critOuterMat = track(
            new THREE.MeshBasicMaterial({
              color: colorHex,
              transparent: true,
              opacity: 0.35,
              side: THREE.DoubleSide,
            }),
          );
          const critOuterRing = new THREE.Mesh(
            cveOuterCriticalRingGeo,
            critOuterMat,
          );
          cveGroup.add(critOuterRing);
          billboardRings.push(critOuterRing);
          criticalPulseRings.push(critOuterRing);
        }

        graphGroup.add(cveGroup);

        // Tight subtle glow right behind the beacon dot
        const cveGlowMat = track(
          new THREE.SpriteMaterial({
            map: glowTexture,
            color: colorHex,
            transparent: true,
            opacity: cve.severity === "CRITICAL" ? 0.38 : 0.22,
            blending: isDark ? THREE.AdditiveBlending : THREE.NormalBlending,
            depthWrite: false,
          }),
        );
        const cveGlow = new THREE.Sprite(cveGlowMat);
        cveGlow.position.copy(cvePos);
        const haloScale = cve.severity === "CRITICAL" ? 0.92 : 0.62;
        cveGlow.scale.set(haloScale, haloScale, 1);
        graphGroup.add(cveGlow);

        const cveLabel = createLabelSprite(cve.id, {
          isDark,
          textColor: isDark ? "#e4e4e7" : "#27272a",
          fontSize: 16,
          fontWeight: 500,
          scaleMultiplier: 0.0056,
        });
        track(cveLabel.texture);
        track(cveLabel.material);
        cveLabel.sprite.position.set(
          cvePos.x,
          cvePos.y + coreRadius * 2.1 + 0.16,
          cvePos.z,
        );
        graphGroup.add(cveLabel.sprite);

        const cveHit = new THREE.Mesh(hitSphereGeo, hitMat);
        cveHit.position.copy(cvePos);
        cveHit.scale.setScalar(0.48);
        graphGroup.add(cveHit);
        hitMeshes.push(cveHit);
        interactiveNodes.push({
          hitMesh: cveHit,
          visualObject: cveGroup,
          labelMaterial: cveLabel.material,
          baseScale: coreRadius,
          position: cvePos,
          kind: "cve",
          id: cve.id,
          vendor: vendorName,
          cve,
          hoverInfo: { kind: "cve", cve },
        });

        // Vendor -> CVE hairline edge
        const cveEdgeGeo = track(
          new THREE.BufferGeometry().setFromPoints([vendorPos, cvePos]),
        );
        const cveEdgeMat = track(
          new THREE.LineBasicMaterial({
            color: colorHex,
            transparent: true,
            opacity: isDark ? 0.28 : 0.34,
          }),
        );
        const cveEdge = new THREE.Line(cveEdgeGeo, cveEdgeMat);
        graphGroup.add(cveEdge);
        edges.push({
          material: cveEdgeMat,
          vendor: vendorName,
          cveId: cve.id,
        });
      });
    });

    // Aspect-aware default framing so portrait phones keep all labels inside viewport
    const getDefaultRadius = (w: number, h: number) => {
      const aspect = w / Math.max(h, 1);
      if (aspect < 0.72) return 15.8;
      if (aspect < 1.0) return 12.6;
      return 9.6;
    };

    const orbit = {
      theta: 0.58,
      phi: 1.16,
      radius: getDefaultRadius(width, height),
      targetTheta: 0.58,
      targetPhi: 1.16,
      targetRadius: getDefaultRadius(width, height),
    };

    resetViewRef.current = () => {
      orbit.targetTheta = 0.58;
      orbit.targetPhi = 1.16;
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
        1.22 - pos.y * 0.14,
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
        dragDistance = 999;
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
            5.6,
            19,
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
        5.6,
        19,
      );
    };

    domEl.addEventListener("pointerdown", handlePointerDown);
    domEl.addEventListener("pointermove", handlePointerMove);
    domEl.addEventListener("pointerup", handlePointerUp);
    domEl.addEventListener("pointercancel", handlePointerUp);
    domEl.addEventListener("pointerleave", handlePointerLeave);
    domEl.addEventListener("wheel", handleWheel, { passive: false });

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

    let rafId = 0;
    const clock = new THREE.Clock();
    const camDir = new THREE.Vector3();

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      if (
        !prefersReducedMotion &&
        activePointers.size === 0 &&
        !hoveredNode &&
        !selectedCveIdRef.current
      ) {
        orbit.targetTheta += 0.0014;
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

      // Keep crisp 2D beacon rings aligned facing camera
      for (const ring of billboardRings) {
        ring.lookAt(camera.position);
      }

      if (!prefersReducedMotion) {
        const critPulse = 1 + Math.sin(elapsed * 2.4) * 0.12;
        for (const ring of criticalPulseRings) {
          ring.scale.setScalar(critPulse);
        }
      }

      if (selectionRing.visible) {
        const pulse = prefersReducedMotion
          ? 1
          : 1 + Math.sin(elapsed * 3.0) * 0.08;
        selectionRing.scale.setScalar(pulse);
      }

      const activeId = selectedCveIdRef.current;
      const activeVendor = activeId
        ? cveList.find((c) => c.id === activeId)?.vendor
        : hoveredNode?.vendor;

      camDir.copy(camera.position).normalize();

      for (const node of interactiveNodes) {
        const isDirectFocus =
          hoveredNode === node ||
          (activeId !== null && node.id === activeId);
        const isRelatedVendor =
          node.kind === "vendor" &&
          activeVendor !== undefined &&
          node.vendor === activeVendor;

        const scaleBoost = node.kind === "hub" ? 1.06 : 1.32;
        const targetScalar =
          node.baseScale * (isDirectFocus ? scaleBoost : 1.0);
        const nextScale = THREE.MathUtils.lerp(
          node.visualObject.scale.x,
          targetScalar,
          0.16,
        );
        node.visualObject.scale.setScalar(nextScale);

        // Depth-aware & focus-aware label opacity (prevents cluttered label soup)
        let targetLabelOpacity = 1;
        if (node.kind === "hub") {
          targetLabelOpacity = activeId ? 0.55 : 0.92;
        } else if (activeId) {
          targetLabelOpacity =
            isDirectFocus || isRelatedVendor ? 1 : 0.14;
        } else if (hoveredNode) {
          const isInHoveredGroup =
            isDirectFocus ||
            isRelatedVendor ||
            (hoveredNode.kind === "vendor" &&
              node.vendor === hoveredNode.vendor);
          targetLabelOpacity = isInHoveredGroup ? 1 : 0.18;
        } else {
          // Smooth depth fade: foreground labels stay sharp, rear labels recede softly
          const depthProjection = node.position.dot(camDir);
          const depthNorm = THREE.MathUtils.clamp(
            (depthProjection + 3.8) / 7.6,
            0,
            1,
          );
          if (node.kind === "vendor") {
            targetLabelOpacity = 0.35 + depthNorm * 0.6;
          } else {
            // CVE labels stay calm & understated unless in foreground or focused
            targetLabelOpacity = 0.16 + depthNorm * 0.56;
          }
        }

        node.labelMaterial.opacity = THREE.MathUtils.lerp(
          node.labelMaterial.opacity,
          targetLabelOpacity,
          0.14,
        );
      }

      for (const edge of edges) {
        let targetOpacity = isDark ? 0.24 : 0.28;
        if (activeId) {
          const isPathEdge =
            edge.cveId === activeId ||
            (!edge.cveId && edge.vendor === activeVendor);
          targetOpacity = isPathEdge ? 0.88 : isDark ? 0.06 : 0.08;
        } else if (hoveredNode) {
          const isHoveredPath =
            (hoveredNode.kind === "cve" &&
              (edge.cveId === hoveredNode.id ||
                (!edge.cveId && edge.vendor === hoveredNode.vendor))) ||
            (hoveredNode.kind === "vendor" &&
              edge.vendor === hoveredNode.vendor);
          targetOpacity = isHoveredPath ? 0.82 : isDark ? 0.09 : 0.12;
        }
        edge.material.opacity = THREE.MathUtils.lerp(
          edge.material.opacity,
          targetOpacity,
          0.14,
        );
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      for (const cancel of cancelImageLoads) {
        cancel();
      }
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
        {webglErrorText}
      </div>
    );
  }

  return <div ref={containerRef} className="h-full w-full" />;
}
