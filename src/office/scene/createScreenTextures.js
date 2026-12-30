import * as THREE from "three";

/**
 * Generates lightweight, cached dark-mode developer & executive UI CanvasTextures
 * so every monitor and open laptop on Floor 05 displays realistic work content
 * with zero blank white screens and minimal GPU memory overhead.
 */
export function createScreenTextureBank(track) {
  const makeCanvasTex = (w, h, drawFn) => {
    if (typeof document === "undefined") {
      return track(new THREE.DataTexture(new Uint8Array([30, 34, 42, 255]), 1, 1));
    }
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const c = canvas.getContext("2d");
    if (c) {
      drawFn(c, w, h);
    }
    const tex = track(new THREE.CanvasTexture(canvas));
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  };

  const drawTopChrome = (c, w, title, accent = "#58a6ff") => {
    c.fillStyle = "#141820";
    c.fillRect(0, 0, w, 26);
    ["#f87171", "#fbbf24", "#34d399"].forEach((dot, i) => {
      c.fillStyle = dot;
      c.beginPath();
      c.arc(12 + i * 13, 13, 3.5, 0, Math.PI * 2);
      c.fill();
    });
    c.fillStyle = "#9ca3af";
    c.font = "bold 11px monospace";
    c.textAlign = "left";
    c.textBaseline = "middle";
    c.fillText(title, 54, 13);
    c.fillStyle = accent;
    c.fillRect(0, 25, w, 2);
  };

  const drawCodeLines = (c, x, y, lineSpecs, lineH = 11) => {
    lineSpecs.forEach((segs, row) => {
      let cx = x;
      const cy = y + row * lineH;
      c.fillStyle = "#4b5563";
      c.font = "10px monospace";
      c.fillText(String(row + 1).padStart(2, " "), x - 18, cy);
      segs.forEach(([wSeg, col]) => {
        c.fillStyle = col;
        c.fillRect(cx, cy - 3, wSeg, 5);
        cx += wSeg + 5;
      });
    });
  };

  // 1. Dark VS Code React / JSX Editor
  const vscodeReact = makeCanvasTex(320, 200, (c, w, h) => {
    c.fillStyle = "#181a22";
    c.fillRect(0, 0, w, h);
    drawTopChrome(c, w, "OfficePage.jsx — VS Code", "#60a5fa");
    // Sidebar
    c.fillStyle = "#13151c";
    c.fillRect(0, 27, 68, h - 41);
    [42, 56, 70, 84, 98, 112, 126].forEach((fy, idx) => {
      c.fillStyle = idx === 2 ? "#282e3d" : "transparent";
      c.fillRect(4, fy - 4, 60, 12);
      c.fillStyle = idx === 2 ? "#93c5fd" : "#6b7280";
      c.fillRect(10, fy, 42 - (idx % 3) * 8, 4);
    });
    drawCodeLines(c, 96, 44, [
      [[28, "#c084fc"], [46, "#60a5fa"], [32, "#34d399"]],
      [[22, "#c084fc"], [54, "#f472b6"], [24, "#93c5fd"]],
      [[38, "#60a5fa"], [62, "#fbbf24"]],
      [[18, "#c084fc"], [44, "#34d399"], [50, "#e5e7eb"]],
      [[26, "#38bdf8"], [70, "#a78bfa"], [28, "#34d399"]],
      [[42, "#f472b6"], [36, "#fbbf24"], [44, "#60a5fa"]],
      [[20, "#34d399"], [82, "#9ca3af"]],
      [[34, "#60a5fa"], [48, "#c084fc"], [38, "#34d399"]],
      [[16, "#fbbf24"], [58, "#60a5fa"], [42, "#f472b6"]],
      [[30, "#c084fc"], [40, "#34d399"]],
      [[48, "#60a5fa"], [64, "#fbbf24"]],
    ]);
    c.fillStyle = "#1d4ed8";
    c.fillRect(0, h - 14, w, 14);
  });

  // 2. Backend Node.js / Express API Service
  const backendNode = makeCanvasTex(320, 200, (c, w, h) => {
    c.fillStyle = "#151921";
    c.fillRect(0, 0, w, h);
    drawTopChrome(c, w, "apiRouter.js — Node / Express", "#34d399");
    drawCodeLines(c, 28, 42, [
      [[34, "#34d399"], [52, "#60a5fa"], [46, "#fbbf24"]],
      [[24, "#c084fc"], [74, "#e5e7eb"], [36, "#34d399"]],
      [[46, "#38bdf8"], [62, "#f472b6"]],
      [[28, "#fbbf24"], [88, "#93c5fd"]],
      [[32, "#34d399"], [48, "#c084fc"], [60, "#e5e7eb"]],
      [[24, "#60a5fa"], [70, "#34d399"]],
      [[40, "#f472b6"], [56, "#fbbf24"]],
    ], 11);
    // Split terminal pane at bottom
    c.fillStyle = "#0e1117";
    c.fillRect(0, 124, w, h - 124);
    c.fillStyle = "#22c55e";
    c.fillRect(0, 124, w, 2);
    c.fillStyle = "#34d399";
    c.font = "10px monospace";
    c.fillText("$ node server.js  [PORT 8080 OK]", 12, 142);
    c.fillStyle = "#9ca3af";
    c.fillText("GET /api/projects 200 11ms", 12, 158);
    c.fillText("POST /api/contact  201 18ms", 12, 174);
  });

  // 3. Database SQL Queries & Table Structure
  const sqlDatabase = makeCanvasTex(320, 200, (c, w, h) => {
    c.fillStyle = "#141822";
    c.fillRect(0, 0, w, h);
    drawTopChrome(c, w, "MySQL Query Console — portfolio_db", "#fbbf24");
    c.fillStyle = "#fbbf24";
    c.font = "bold 10px monospace";
    c.fillText("SELECT id, title, stack, status", 14, 42);
    c.fillStyle = "#93c5fd";
    c.fillText("FROM projects WHERE active = 1;", 14, 56);
    // Table Grid
    c.fillStyle = "#1f2634";
    c.fillRect(14, 72, w - 28, 20);
    c.fillStyle = "#e5e7eb";
    c.fillText("ID   PROJECT_NAME       STATUS", 22, 83);
    for (let r = 0; r < 5; r += 1) {
      const ry = 96 + r * 18;
      c.fillStyle = r % 2 === 0 ? "#181e29" : "#151a24";
      c.fillRect(14, ry, w - 28, 16);
      c.fillStyle = "#38bdf8";
      c.fillRect(22, ry + 5, 16, 5);
      c.fillStyle = "#cbd5e1";
      c.fillRect(52, ry + 5, 92 - (r % 3) * 14, 5);
      c.fillStyle = "#22c55e";
      c.fillRect(216, ry + 4, 46, 7);
    }
  });

  // 4. Developer Build & Git Terminal
  const terminalBuild = makeCanvasTex(320, 200, (c, w, h) => {
    c.fillStyle = "#0f1218";
    c.fillRect(0, 0, w, h);
    drawTopChrome(c, w, "PowerShell — portfolio-website", "#22c55e");
    c.font = "10px monospace";
    const lines = [
      ["#93c5fd", "> npm run build"],
      ["#34d399", "vite v8.2.1 building client..."],
      ["#cbd5e1", "transforming... 108 modules OK"],
      ["#22c55e", "✓ built in 736ms (0 errors)"],
      ["#fbbf24", "> git status --short"],
      ["#34d399", "M src/office/scene/buildInterior.js"],
      ["#34d399", "✓ All spatial QA checks passed"],
    ];
    lines.forEach(([col, txt], i) => {
      c.fillStyle = col;
      c.fillText(txt, 14, 44 + i * 20);
    });
  });

  // 5. Localhost Web App Browser Preview
  const browserApp = makeCanvasTex(320, 200, (c, w, h) => {
    c.fillStyle = "#171c26";
    c.fillRect(0, 0, w, h);
    drawTopChrome(c, w, "http://localhost:5173/dashboard", "#38bdf8");
    // Sidebar + Main Content Cards
    c.fillStyle = "#11151d";
    c.fillRect(8, 34, 56, h - 42);
    c.fillStyle = "#2563eb";
    c.fillRect(14, 44, 44, 14);
    [66, 86, 106, 126].forEach((yy) => {
      c.fillStyle = "#334155";
      c.fillRect(14, yy, 44, 10);
    });
    for (let k = 0; k < 3; k += 1) {
      const kx = 74 + k * 78;
      c.fillStyle = "#202736";
      c.fillRect(kx, 36, 70, 46);
      c.fillStyle = k === 0 ? "#38bdf8" : k === 1 ? "#34d399" : "#c5a477";
      c.fillRect(kx, 36, 70, 4);
      c.fillStyle = "#f1f5f9";
      c.fillRect(kx + 10, 52, 34, 10);
    }
    c.fillStyle = "#202736";
    c.fillRect(74, 92, 234, 96);
    c.fillStyle = "#38bdf8";
    c.fillRect(88, 108, 110, 10);
    c.fillStyle = "#475569";
    c.fillRect(88, 128, 196, 8);
    c.fillRect(88, 144, 168, 8);
    c.fillRect(88, 160, 130, 8);
  });

  // 6. Dark Analytics & API Latency Dashboard
  const analyticsDash = makeCanvasTex(320, 200, (c, w, h) => {
    c.fillStyle = "#12161f";
    c.fillRect(0, 0, w, h);
    drawTopChrome(c, w, "Telemetry & Performance Monitor", "#c5a477");
    for (let b = 0; b < 9; b += 1) {
      const bh = 28 + ((b * 31) % 66);
      c.fillStyle = b % 3 === 0 ? "#38bdf8" : b % 3 === 1 ? "#c5a477" : "#34d399";
      c.fillRect(22 + b * 31, 132 - bh, 18, bh);
    }
    c.strokeStyle = "#f472b6";
    c.lineWidth = 2.5;
    c.beginPath();
    c.moveTo(22, 168);
    c.lineTo(74, 152);
    c.lineTo(132, 160);
    c.lineTo(192, 142);
    c.lineTo(248, 148);
    c.lineTo(298, 134);
    c.stroke();
  });

  // 7. GitHub Repository & Commit Diffs
  const githubRepo = makeCanvasTex(320, 200, (c, w, h) => {
    c.fillStyle = "#0d1117";
    c.fillRect(0, 0, w, h);
    drawTopChrome(c, w, "github.com/hetnariya/hq-3d", "#a78bfa");
    c.fillStyle = "#238636";
    c.fillRect(16, 38, 62, 18);
    c.fillStyle = "#ffffff";
    c.font = "bold 10px sans-serif";
    c.fillText("Merged PR", 22, 47);
    c.fillStyle = "#e6edf3";
    c.fillRect(88, 42, 160, 8);
    for (let i = 0; i < 6; i += 1) {
      const ry = 70 + i * 20;
      c.fillStyle = "#161b22";
      c.fillRect(16, ry, w - 32, 15);
      c.fillStyle = "#58a6ff";
      c.fillRect(24, ry + 5, 118 - (i % 3) * 18, 5);
      c.fillStyle = "#2ea043";
      c.fillRect(236, ry + 5, 24, 5);
      c.fillStyle = "#f85149";
      c.fillRect(266, ry + 5, 18, 5);
    }
  });

  // 8. CSS Architecture & UI Token Inspector
  const cssArchitecture = makeCanvasTex(320, 200, (c, w, h) => {
    c.fillStyle = "#191c25";
    c.fillRect(0, 0, w, h);
    drawTopChrome(c, w, "design-tokens.css — Styles", "#f472b6");
    drawCodeLines(c, 28, 42, [
      [[42, "#fbbf24"], [58, "#f472b6"]],
      [[34, "#38bdf8"], [72, "#a78bfa"], [24, "#e5e7eb"]],
      [[28, "#34d399"], [60, "#fbbf24"]],
      [[46, "#38bdf8"], [42, "#f472b6"]],
      [[38, "#c084fc"], [68, "#34d399"]],
    ], 12);
    // Color Token Swatches
    ["#e9ded0", "#d5bba5", "#c5a477", "#566b50", "#49352c"].forEach((hex, idx) => {
      c.fillStyle = hex;
      c.fillRect(22 + idx * 54, 126, 44, 48);
      c.strokeStyle = "#4b5563";
      c.lineWidth = 1.5;
      c.strokeRect(22 + idx * 54, 126, 44, 48);
    });
  });

  // 9. Executive Business Analytics Dashboard (CEO Monitor & Laptop)
  const ceoExecutive = makeCanvasTex(384, 240, (c, w, h) => {
    c.fillStyle = "#151311";
    c.fillRect(0, 0, w, h);
    drawTopChrome(c, w, "EXECUTIVE OVERVIEW · HETNARIYA.DEV", "#c5a477");
    for (let k = 0; k < 4; k += 1) {
      const kx = 14 + k * 90;
      c.fillStyle = "#221e1a";
      c.fillRect(kx, 38, 82, 50);
      c.fillStyle = "#c5a477";
      c.fillRect(kx, 38, 82, 3);
      c.fillStyle = "#f4efe6";
      c.font = "bold 14px sans-serif";
      c.fillText(["$2.4M", "99.4%", "18 OKR", "24 Dev"][k], kx + 10, 62);
    }
    c.fillStyle = "#1e1a17";
    c.fillRect(14, 100, w - 28, 126);
    for (let b = 0; b < 8; b += 1) {
      const bh = 32 + ((b * 17) % 68);
      c.fillStyle = b >= 6 ? "#c5a477" : "#8c6d46";
      c.fillRect(32 + b * 42, 212 - bh, 24, bh);
    }
  });

  // 10. Left Meeting Room Presentation Screen & Agenda Laptop
  const meetingDisplay = makeCanvasTex(384, 240, (c, w, h) => {
    c.fillStyle = "#161a22";
    c.fillRect(0, 0, w, h);
    drawTopChrome(c, w, "ARCHITECTURE & SPRINT ROADMAP", "#566b50");
    c.fillStyle = "#f3eee6";
    c.font = "bold 15px sans-serif";
    c.fillText("Q4 PLATFORM ENGINEERING MILESTONES", 18, 46);
    [
      ["#566b50", "Core API & Auth", 220],
      ["#c5a477", "3D Office Suite", 280],
      ["#38bdf8", "Performance QA", 190],
      ["#a78bfa", "Production Rollout", 150],
    ].forEach(([col, label, bw], i) => {
      const yy = 72 + i * 38;
      c.fillStyle = "#222834";
      c.fillRect(18, yy, w - 36, 26);
      c.fillStyle = col;
      c.fillRect(18, yy, bw, 26);
      c.fillStyle = "#ffffff";
      c.font = "bold 11px sans-serif";
      c.fillText(label, 28, yy + 14);
    });
  });

  // 11. Reception Check-In & Floor 05 Directory UI
  const receptionDirectory = makeCanvasTex(320, 200, (c, w, h) => {
    c.fillStyle = "#1c1916";
    c.fillRect(0, 0, w, h);
    drawTopChrome(c, w, "FLOOR 05 · VISITOR CHECK-IN", "#c5a477");
    c.fillStyle = "#e9ded0";
    c.font = "bold 13px sans-serif";
    c.fillText("HETNARIYA.DEV HEADQUARTERS", 16, 44);
    [
      "W1–W4  Left Wing Offices & Meeting",
      "C1–C2  Engineering Workstations",
      "E1–E3  Conference Room & CEO Suite",
    ].forEach((row, i) => {
      c.fillStyle = "#292420";
      c.fillRect(16, 66 + i * 36, w - 32, 28);
      c.fillStyle = "#c5a477";
      c.fillRect(16, 66 + i * 36, 5, 28);
      c.fillStyle = "#f5efe6";
      c.font = "11px sans-serif";
      c.fillText(row, 30, 81 + i * 36);
    });
  });

  const makeScreenMat = (tex) =>
    track(
      new THREE.MeshBasicMaterial({
        map: tex,
      }),
    );

  const devTextures = [
    vscodeReact,
    backendNode,
    sqlDatabase,
    terminalBuild,
    browserApp,
    analyticsDash,
    githubRepo,
    cssArchitecture,
  ];

  return {
    devTextures,
    devScreenMats: devTextures.map(makeScreenMat),
    ceoMat: makeScreenMat(ceoExecutive),
    meetingMat: makeScreenMat(meetingDisplay),
    receptionMat: makeScreenMat(receptionDirectory),
  };
}
