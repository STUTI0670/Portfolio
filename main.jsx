
import React, { useEffect, useRef, useState, useCallback } from "react";
import * as THREE from "three";

/* =========================================================
   RESUME DATA
   ========================================================= */

const EXPERIENCE = [
  { app: "microsoft.exe", role: "SWE Intern", org: "Microsoft", period: "May 2026 — Present", bullets: [
    "Built a dataset-backed accuracy evaluation framework for Copilot SharePoint Admin Center.",
    "Shipped an end-to-end test dataset platform: CSV→ADLS ingestion, SharePoint List mapping, PowerShell joblets.",
    "Designed synthetic datasets of 200K+ records with TSV query sets and YAML assertions.",
  ]},
  { app: "niti-aayog.exe", role: "Intern", org: "NITI Aayog", period: "Jun 2025 — Nov 2025", bullets: [
    "Built a web-based PM visit portal in a team of 3 (role-based entry, review, status tracking).",
    "Developed an agriculture dashboard spanning 28 Indian states and 6 global regions.",
  ]},
  { app: "drdo-lab.exe", role: "Research Intern", org: "DRDO", period: "Jan 2025 — Apr 2025", bullets: [
    "Trained Autoencoder variants on MNIST (60,000 images) for unsupervised feature extraction.",
    "Reached reconstruction loss of 0.1–0.2 via dropout + batch normalization.",
    "Visualized the latent space with t-SNE and UMAP.",
  ]},
];

const PROJECTS = [
  { app: "word-to-pdf.exe", name: "Word-to-PDF Converter", period: "Apr 2026", stack: ["React", "Node.js", "Express"], bullets: [
    "Client-server pipeline converting .docx to PDF via a REST API.",
    "/convert endpoint handling uploads and generated output.",
    "Multer + LibreOffice for server-side conversion.",
  ]},
  { app: "scam-radar.exe", name: "Scam Radar", period: "Mar 2026", stack: ["React", "Node.js", "Express"], bullets: [
    "Full-stack system flagging scam indicators in job messages.",
    "0–100 risk score with structured reasoning output.",
    "4-factor risk model via LLM analysis (OpenRouter).",
  ]},
  { app: "code-editor.exe", name: "Code Editor", period: "Jun 2025", stack: ["JavaScript", "HTML", "CSS"], bullets: [
    "Browser editor with real-time HTML/CSS/JS execution.",
    "Live preview via iframe + srcdoc, no reloads.",
    "Lighthouse 100, 0ms blocking, 0 layout shift.",
  ]},
];

const OS_APPS = [...EXPERIENCE, ...PROJECTS];

const SKILLS = [
  { label: "Languages", items: ["C", "C++", "SQL"] },
  { label: "Web", items: ["HTML", "CSS", "JavaScript", "React"] },
  { label: "CS Fundamentals", items: ["OOP", "DBMS"] },
  { label: "Tools", items: ["Git / GitHub", "VS Code"] },
];

const EDUCATION = [
  { school: "Indira Gandhi Delhi Technical University for Women", degree: "B.Tech, Electronics & Communication Engineering", period: "2023 — 2027", score: "8.76 CGPA" },
  { school: "Tyagi Public School", degree: "Senior Secondary — Class XII", period: "2021 — 2023", score: "88%" },
  { school: "Bal Bharati Public School", degree: "High School — Class X", period: "2016 — 2021", score: "95.2%" },
];

const FUN_FACTS = [
  { title: "Top 600 / 46,000+", detail: "Flipkart Runway, Mar 2025" },
  { title: "650+ problems solved", detail: "LeetCode · GFG · CodeStudio" },
  { title: "200+ students mentored", detail: "DSA Mentor, Lean In Mentorship Program" },
  { title: "160+ placement records managed", detail: "Coordinator, T&P Cell, IGDTUW" },
];

const CAREER_STEPS = ["IGDTUW '23", "DRDO", "NITI Aayog", "Microsoft", "Open Source", "Future"];
const ARCH_FLOW = ["CSV", "ADLS", "SharePoint Mapping", "Dataset Engine", "Evaluation Framework"];

/* =========================================================
   MATH / TEXTURE HELPERS
   ========================================================= */

const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function makeCanvas(w, h) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  return { canvas, ctx: canvas.getContext("2d") };
}

function makeDotTexture() {
  const { canvas, ctx } = makeCanvas(64, 64);
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "rgba(255,255,255,0.9)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(canvas);
  return tex;
}

/* =========================================================
   COMPONENT
   ========================================================= */

export default function RoomPortfolio() {
  const mountRef = useRef(null);
  const apiRef = useRef(null);
  const [activePanel, setActivePanel] = useState(null); // 'skills'|'about'|'contact'|'education'|'funfacts'
  const [monitorOpen, setMonitorOpen] = useState(false);
  const [boardFocused, setBoardFocused] = useState(false);
  const [openWindows, setOpenWindows] = useState([]);
  const [dayMode, setDayMode] = useState(true);
  const [introLoading, setIntroLoading] = useState(true);
  const [hintVisible, setHintVisible] = useState(true);
  const [webglError, setWebglError] = useState(false);
  const zRef = useRef(10);

  const backToRoom = useCallback(() => {
    setActivePanel(null);
    setMonitorOpen(false);
    setBoardFocused(false);
    apiRef.current && apiRef.current.resetView();
  }, []);
  const closePanel = backToRoom;
  const closeMonitor = backToRoom;

  const toggleDay = useCallback(() => {
    setDayMode((d) => {
      apiRef.current && apiRef.current.setDay(!d);
      return !d;
    });
  }, []);

  const openApp = (app) => {
    setOpenWindows((prev) => {
      const exists = prev.find((w) => w.app === app.app);
      zRef.current += 1;
      if (exists) return prev.map((w) => (w.app === app.app ? { ...w, z: zRef.current, min: false } : w));
      const offset = (prev.length % 5) * 24;
      return [...prev, { id: app.app + "-" + Date.now(), app: app.app, x: 40 + offset, y: 30 + offset, z: zRef.current, min: false }];
    });
  };
  const closeAppWindow = (id) => setOpenWindows((prev) => prev.filter((w) => w.id !== id));
  const focusAppWindow = (id) => {
    zRef.current += 1;
    setOpenWindows((prev) => prev.map((w) => (w.id === id ? { ...w, z: zRef.current } : w)));
  };
  const dragRef = useRef(null);
  const onWinMove = useCallback((e) => {
    if (!dragRef.current) return;
    const { id, ox, oy } = dragRef.current;
    setOpenWindows((prev) => prev.map((w) => (w.id === id ? { ...w, x: Math.max(0, e.clientX - ox), y: Math.max(0, e.clientY - oy) } : w)));
  }, []);
  const onWinUp = useCallback(() => {
    dragRef.current = null;
    window.removeEventListener("pointermove", onWinMove);
    window.removeEventListener("pointerup", onWinUp);
  }, [onWinMove]);
  const onWinDown = (e, w) => {
    focusAppWindow(w.id);
    dragRef.current = { id: w.id, ox: e.clientX - w.x, oy: e.clientY - w.y };
    window.addEventListener("pointermove", onWinMove);
    window.addEventListener("pointerup", onWinUp);
  };

  /* ---------------- THREE.JS SETUP ---------------- */
  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    } catch (err) {
      setWebglError(true);
      return;
    }
    if (!renderer) {
      setWebglError(true);
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 60);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    mount.appendChild(renderer.domElement);

    const dotTex = makeDotTexture();

    /* ---------- palette ---------- */
    const PAL = {
      wall: 0xf3ede2,
      floor: 0xd8c6a8,
      floorDark: 0x2b2622,
      walnut: 0x6b4226,
      walnutDark: 0x4a2c17,
      black: 0x1c1a17,
      matte: 0x2a2724,
      cream: 0xf7f1e6,
      gold: 0xd8a84e,
      accent: 0xff8a4c,
      accent2: 0x5ad1c7,
      skyDay: 0x9fc9e8,
      skyNight: 0x0c1230,
    };

    /* ---------- lights ---------- */
    const hemi = new THREE.HemisphereLight(0xffffff, 0x453824, 0.65);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfff0d8, 1.35);
    sun.position.set(3.2, 4.4, 2.6);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1536, 1536);
    sun.shadow.camera.near = 1;
    sun.shadow.camera.far = 14;
    sun.shadow.camera.left = -5;
    sun.shadow.camera.right = 5;
    sun.shadow.camera.top = 5;
    sun.shadow.camera.bottom = -3;
    sun.shadow.bias = -0.0018;
    scene.add(sun);
    scene.add(sun.target);
    sun.target.position.set(0, 0.8, -1.4);

    const fill = new THREE.PointLight(0xbfe0ff, 0.35, 10);
    fill.position.set(-3, 2.2, 2);
    scene.add(fill);

    scene.fog = new THREE.Fog(PAL.wall, 6, 15);
    scene.background = new THREE.Color(0x0b0a09);

    /* ---------- materials ---------- */
    const matWall = new THREE.MeshStandardMaterial({ color: PAL.wall, roughness: 0.95, metalness: 0.02 });
    const matFloor = new THREE.MeshStandardMaterial({ color: PAL.floor, roughness: 0.75, metalness: 0.04 });
    const matWalnut = new THREE.MeshStandardMaterial({ color: PAL.walnut, roughness: 0.42, metalness: 0.12 });
    const matWalnutDark = new THREE.MeshStandardMaterial({ color: PAL.walnutDark, roughness: 0.45, metalness: 0.1 });
    const matBlack = new THREE.MeshStandardMaterial({ color: PAL.black, roughness: 0.35, metalness: 0.55 });
    const matMatte = new THREE.MeshStandardMaterial({ color: PAL.matte, roughness: 0.85, metalness: 0.05 });
    const matFrame = new THREE.MeshStandardMaterial({ color: 0x211f1c, roughness: 0.5, metalness: 0.4 });
    const matGlass = new THREE.MeshPhysicalMaterial({ color: 0xbfe8ff, roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.28 });
    const matFabric = new THREE.MeshStandardMaterial({ color: 0x2e2b28, roughness: 0.95, metalness: 0 });
    const matLeaf = new THREE.MeshStandardMaterial({ color: 0x3f7a4e, roughness: 0.7, metalness: 0.02 });
    const matPot = new THREE.MeshStandardMaterial({ color: 0xb35b34, roughness: 0.8, metalness: 0.05 });

    /* ---------- root groups ---------- */
    const room = new THREE.Group();
    scene.add(room);
    const interactive = []; // { mesh, key, focus:{pos,target} }

    function addShadow(mesh, cast = true, receive = false) {
      mesh.castShadow = cast;
      mesh.receiveShadow = receive;
      return mesh;
    }

    /* ---------- floor ---------- */
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(11, 8), matFloor);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0, 0.4);
    addShadow(floor, false, true);
    room.add(floor);

    // subtle rug under desk
    const rug = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.6), new THREE.MeshStandardMaterial({ color: 0xc7a869, roughness: 0.95 }));
    rug.rotation.x = -Math.PI / 2;
    rug.position.set(0, 0.005, -0.5);
    rug.receiveShadow = true;
    room.add(rug);

    /* ---------- back wall (with window opening) ---------- */
    const wallY = 4, wallZ = -3;
    const winX0 = 0.9, winX1 = 4.4, winY0 = 1.0, winY1 = 3.15;

    function wallSeg(x0, x1, y0, y1) {
      const w = x1 - x0, h = y1 - y0;
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.12), matWall);
      m.position.set((x0 + x1) / 2, (y0 + y1) / 2, wallZ);
      addShadow(m, false, true);
      room.add(m);
      return m;
    }
    wallSeg(-5, winX0, 0, wallY);
    wallSeg(winX1, 5, 0, wallY);
    wallSeg(winX0, winX1, 0, winY0);
    wallSeg(winX0, winX1, winY1, wallY);

    // window frame
    const frameMat = matFrame;
    function frameBar(x, y, w, h, d = 0.08) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), frameMat);
      m.position.set(x, y, wallZ + 0.09);
      room.add(m);
    }
    frameBar((winX0 + winX1) / 2, winY0, winX1 - winX0 + 0.1, 0.08);
    frameBar((winX0 + winX1) / 2, winY1, winX1 - winX0 + 0.1, 0.08);
    frameBar(winX0, (winY0 + winY1) / 2, 0.08, winY1 - winY0 + 0.1);
    frameBar(winX1, (winY0 + winY1) / 2, 0.08, winY1 - winY0 + 0.1);
    frameBar((winX0 + winX1) / 2, (winY0 + winY1) / 2, 0.06, winY1 - winY0); // vertical mullion
    frameBar((winX0 + winX1) / 2, (winY0 + winY1) / 2, winX1 - winX0, 0.06); // horizontal mullion

    /* ---------- sky / skyline / clouds / birds ---------- */
    const skyGroup = new THREE.Group();
    skyGroup.position.z = -4.4;
    room.add(skyGroup);

    const skyMat = new THREE.MeshBasicMaterial({ color: PAL.skyDay, fog: false });
    const sky = new THREE.Mesh(new THREE.PlaneGeometry(9, 6), skyMat);
    sky.position.set(2.6, 2.1, 0);
    skyGroup.add(sky);

    const skylineGroup = new THREE.Group();
    skyGroup.add(skylineGroup);
    const buildingMat = new THREE.MeshBasicMaterial({ color: 0x233047, fog: false });
    for (let i = 0; i < 9; i++) {
      const bw = 0.32 + Math.random() * 0.35;
      const bh = 0.6 + Math.random() * 1.7;
      const b = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 0.2), buildingMat);
      b.position.set(0.6 + i * 0.42, bh / 2, 0.4);
      skylineGroup.add(b);
    }

    const cloudMat = new THREE.SpriteMaterial({ map: dotTex, color: 0xffffff, transparent: true, opacity: 0.75, fog: false, depthWrite: false });
    const clouds = [];
    for (let i = 0; i < 4; i++) {
      const c = new THREE.Sprite(cloudMat.clone());
      c.scale.set(1.6, 0.55, 1);
      c.position.set(0.8 + i * 1.9, 2.6 + (i % 2) * 0.5, 0.6);
      skyGroup.add(c);
      clouds.push(c);
    }

    const birds = [];
    for (let i = 0; i < 3; i++) {
      const bg = new THREE.Group();
      const wingMat = new THREE.MeshBasicMaterial({ color: 0x1a1a1a, fog: false });
      const wL = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.012, 0.012), wingMat);
      const wR = wL.clone();
      wL.position.set(-0.045, 0, 0);
      wR.position.set(0.045, 0, 0);
      bg.add(wL, wR);
      bg.position.set(1 + i * 1.3, 3.2 + i * 0.2, 0.7);
      skyGroup.add(bg);
      birds.push({ group: bg, wL, wR, phase: Math.random() * 10, speed: 0.08 + Math.random() * 0.04, baseY: bg.position.y });
    }

    const stars = [];
    const starGeo = new THREE.BufferGeometry();
    const starPos = [];
    for (let i = 0; i < 60; i++) starPos.push((Math.random() - 0.5) * 8, Math.random() * 3.5 + 0.5, 0.2);
    starGeo.setAttribute("position", new THREE.Float32BufferAttribute(starPos, 3));
    const starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.03, map: dotTex, transparent: true, opacity: 0, depthWrite: false, fog: false });
    const starField = new THREE.Points(starGeo, starMat);
    skyGroup.add(starField);

    /* ---------- desk ---------- */
    const desk = new THREE.Group();
    desk.position.set(0, 0, -1.35);
    room.add(desk);

    const deskTop = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.08, 1.05), matWalnut);
    deskTop.position.set(0, 0.76, 0);
    addShadow(deskTop, true, true);
    desk.add(deskTop);

    [-2.15, 2.15].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.72, 0.09), matWalnutDark);
      leg.position.set(lx, 0.36, 0.4);
      addShadow(leg, true, false);
      desk.add(leg);
      const leg2 = leg.clone();
      leg2.position.z = -0.4;
      addShadow(leg2, true, false);
      desk.add(leg2);
    });

    const mat_ = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.015, 0.65), matFabric);
    mat_.position.set(-0.05, 0.8, 0.28);
    addShadow(mat_, true, false);
    desk.add(mat_);

    /* ---------- keyboard (interactive) ---------- */
    const kbGroup = new THREE.Group();
    kbGroup.position.set(-0.15, 0.812, 0.32);
    desk.add(kbGroup);
    const kbBody = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.025, 0.3), matBlack);
    addShadow(kbBody, true, false);
    kbGroup.add(kbBody);
    const keyGeo = new THREE.BoxGeometry(0.052, 0.012, 0.052);
    const keyMat = new THREE.MeshStandardMaterial({ color: 0x141312, roughness: 0.5, metalness: 0.3, emissive: 0x1c3f3a, emissiveIntensity: 0.5 });
    const keyMesh = new THREE.InstancedMesh(keyGeo, keyMat, 96);
    let ki = 0;
    const dummy = new THREE.Object3D();
    for (let r = 0; r < 6; r++) {
      for (let c = 0; c < 16; c++) {
        if (ki >= 96) break;
        dummy.position.set(-0.39 + c * 0.052, 0.019, -0.12 + r * 0.05);
        dummy.updateMatrix();
        keyMesh.setMatrixAt(ki, dummy.matrix);
        ki++;
      }
    }
    keyMesh.instanceMatrix.needsUpdate = true;
    keyMesh.castShadow = true;
    kbGroup.add(keyMesh);
    const kbGlow = new THREE.PointLight(0x35e0c8, 0.5, 0.9);
    kbGlow.position.set(0, 0.05, 0);
    kbGroup.add(kbGlow);
    interactive.push({ mesh: kbBody, key: "skills", focus: { pos: [0.05, 1.05, -0.55], target: [-0.15, 0.83, -1.03] } });
    interactive.push({ mesh: keyMesh, key: "skills", focus: { pos: [0.05, 1.05, -0.55], target: [-0.15, 0.83, -1.03] } });

    // mouse + pad
    const padMesh = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.008, 0.22), matFabric);
    padMesh.position.set(0.55, 0.805, 0.35);
    desk.add(padMesh);
    const mouseBody = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 10), matBlack);
    mouseBody.scale.set(1, 0.55, 1.5);
    mouseBody.position.set(0.55, 0.822, 0.35);
    addShadow(mouseBody, true, false);
    desk.add(mouseBody);

    /* ---------- monitor (interactive) ---------- */
    const monGroup = new THREE.Group();
    monGroup.position.set(-0.1, 0.9, -0.42);
    desk.add(monGroup);
    const monStand = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.09, 0.22, 16), matBlack);
    monStand.position.set(0, 0.11, 0);
    addShadow(monStand, true, false);
    monGroup.add(monStand);
    const monArm = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.24, 0.05), matBlack);
    monArm.position.set(0, 0.34, 0);
    addShadow(monArm, true, false);
    monGroup.add(monArm);
    const monBody = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.62, 0.04), matBlack);
    monBody.position.set(0, 0.62, 0);
    addShadow(monBody, true, false);
    monGroup.add(monBody);

    const deskCanvas = makeCanvas(1024, 420);
    const deskTex = new THREE.CanvasTexture(deskCanvas.canvas);
    function drawDesktop() {
      const { ctx } = deskCanvas;
      ctx.fillStyle = "#0d1a24";
      ctx.fillRect(0, 0, 1024, 420);
      const grad = ctx.createLinearGradient(0, 0, 1024, 420);
      grad.addColorStop(0, "#0f2233");
      grad.addColorStop(1, "#0a1520");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 1024, 420);
      ctx.fillStyle = "#eef2f5";
      ctx.font = "600 30px Inter, sans-serif";
      ctx.fillText("Stuti Sharma", 40, 60);
      ctx.font = "18px Inter, sans-serif";
      ctx.fillStyle = "#9fb3c2";
      ctx.fillText("Software Engineer · double-click the monitor to open", 40, 92);
      const apps = OS_APPS;
      apps.forEach((a, i) => {
        const x = 60 + (i % 3) * 320;
        const y = 140 + Math.floor(i / 3) * 130;
        ctx.fillStyle = "rgba(255,255,255,0.06)";
        ctx.fillRect(x, y, 280, 100);
        ctx.strokeStyle = "rgba(255,255,255,0.18)";
        ctx.strokeRect(x, y, 280, 100);
        ctx.fillStyle = "#d8a84e";
        ctx.font = "600 16px Inter, sans-serif";
        ctx.fillText(a.app, x + 16, y + 32);
        ctx.fillStyle = "#9fb3c2";
        ctx.font = "13px Inter, sans-serif";
        ctx.fillText(a.role ? a.role + " — " + a.org : a.name, x + 16, y + 56);
        ctx.fillText(a.period, x + 16, y + 76);
      });
      deskTex.needsUpdate = true;
    }
    drawDesktop();
    const monScreenMat = new THREE.MeshStandardMaterial({ map: deskTex, emissive: 0xffffff, emissiveMap: deskTex, emissiveIntensity: 0.7, roughness: 0.4, metalness: 0.05 });
    const monScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 0.55), monScreenMat);
    monScreen.position.set(0, 0.62, 0.021);
    monGroup.add(monScreen);
    interactive.push({ mesh: monScreen, key: "monitor", focus: { pos: [-0.1, 1.5, -1.15], target: [-0.1, 1.5, -1.75] } });
    interactive.push({ mesh: monBody, key: "monitor", focus: { pos: [-0.1, 1.5, -1.15], target: [-0.1, 1.5, -1.75] } });

    /* ---------- second monitor ---------- */
    const mon2Group = new THREE.Group();
    mon2Group.position.set(-1.55, 0.9, -0.32);
    mon2Group.rotation.y = 0.35;
    desk.add(mon2Group);
    const mon2Stand = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.07, 0.18, 12), matBlack);
    mon2Stand.position.y = 0.09;
    mon2Group.add(mon2Stand);
    const mon2Body = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.42, 0.035), matBlack);
    mon2Body.position.y = 0.42;
    addShadow(mon2Body, true, false);
    mon2Group.add(mon2Body);
    const logCanvas = makeCanvas(420, 300);
    const logTex = new THREE.CanvasTexture(logCanvas.canvas);
    let logLines = ["> build succeeded", "> 0 vulnerabilities", "> tests: 42 passed"];
    function drawLog() {
      const { ctx } = logCanvas;
      ctx.fillStyle = "#050c08";
      ctx.fillRect(0, 0, 420, 300);
      ctx.fillStyle = "#3be08a";
      ctx.font = "16px monospace";
      logLines.forEach((l, i) => ctx.fillText(l, 16, 40 + i * 26));
      logTex.needsUpdate = true;
    }
    drawLog();
    const mon2ScreenMat = new THREE.MeshStandardMaterial({ map: logTex, emissive: 0xffffff, emissiveMap: logTex, emissiveIntensity: 0.65, roughness: 0.5 });
    const mon2Screen = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.38), mon2ScreenMat);
    mon2Screen.position.set(0, 0.42, 0.019);
    mon2Group.add(mon2Screen);

    /* ---------- speakers ---------- */
    [[-0.95, -0.55], [0.85, -0.55]].forEach(([sx, sz]) => {
      const spk = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.24, 0.14), matMatte);
      spk.position.set(sx, 0.88, sz);
      addShadow(spk, true, false);
      desk.add(spk);
      const driver = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.01, 16), matBlack);
      driver.rotation.x = Math.PI / 2;
      driver.position.set(sx, 0.9, sz + 0.075);
      desk.add(driver);
    });

    /* ---------- coffee mug (interactive) ---------- */
    const mugGroup = new THREE.Group();
    mugGroup.position.set(-1.75, 0.81, 0.25);
    desk.add(mugGroup);
    const mugBody = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.048, 0.09, 16), matMatte);
    mugBody.position.y = 0.045;
    addShadow(mugBody, true, false);
    mugGroup.add(mugBody);
    const mugHandle = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.008, 8, 16, Math.PI * 1.3), matMatte);
    mugHandle.rotation.z = Math.PI / 2;
    mugHandle.position.set(0.06, 0.045, 0);
    mugGroup.add(mugHandle);
    const steamMat = new THREE.SpriteMaterial({ map: dotTex, color: 0xffffff, transparent: true, opacity: 0, depthWrite: false });
    const steamSprites = [];
    for (let i = 0; i < 4; i++) {
      const s = new THREE.Sprite(steamMat.clone());
      s.scale.set(0.05, 0.09, 1);
      s.position.set(0, 0.1 + i * 0.05, 0);
      mugGroup.add(s);
      steamSprites.push({ sprite: s, phase: i * 0.7 });
    }
    interactive.push({ mesh: mugBody, key: "funfacts", focus: { pos: [-1.55, 1.05, -0.55], target: [-1.72, 0.86, -1.05] } });

    /* ---------- notebook (interactive) ---------- */
    const nbGroup = new THREE.Group();
    nbGroup.position.set(1.55, 0.812, 0.28);
    nbGroup.rotation.y = -0.12;
    desk.add(nbGroup);
    const nbBase = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.012, 0.22), new THREE.MeshStandardMaterial({ color: 0xece3cf, roughness: 0.9 }));
    addShadow(nbBase, true, false);
    nbGroup.add(nbBase);
    const nbCover = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.01, 0.22), new THREE.MeshStandardMaterial({ color: 0x274b46, roughness: 0.7 }));
    nbCover.position.set(0, 0.006, -0.2);
    nbCover.rotation.x = -0.65;
    addShadow(nbCover, true, false);
    nbGroup.add(nbCover);
    interactive.push({ mesh: nbBase, key: "about", focus: { pos: [1.4, 1.05, -0.5], target: [1.55, 0.85, -1.0] } });
    interactive.push({ mesh: nbCover, key: "about", focus: { pos: [1.4, 1.05, -0.5], target: [1.55, 0.85, -1.0] } });

    /* ---------- phone (interactive) ---------- */
    const phoneGroup = new THREE.Group();
    phoneGroup.position.set(1.9, 0.816, 0.42);
    phoneGroup.rotation.set(-0.35, 0.3, 0);
    desk.add(phoneGroup);
    const phoneBody = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.15, 0.008), matBlack);
    addShadow(phoneBody, true, false);
    phoneGroup.add(phoneBody);
    const phoneScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.065, 0.135), new THREE.MeshStandardMaterial({ color: 0x1c2b3a, emissive: 0x2c4a63, emissiveIntensity: 0.5 }));
    phoneScreen.position.z = 0.005;
    phoneGroup.add(phoneScreen);
    interactive.push({ mesh: phoneBody, key: "contact", focus: { pos: [1.75, 1.0, -0.35], target: [1.9, 0.85, -0.85] } });

    /* ---------- PC tower ---------- */
    const pc = new THREE.Group();
    pc.position.set(-2.45, 0, -1.15);
    room.add(pc);
    const pcCase = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.62, 0.55), matBlack);
    pcCase.position.y = 0.32;
    addShadow(pcCase, true, false);
    pc.add(pcCase);
    const pcGlass = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.55, 0.48), matGlass);
    pcGlass.position.set(0.16, 0.33, 0);
    pc.add(pcGlass);
    const gpu = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.05, 0.22), matMatte);
    gpu.position.set(0.02, 0.28, 0);
    pc.add(gpu);
    const fanGroups = [];
    [0.18, 0.4].forEach((fy) => {
      const fg = new THREE.Group();
      fg.position.set(0.11, fy, 0);
      fg.rotation.y = Math.PI / 2;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.006, 8, 16), matBlack);
      fg.add(ring);
      const blades = new THREE.Group();
      for (let b = 0; b < 5; b++) {
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.008, 0.014), new THREE.MeshStandardMaterial({ color: 0xff5a3c, emissive: 0xff5a3c, emissiveIntensity: 0.9 }));
        blade.position.set(0.028, 0, 0);
        blade.rotation.z = (b / 5) * Math.PI * 2;
        blades.add(blade);
      }
      fg.add(blades);
      pc.add(fg);
      fanGroups.push(blades);
    });
    const pcLight = new THREE.PointLight(0xff5a3c, 0.6, 0.6);
    pcLight.position.set(0.1, 0.3, 0);
    pc.add(pcLight);
    // cable management
    const cableCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.05, 0.02, 0.2),
      new THREE.Vector3(0.02, 0.05, 0.05),
      new THREE.Vector3(0.06, 0.02, -0.15),
      new THREE.Vector3(0.02, 0.02, -0.24),
    ]);
    const cableMesh = new THREE.Mesh(new THREE.TubeGeometry(cableCurve, 20, 0.006, 6, false), matBlack);
    pc.add(cableMesh);

    /* ---------- wall shelf + books ---------- */
    const shelf = new THREE.Group();
    shelf.position.set(-3.9, 2.15, -2.86);
    room.add(shelf);
    const shelfBoard = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.04, 0.24), matWalnutDark);
    addShadow(shelfBoard, true, true);
    shelf.add(shelfBoard);
    const bookColors = [0x9a4b3a, 0x35604f, 0x2c4a63, 0xb08a3e, 0x6b3f57];
    let bx = -0.42;
    bookColors.forEach((c, i) => {
      const bw = 0.09 + (i % 2) * 0.03;
      const bh = 0.24 + (i % 3) * 0.03;
      const book = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 0.18), new THREE.MeshStandardMaterial({ color: c, roughness: 0.7 }));
      book.position.set(bx + bw / 2, bh / 2 + 0.02, 0);
      addShadow(book, true, false);
      shelf.add(book);
      bx += bw + 0.015;
    });
    interactive.push({ mesh: shelfBoard, key: "education", focus: { pos: [-3.35, 2.3, -1.7], target: [-3.9, 2.2, -2.86] } });

    /* ---------- whiteboard (interactive, canvas-drawn) ---------- */
    const wbGroup = new THREE.Group();
    wbGroup.position.set(-2.1, 2.15, -2.88);
    room.add(wbGroup);
    const wbFrame = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.98, 0.05), matFrame);
    addShadow(wbFrame, true, true);
    wbGroup.add(wbFrame);
    const wbCanvas = makeCanvas(760, 440);
    const wbTex = new THREE.CanvasTexture(wbCanvas.canvas);
    let wbProgress = 0;
    let wbPage = 0;
    let wbAnimating = false;
    let wbStart = 0;
    function drawWhiteboard(progress) {
      const { ctx } = wbCanvas;
      ctx.fillStyle = "#f6f5f0";
      ctx.fillRect(0, 0, 760, 440);
      ctx.strokeStyle = "#2c2a26";
      ctx.fillStyle = "#2c2a26";
      ctx.lineWidth = 2.4;
      ctx.font = "600 20px Inter, sans-serif";
      if (wbPage === 0) {
        ctx.fillText("CAREER PATH", 30, 40);
        const steps = CAREER_STEPS;
        const n = steps.length;
        steps.forEach((s, i) => {
          const reveal = clamp(progress * n - i, 0, 1);
          if (reveal <= 0) return;
          const x = 30 + i * 120;
          const y = 90;
          ctx.globalAlpha = reveal;
          ctx.strokeRect(x, y, 100, 46);
          ctx.font = "13px Inter, sans-serif";
          ctx.fillText(s, x + 8, y + 28, 90);
          if (i < n - 1) {
            ctx.beginPath();
            ctx.moveTo(x + 100, y + 23);
            ctx.lineTo(x + 118, y + 23);
            ctx.stroke();
          }
          ctx.globalAlpha = 1;
        });
        ctx.font = "600 18px Inter, sans-serif";
        ctx.fillText("What I'm building", 30, 200);
        const notes = ["Regulatory-grade test datasets", "Agriculture dashboards, 28 states", "Autoencoders on MNIST"];
        notes.forEach((t, i) => {
          const reveal = clamp(progress * 6 - (n + i), 0, 1);
          if (reveal <= 0) return;
          ctx.globalAlpha = reveal;
          ctx.beginPath();
          ctx.arc(40, 232 + i * 34, 4, 0, Math.PI * 2);
          ctx.fill();
          ctx.font = "16px Inter, sans-serif";
          ctx.fillText(t, 56, 238 + i * 34);
          ctx.globalAlpha = 1;
        });
      } else {
        ctx.fillText("EVAL PIPELINE ARCHITECTURE", 30, 40);
        const steps = ARCH_FLOW;
        const n = steps.length;
        steps.forEach((s, i) => {
          const reveal = clamp(progress * n - i, 0, 1);
          if (reveal <= 0) return;
          const y = 80 + i * 62;
          ctx.globalAlpha = reveal;
          ctx.strokeRect(60, y, 320, 40);
          ctx.font = "15px Inter, sans-serif";
          ctx.fillText(s, 76, y + 25);
          if (i < n - 1) {
            ctx.beginPath();
            ctx.moveTo(220, y + 40);
            ctx.lineTo(220, y + 58);
            ctx.stroke();
          }
          ctx.globalAlpha = 1;
        });
      }
      wbTex.needsUpdate = true;
    }
    drawWhiteboard(0);
    const wbSurfMat = new THREE.MeshStandardMaterial({ map: wbTex, color: 0xffffff, roughness: 0.92, metalness: 0 });
    const wbSurf = new THREE.Mesh(new THREE.PlaneGeometry(1.58, 0.86), wbSurfMat);
    wbSurf.position.z = 0.028;
    wbGroup.add(wbSurf);
    interactive.push({ mesh: wbSurf, key: "whiteboard", focus: { pos: [-2.1, 2.15, -1.55], target: [-2.1, 2.15, -2.88] } });
    interactive.push({ mesh: wbFrame, key: "whiteboard", focus: { pos: [-2.1, 2.15, -1.55], target: [-2.1, 2.15, -2.88] } });

    /* ---------- plants ---------- */
    function makePlant(scale) {
      const g = new THREE.Group();
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.09 * scale, 0.07 * scale, 0.12 * scale, 12), matPot);
      pot.position.y = 0.06 * scale;
      addShadow(pot, true, false);
      g.add(pot);
      const leaves = new THREE.Group();
      for (let i = 0; i < 6; i++) {
        const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.05 * scale, 6, 6), matLeaf);
        leaf.scale.set(0.5, 1.6, 0.5);
        const ang = (i / 6) * Math.PI * 2;
        leaf.position.set(Math.cos(ang) * 0.03 * scale, 0.16 * scale, Math.sin(ang) * 0.03 * scale);
        leaf.rotation.z = Math.cos(ang) * 0.4;
        leaf.rotation.x = Math.sin(ang) * 0.4;
        addShadow(leaf, true, false);
        leaves.add(leaf);
      }
      g.add(leaves);
      return { group: g, leaves };
    }
    const plantA = makePlant(1);
    plantA.group.position.set(-2.35, 0.812, 0.3);
    desk.add(plantA.group);
    const plantB = makePlant(1.8);
    plantB.group.position.set(4.55, 0, 0.9);
    room.add(plantB.group);

    /* ---------- ceiling fan ---------- */
    const fan = new THREE.Group();
    fan.position.set(0.4, 3.55, -0.4);
    room.add(fan);
    const fanHub = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.05, 12), matBlack);
    fan.add(fanHub);
    const fanBlades = new THREE.Group();
    for (let i = 0; i < 4; i++) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.012, 0.07), matMatte);
      blade.position.x = 0.24;
      blade.rotation.y = (i / 4) * Math.PI * 2;
      const pivot = new THREE.Group();
      pivot.rotation.y = (i / 4) * Math.PI * 2;
      const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.012, 0.07), matMatte);
      b2.position.x = 0.24;
      pivot.add(b2);
      fanBlades.add(pivot);
    }
    fan.add(fanBlades);

    /* ---------- desk clock ---------- */
    const clockGroup = new THREE.Group();
    clockGroup.position.set(1.15, 2.35, -2.87);
    room.add(clockGroup);
    const clockFace = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.02, 24), new THREE.MeshStandardMaterial({ color: 0xf7f1e6, roughness: 0.6 }));
    clockFace.rotation.x = Math.PI / 2;
    addShadow(clockFace, true, false);
    clockGroup.add(clockFace);
    const hourHand = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.07, 0.012), matBlack);
    hourHand.position.set(0, 0.035, 0.012);
    const hourPivot = new THREE.Group();
    hourPivot.add(hourHand);
    clockGroup.add(hourPivot);
    const minHand = new THREE.Mesh(new THREE.BoxGeometry(0.009, 0.1, 0.009), matBlack);
    minHand.position.set(0, 0.05, 0.014);
    const minPivot = new THREE.Group();
    minPivot.add(minHand);
    clockGroup.add(minPivot);

    /* ---------- LED strip accents ---------- */
    const ledStrip = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.012, 0.012), new THREE.MeshStandardMaterial({ color: PAL.accent2, emissive: PAL.accent2, emissiveIntensity: 1.4 }));
    ledStrip.position.set(-0.1, 0.9, -0.44);
    desk.add(ledStrip);
    const ledLight = new THREE.PointLight(PAL.accent2, 0.7, 1.4);
    ledLight.position.set(-0.1, 0.95, -0.4);
    desk.add(ledLight);

    /* ---------- dust particles ---------- */
    const dustCount = 90;
    const dustGeo = new THREE.BufferGeometry();
    const dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dustPos[i * 3] = (Math.random() - 0.5) * 6;
      dustPos[i * 3 + 1] = Math.random() * 2.6 + 0.3;
      dustPos[i * 3 + 2] = (Math.random() - 0.5) * 3 - 0.6;
    }
    dustGeo.setAttribute("position", new THREE.Float32BufferAttribute(dustPos, 3));
    const dustMat = new THREE.PointsMaterial({ size: 0.012, map: dotTex, color: 0xffe9c8, transparent: true, opacity: 0.5, depthWrite: false });
    const dust = new THREE.Points(dustGeo, dustMat);
    room.add(dust);

    /* ---------- helper: convert local focus arrays to Vector3 ---------- */
    interactive.forEach((it) => {
      it.focusPos = new THREE.Vector3(...it.focus.pos);
      it.focusTarget = new THREE.Vector3(...it.focus.target);
      it.mesh.userData.interactiveKey = it.key;
    });

    /* =========================================================
       CAMERA CONTROLLER
       ========================================================= */
    const DEFAULT_TARGET = new THREE.Vector3(0, 1.05, -1.15);
    const DEFAULT_RADIUS = 3.15;
    const DEFAULT_AZ = 0.0;
    const DEFAULT_POLAR = 1.15;

    const orbit = {
      target: DEFAULT_TARGET.clone(),
      azimuth: DEFAULT_AZ,
      polar: DEFAULT_POLAR,
      radius: DEFAULT_RADIUS,
      azVel: 0,
      polVel: 0,
      dragging: false,
      downOnCanvas: false,
      lastX: 0,
      lastY: 0,
      moved: 0,
      parAzOffset: 0,
      parPolOffset: 0,
      mouseNormX: 0,
      mouseNormY: 0,
      enabled: false,
    };

    const tween = { active: false, t0: 0, dur: 1, fromPos: new THREE.Vector3(), toPos: new THREE.Vector3(), fromTarget: new THREE.Vector3(), toTarget: new THREE.Vector3(), onDone: null };

    function beginTween(fromPos, toPos, fromTarget, toTarget, dur, onDone) {
      tween.fromPos.copy(fromPos);
      tween.toPos.copy(toPos);
      tween.fromTarget.copy(fromTarget);
      tween.toTarget.copy(toTarget);
      tween.t0 = performance.now();
      tween.dur = dur;
      tween.onDone = onDone || null;
      tween.active = true;
      orbit.enabled = false;
    }

    function startTween(toPos, toTarget, dur, onDone) {
      beginTween(camera.position, toPos, orbit.target, toTarget, dur, onDone);
    }

    function resetView() {
      startTween(
        new THREE.Vector3(
          DEFAULT_TARGET.x + DEFAULT_RADIUS * Math.sin(DEFAULT_POLAR) * Math.sin(DEFAULT_AZ),
          DEFAULT_TARGET.y + DEFAULT_RADIUS * Math.cos(DEFAULT_POLAR),
          DEFAULT_TARGET.z + DEFAULT_RADIUS * Math.sin(DEFAULT_POLAR) * Math.cos(DEFAULT_AZ)
        ),
        DEFAULT_TARGET,
        1.05,
        () => {
          orbit.azimuth = DEFAULT_AZ;
          orbit.polar = DEFAULT_POLAR;
          orbit.radius = DEFAULT_RADIUS;
          orbit.target.copy(DEFAULT_TARGET);
          orbit.enabled = true;
        }
      );
    }

    function focusKey(key) {
      const item = interactive.find((it) => it.key === key);
      if (!item) return;
      startTween(item.focusPos, item.focusTarget, 1.05, () => {
        orbit.enabled = false;
      });
    }

    /* ---- pointer handlers (orbit + click) ---- */
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();

    function onPointerDown(e) {
      orbit.dragging = true;
      orbit.downOnCanvas = true;
      orbit.moved = 0;
      orbit.lastX = e.clientX;
      orbit.lastY = e.clientY;
    }
    function onPointerMove(e) {
      const rect = renderer.domElement.getBoundingClientRect();
      orbit.mouseNormX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      orbit.mouseNormY = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      if (!orbit.dragging || !orbit.enabled) return;
      const dx = e.clientX - orbit.lastX;
      const dy = e.clientY - orbit.lastY;
      orbit.moved += Math.abs(dx) + Math.abs(dy);
      const sens = 0.0032;
      orbit.azVel = -dx * sens;
      orbit.polVel = -dy * sens;
      orbit.azimuth += orbit.azVel;
      orbit.polar = clamp(orbit.polar + orbit.polVel, 0.65, 1.45);
      orbit.azimuth = clamp(orbit.azimuth, -0.85, 0.85);
      orbit.lastX = e.clientX;
      orbit.lastY = e.clientY;
    }
    function onPointerUp(e) {
      orbit.dragging = false;
      if (orbit.downOnCanvas && orbit.moved < 6 && orbit.enabled) {
        const rect = renderer.domElement.getBoundingClientRect();
        ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(ndc, camera);
        const hits = raycaster.intersectObjects(interactive.map((it) => it.mesh), false);
        if (hits.length) {
          const key = hits[0].object.userData.interactiveKey;
          apiRef.current && apiRef.current.handleClick(key);
        }
      }
      orbit.downOnCanvas = false;
    }
    function onWheel(e) {
      if (!orbit.enabled) return;
      e.preventDefault();
      orbit.radius = clamp(orbit.radius + e.deltaY * 0.0016, DEFAULT_RADIUS * 0.72, DEFAULT_RADIUS * 1.25);
    }

    const dom = renderer.domElement;
    dom.style.touchAction = "none";
    dom.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    dom.addEventListener("wheel", onWheel, { passive: false });

    /* =========================================================
       ANIMATION LOOP
       ========================================================= */
    const clock = new THREE.Clock();
    let dayT = 1; // 1 = day, 0 = night (lerped)
    let dayTarget = 1;
    let rafId;

    function updateSizes() {
      const w = mount.clientWidth || 1;
      const h = mount.clientHeight || 1;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    }
    updateSizes();
    const ro = new (window.ResizeObserver || function () { return { observe: function(){}, disconnect: function(){} }; })(() => updateSizes());
    ro.observe(mount);

    function animate() {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;

      // day/night lerp
      dayT = lerp(dayT, dayTarget, dt * 1.4);
      const skyCol = new THREE.Color(PAL.skyNight).lerp(new THREE.Color(PAL.skyDay), dayT);
      skyMat.color.copy(skyCol);
      sun.intensity = lerp(0.15, 1.35, dayT);
      hemi.intensity = lerp(0.22, 0.65, dayT);
      starMat.opacity = 1 - dayT;
      renderer.toneMappingExposure = lerp(0.82, 1.05, dayT);

      // clouds drift
      if (!reducedMotion) {
        clouds.forEach((c, i) => {
          c.position.x += dt * 0.05;
          if (c.position.x > 7) c.position.x = -1.5;
        });
        birds.forEach((b) => {
          b.group.position.x += dt * b.speed;
          if (b.group.position.x > 6) b.group.position.x = -1.5;
          b.group.position.y = b.baseY + Math.sin(t * 3 + b.phase) * 0.03;
          const flap = Math.sin(t * 12 + b.phase) * 0.6;
          b.wL.rotation.z = flap;
          b.wR.rotation.z = -flap;
        });
        // plants sway
        [plantA, plantB].forEach((p, pi) => {
          p.leaves.children.forEach((leaf, li) => {
            leaf.rotation.z += Math.sin(t * 0.8 + li + pi) * 0.0009;
          });
        });
        // fans
        fanGroups.forEach((f) => (f.rotation.x += dt * 14));
        fanBlades.rotation.y += dt * 0.6;
        // steam
        steamSprites.forEach((s) => {
          const p = ((t * 0.35 + s.phase) % 1.4) / 1.4;
          s.sprite.position.y = 0.08 + p * 0.22;
          s.sprite.material.opacity = mugFullRef.current ? Math.sin(p * Math.PI) * 0.35 : 0;
        });
        // dust drift
        const pos = dustGeo.attributes.position;
        for (let i = 0; i < dustCount; i++) {
          let y = pos.getY(i) + dt * 0.03;
          if (y > 3) y = 0.2;
          pos.setY(i, y);
        }
        pos.needsUpdate = true;
        // fan LED / PC light hue cycle
        pcLight.intensity = 0.5 + Math.sin(t * 3) * 0.15;
        // clock hands (real time)
        const now = new Date();
        hourPivot.rotation.y = 0;
        hourPivot.rotation.z = -((now.getHours() % 12) / 12 + now.getMinutes() / 720) * Math.PI * 2;
        minPivot.rotation.z = -(now.getMinutes() / 60) * Math.PI * 2;
      }

      // whiteboard draw-in
      if (wbAnimating) {
        const p = clamp((performance.now() - wbStart) / 2200, 0, 1);
        drawWhiteboard(p);
        if (p >= 1) wbAnimating = false;
      }

      // camera tween
      if (tween.active) {
        const p = clamp((performance.now() - tween.t0) / (tween.dur * 1000), 0, 1);
        const e = easeInOutCubic(p);
        camera.position.lerpVectors(tween.fromPos, tween.toPos, e);
        const curTarget = new THREE.Vector3().lerpVectors(tween.fromTarget, tween.toTarget, e);
        camera.lookAt(curTarget);
        if (p >= 1) {
          tween.active = false;
          orbit.target.copy(tween.toTarget);
          if (tween.onDone) tween.onDone();
        }
      } else if (orbit.enabled) {
        // inertia damping
        if (!orbit.dragging) {
          orbit.azimuth += orbit.azVel;
          orbit.polar = clamp(orbit.polar + orbit.polVel, 0.65, 1.45);
          orbit.azimuth = clamp(orbit.azimuth, -0.85, 0.85);
          orbit.azVel *= 0.92;
          orbit.polVel *= 0.92;
        }
        // parallax lerp
        orbit.parAzOffset = lerp(orbit.parAzOffset, orbit.mouseNormX * 0.05, dt * 3);
        orbit.parPolOffset = lerp(orbit.parPolOffset, -orbit.mouseNormY * 0.02, dt * 3);

        const az = orbit.azimuth + orbit.parAzOffset;
        const pol = orbit.polar;
        camera.position.set(
          orbit.target.x + orbit.radius * Math.sin(pol) * Math.sin(az),
          orbit.target.y + orbit.radius * Math.cos(pol) + orbit.parPolOffset * orbit.radius,
          orbit.target.z + orbit.radius * Math.sin(pol) * Math.cos(az)
        );
        camera.lookAt(orbit.target);
      }

      renderer.render(scene, camera);
    }

    /* ---------- mugFullRef (bridged from React) ---------- */
    const mugFullRef = { current: true };

    /* ---------- cinematic intro ---------- */
    const introFrom = new THREE.Vector3(2.2, 5.2, 6.8);
    const introTo = new THREE.Vector3(
      DEFAULT_TARGET.x + DEFAULT_RADIUS * Math.sin(DEFAULT_POLAR) * Math.sin(DEFAULT_AZ),
      DEFAULT_TARGET.y + DEFAULT_RADIUS * Math.cos(DEFAULT_POLAR),
      DEFAULT_TARGET.z + DEFAULT_RADIUS * Math.sin(DEFAULT_POLAR) * Math.cos(DEFAULT_AZ)
    );
    camera.position.copy(reducedMotion ? introTo : introFrom);
    camera.lookAt(DEFAULT_TARGET);

    updateSizes();
    animate();

    if (reducedMotion) {
      orbit.enabled = true;
      setIntroLoading(false);
    } else {
      beginTween(introFrom, introTo, DEFAULT_TARGET, DEFAULT_TARGET, 3.1, () => {
        orbit.azimuth = DEFAULT_AZ;
        orbit.polar = DEFAULT_POLAR;
        orbit.radius = DEFAULT_RADIUS;
        orbit.target.copy(DEFAULT_TARGET);
        orbit.enabled = true;
      });
      setTimeout(() => setIntroLoading(false), 1400);
    }

    /* ---------- expose API to React ---------- */
    apiRef.current = {
      resetView,
      focusKey,
      setDay(isDay) {
        dayTarget = isDay ? 1 : 0;
      },
      setMugFull(v) {
        mugFullRef.current = v;
      },
      handleClick(key) {
        if (key === "monitor") {
          apiRef.current._openMonitor();
        } else if (key === "whiteboard") {
          apiRef.current._flipWhiteboard();
        } else {
          apiRef.current._openPanel(key);
        }
      },
      _openMonitor: () => {},
      _flipWhiteboard: () => {},
      _openPanel: () => {},
      flipBoard() {
        wbPage = (wbPage + 1) % 2;
        wbAnimating = true;
        wbStart = performance.now();
      },
      dispose() {
        cancelAnimationFrame(rafId);
        ro.disconnect();
        dom.removeEventListener("pointerdown", onPointerDown);
        window.removeEventListener("pointermove", onPointerMove);
        window.removeEventListener("pointerup", onPointerUp);
        dom.removeEventListener("wheel", onWheel);
        scene.traverse((obj) => {
          if (obj.geometry) obj.geometry.dispose();
          if (obj.material) {
            if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
            else obj.material.dispose();
          }
        });
        renderer.dispose();
        if (mount.contains(dom)) mount.removeChild(dom);
      },
    };

    // wire callbacks that need React state setters (declared after apiRef assembly to avoid TDZ issues)
    apiRef.current._openPanel = (key) => {
      focusKey(key);
      setActivePanel(key);
      setHintVisible(false);
    };
    apiRef.current._openMonitor = () => {
      focusKey("monitor");
      setTimeout(() => setMonitorOpen(true), 900);
      setHintVisible(false);
    };
    apiRef.current._flipWhiteboard = () => {
      focusKey("whiteboard");
      apiRef.current.flipBoard();
      setBoardFocused(true);
      setHintVisible(false);
    };

    return () => {
      apiRef.current && apiRef.current.dispose();
      apiRef.current = null;
    };
  }, []);

  useEffect(() => {
    apiRef.current && apiRef.current.setDay && apiRef.current.setDay(dayMode);
  }, [dayMode]);

  /* ---------------- RENDER ---------------- */

  const panelData = {
    skills: { title: "Skills", body: (
      <div>
        {SKILLS.map((g) => (
          <div key={g.label} className="rm-skillgroup">
            <div className="rm-skilllabel">{g.label}</div>
            <div className="rm-chips">
              {g.items.map((it) => (<span key={it}>{it}</span>))}
            </div>
          </div>
        ))}
      </div>
    ) },
    about: { title: "About", body: (
      <div>
        <p className="rm-p">B.Tech in Electronics &amp; Communication Engineering at IGDTUW (2023–2027), currently interning as a Software Engineer at Microsoft.</p>
        <p className="rm-p">Builds full-stack tools on the side and mentors juniors through DSA — 650+ problems solved across LeetCode, GFG and CodeStudio.</p>
      </div>
    ) },
    contact: { title: "Contact", body: (
      <div>
        <a className="rm-link" href="mailto:stuti067btece23@igdtuw.ac.in">stuti067btece23@igdtuw.ac.in</a>
        <a className="rm-link" href="tel:+919953134042">+91 99531 34042</a>
      </div>
    ) },
    education: { title: "Education", body: (
      <div>
        {EDUCATION.map((e) => (
          <div key={e.school} className="rm-edu">
            <div className="rm-edu-school">{e.school}</div>
            <div className="rm-edu-degree">{e.degree}</div>
            <div className="rm-edu-row"><span>{e.period}</span><span className="rm-edu-score">{e.score}</span></div>
          </div>
        ))}
      </div>
    ) },
    funfacts: { title: "Fun Facts", body: (
      <div>
        {FUN_FACTS.map((f) => (
          <div key={f.title} className="rm-fact">
            <div className="rm-fact-title">{f.title}</div>
            <div className="rm-fact-detail">{f.detail}</div>
          </div>
        ))}
      </div>
    ) },
  };

  return (
    <div className="rm-root">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600&family=Inter:wght@400;500;600&display=swap');

        .rm-root {
          --cream: #f7f2e8;
          --ink: #241f1a;
          --ink-soft: #6b5f52;
          --walnut: #7a4a2b;
          --gold: #c99a4f;
          --line: rgba(36,31,26,0.14);
          --panel: #fffdf8;
          --shadow: rgba(36,26,14,0.18);
          position: relative;
          background: #17130f;
          color: var(--ink);
          font-family: 'Inter', sans-serif;
        }
        .rm-root * { box-sizing: border-box; }

        .rm-topbar {
          display: flex; align-items: center; justify-content: space-between;
          padding: 1rem 1.3rem; background: var(--cream); border-bottom: 1px solid var(--line);
        }
        .rm-mark { font-family: 'Fraunces', serif; font-weight: 600; font-size: 1.05rem; color: var(--ink); }
        .rm-hint { font-size: 0.85rem; color: var(--ink-soft); transition: opacity .4s ease; }
        .rm-hint.hidden { opacity: 0; }
        .rm-daytoggle {
          font-family: 'Inter', sans-serif; font-size: 0.78rem; border: 1px solid var(--line); background: #fff;
          padding: 0.45rem 0.8rem; border-radius: 999px; cursor: pointer; color: var(--ink); display: flex; gap: 0.4rem; align-items: center;
        }
        .rm-daytoggle:hover { border-color: var(--walnut); }

        .rm-stage { position: relative; width: 100%; height: min(74vh, 660px); min-height: 420px; background: #0c0a08; overflow: hidden; }
        .rm-canvas-mount { position: absolute; inset: 0; }
        .rm-canvas-mount canvas { display: block; width: 100% !important; height: 100% !important; }
        .rm-vignette { position: absolute; inset: 0; pointer-events: none; box-shadow: inset 0 0 140px 40px rgba(0,0,0,0.55); }
        .rm-loading {
          position: absolute; inset: 0; display: flex; align-items: center; justify-content: center;
          background: #0c0a08; color: #f2e6d0; font-family: 'Fraunces', serif; font-size: 1.1rem; letter-spacing: 0.02em;
          transition: opacity .6s ease; z-index: 5;
        }
        .rm-loading.hidden { opacity: 0; pointer-events: none; }
        .rm-fallback { padding: 2rem; text-align: center; color: #f2e6d0; }
        .rm-backbar { position: absolute; left: 1.2rem; bottom: 1.2rem; z-index: 15; display: flex; gap: 0.6rem; }
        .rm-backbtn { font-family: 'Inter', sans-serif; font-size: 0.82rem; background: rgba(255,253,248,0.95); border: 1px solid var(--line); border-radius: 999px; padding: 0.5rem 0.95rem; cursor: pointer; color: var(--ink); box-shadow: 0 6px 18px rgba(0,0,0,0.25); }
        .rm-backbtn:hover { border-color: var(--walnut); }

        /* side panel */
        .rm-panel {
          position: absolute; top: 0; right: 0; height: 100%; width: min(360px, 88%);
          background: var(--panel); border-left: 1px solid var(--line); box-shadow: -12px 0 30px var(--shadow);
          transform: translateX(105%); transition: transform .45s cubic-bezier(.2,.7,.3,1);
          z-index: 10; padding: 1.5rem 1.4rem; overflow-y: auto;
        }
        .rm-panel.open { transform: translateX(0); }
        .rm-panel-head { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 1.1rem; }
        .rm-panel-title { font-family: 'Fraunces', serif; font-size: 1.4rem; font-weight: 600; }
        .rm-panel-close { cursor: pointer; font-size: 0.85rem; color: var(--ink-soft); border: 1px solid var(--line); border-radius: 999px; padding: 0.3rem 0.7rem; }
        .rm-p { font-size: 0.98rem; line-height: 1.6; color: var(--ink-soft); margin: 0 0 0.9rem; }
        .rm-link { display: block; font-size: 1rem; color: var(--walnut); text-decoration: none; margin-bottom: 0.6rem; border-bottom: 1px dashed var(--gold); width: fit-content; }
        .rm-skillgroup { margin-bottom: 1.4rem; }
        .rm-skilllabel { font-size: 0.72rem; letter-spacing: 0.08em; text-transform: uppercase; color: var(--walnut); margin-bottom: 0.5rem; }
        .rm-chips { display: flex; flex-wrap: wrap; gap: 0.45rem; }
        .rm-chips span { font-size: 0.85rem; border: 1px solid var(--line); border-radius: 999px; padding: 0.32rem 0.7rem; color: var(--ink); }
        .rm-edu { padding: 0.9rem 0; border-bottom: 1px solid var(--line); }
        .rm-edu:last-child { border-bottom: none; }
        .rm-edu-school { font-family: 'Fraunces', serif; font-weight: 600; font-size: 1rem; margin-bottom: 0.2rem; }
        .rm-edu-degree { font-size: 0.86rem; color: var(--ink-soft); }
        .rm-edu-row { display: flex; justify-content: space-between; font-size: 0.8rem; color: var(--ink-soft); margin-top: 0.3rem; }
        .rm-edu-score { color: var(--walnut); font-weight: 600; }
        .rm-fact { padding: 0.9rem 0; border-bottom: 1px solid var(--line); }
        .rm-fact:last-child { border-bottom: none; }
        .rm-fact-title { font-family: 'Fraunces', serif; font-weight: 600; font-size: 1.05rem; }
        .rm-fact-detail { font-size: 0.85rem; color: var(--ink-soft); margin-top: 0.2rem; }

        /* monitor / OS overlay */
        .rm-os { position: absolute; inset: 0; z-index: 20; background: #0d1a24; }
        .rm-os-top { display: flex; justify-content: space-between; align-items: center; padding: 0.9rem 1.2rem; border-bottom: 1px solid rgba(255,255,255,0.1); }
        .rm-os-title { font-family: 'Fraunces', serif; color: #eef2f5; font-size: 1rem; }
        .rm-os-exit { font-size: 0.78rem; color: #eef2f5; border: 1px solid rgba(255,255,255,0.25); padding: 0.4rem 0.8rem; border-radius: 999px; cursor: pointer; }
        .rm-os-icons { display: flex; flex-wrap: wrap; gap: 1.2rem; padding: 1.6rem; }
        .rm-os-icon { width: 120px; text-align: center; cursor: pointer; }
        .rm-os-icon-glyph { width: 64px; height: 64px; margin: 0 auto 0.5rem; background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.16); border-radius: 12px; display: flex; align-items: center; justify-content: center; color: #d8a84e; font-family: 'Fraunces', serif; font-size: 1.3rem; }
        .rm-os-icon-label { font-size: 0.78rem; color: #cfd8de; }
        .rm-win { position: absolute; width: 320px; background: #12212c; border: 1px solid rgba(255,255,255,0.14); border-radius: 10px; box-shadow: 0 20px 40px rgba(0,0,0,0.5); }
        .rm-win-head { display: flex; justify-content: space-between; align-items: center; padding: 0.6rem 0.8rem; cursor: grab; border-bottom: 1px solid rgba(255,255,255,0.1); }
        .rm-win-title { font-size: 0.85rem; color: #eef2f5; }
        .rm-win-btns { display: flex; gap: 6px; }
        .rm-win-btn { width: 11px; height: 11px; border-radius: 50%; cursor: pointer; }
        .rm-win-body { padding: 0.9rem; max-height: 240px; overflow-y: auto; }
        .rm-win-period { font-size: 0.78rem; color: #9fb3c2; margin-bottom: 0.5rem; }
        .rm-win-body ul { margin: 0; padding-left: 1.1rem; }
        .rm-win-body li { font-size: 0.86rem; color: #cfd8de; margin-bottom: 0.4rem; }
        .rm-win-stack { display: flex; flex-wrap: wrap; gap: 0.35rem; margin-top: 0.5rem; }
        .rm-win-stack span { font-size: 0.68rem; border: 1px solid #d8a84e; color: #d8a84e; border-radius: 999px; padding: 0.12rem 0.5rem; }

        .rm-quickfacts { display: flex; flex-wrap: wrap; gap: 1.2rem 2.2rem; justify-content: space-between; padding: 1.5rem 1.4rem; background: var(--cream); border-top: 1px solid var(--line); }
        .rm-qf-label { font-size: 0.7rem; letter-spacing: 0.08em; text-transform: uppercase; color: var(--walnut); margin-bottom: 0.4rem; }
        .rm-qf-value { font-size: 1rem; color: var(--ink); }
        .rm-qf-value a { color: var(--walnut); text-decoration: none; border-bottom: 1px dashed var(--gold); }

        @media (max-width: 640px) {
          .rm-hint { display: none; }
          .rm-panel { width: 100%; }
        }
      `}</style>

      <div className="rm-topbar">
        <div className="rm-mark">Stuti Sharma</div>
        <div className={`rm-hint ${hintVisible ? "" : "hidden"}`}>Drag to look around · click the desk to explore</div>
        <button className="rm-daytoggle" onClick={toggleDay}>{dayMode ? "☀ Day" : "🌙 Night"}</button>
      </div>

      <div className="rm-stage">
        <div ref={mountRef} className="rm-canvas-mount" />
        <div className="rm-vignette" />
        {!webglError && <div className={`rm-loading ${introLoading ? "" : "hidden"}`}>Entering workspace…</div>}
        {webglError && (
          <div className="rm-fallback">
            3D isn't available in this environment right now. Here's the short version: Software Engineer (B.Tech ECE, IGDTUW) ·
            SWE Intern @ Microsoft · previously DRDO &amp; NITI Aayog · 650+ DSA problems solved.
          </div>
        )}

        {boardFocused && !activePanel && !monitorOpen && (
          <div className="rm-backbar">
            <button className="rm-backbtn" onClick={backToRoom}>← Back to room</button>
            <button className="rm-backbtn" onClick={() => apiRef.current && apiRef.current.flipBoard()}>Flip diagram →</button>
          </div>
        )}

        {/* side panel */}
        <div className={`rm-panel ${activePanel ? "open" : ""}`}>
          {activePanel && (
            <>
              <div className="rm-panel-head">
                <div className="rm-panel-title">{panelData[activePanel].title}</div>
                <div className="rm-panel-close" onClick={closePanel}>✕ Close</div>
              </div>
              {panelData[activePanel].body}
            </>
          )}
        </div>

        {/* monitor OS overlay */}
        {monitorOpen && (
          <div className="rm-os">
            <div className="rm-os-top">
              <div className="rm-os-title">Stuti's Desktop</div>
              <div className="rm-os-exit" onClick={closeMonitor}>✕ Exit</div>
            </div>
            <div className="rm-os-icons">
              {OS_APPS.map((app) => (
                <div key={app.app} className="rm-os-icon" onClick={() => openApp(app)}>
                  <div className="rm-os-icon-glyph">{app.role ? "◆" : "▣"}</div>
                  <div className="rm-os-icon-label">{app.app}</div>
                </div>
              ))}
            </div>
            {openWindows.map((w) => {
              const app = OS_APPS.find((a) => a.app === w.app);
              if (!app || w.min) return null;
              return (
                <div key={w.id} className="rm-win" style={{ left: w.x, top: w.y, zIndex: w.z }} onMouseDown={() => focusAppWindow(w.id)}>
                  <div className="rm-win-head" onPointerDown={(e) => onWinDown(e, w)}>
                    <span className="rm-win-title">{app.app}</span>
                    <div className="rm-win-btns">
                      <span className="rm-win-btn" style={{ background: "#d8a84e" }} onClick={() => closeAppWindow(w.id)} />
                    </div>
                  </div>
                  <div className="rm-win-body">
                    <div className="rm-win-period">{app.role ? `${app.role} — ${app.org} · ${app.period}` : app.period}</div>
                    <ul>{app.bullets.map((b, i) => (<li key={i}>{b}</li>))}</ul>
                    {app.stack && (
                      <div className="rm-win-stack">{app.stack.map((s) => (<span key={s}>{s}</span>))}</div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="rm-quickfacts">
        <div>
          <div className="rm-qf-label">Role</div>
          <div className="rm-qf-value">Software Engineer · B.Tech ECE, IGDTUW '27</div>
        </div>
        <div>
          <div className="rm-qf-label">Currently</div>
          <div className="rm-qf-value">SWE Intern @ Microsoft</div>
        </div>
        <div>
          <div className="rm-qf-label">Contact</div>
          <div className="rm-qf-value"><a href="mailto:stuti067btece23@igdtuw.ac.in">Email</a> · <a href="tel:+919953134042">+91 99531 34042</a></div>
        </div>
      </div>
    </div>
  );
}
