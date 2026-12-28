/**
 * SAP Business One Copilot - 3D Cyber-Enterprise AI Frontend
 * Features: 3D Neural Network Canvas, Live AI Orb, Category-Wise Workspaces,
 *           Category-Scoped Search, Continuous Voice-to-Text, Streaming Analytics
 */

document.addEventListener("DOMContentLoaded", () => {
  // --- 1. DOM Elements ---
  const loginScreen = document.getElementById("login-screen");
  const appScreen = document.getElementById("app-screen");
  const appLayout = appScreen;
  const loginForm = document.getElementById("login-form");
  const loginError = document.getElementById("login-error");
  const usernameInput = document.getElementById("username");
  const passwordInput = document.getElementById("password");
  const togglePasswordBtn = document.getElementById("toggle-password");

  const login3dStage = document.getElementById("login-3d-stage");
  const loginCard = document.getElementById("login-card");

  const sidebarUserName = document.getElementById("sidebar-user-name");
  const userAvatarInitial = document.getElementById("user-avatar-initial");
  const messagesContainer = document.getElementById("chat-messages-container");
  const messagesList = document.getElementById("messages-list");
  const emptyState = document.getElementById("empty-state");
  const chatInputWrapper = document.querySelector(".chat-input-wrapper");
  const chatForm = document.getElementById("chat-form");
  const promptInput = document.getElementById("prompt-input");
  const sendBtn = document.getElementById("send-btn");
  const micBtn = document.getElementById("mic-btn");
  const voiceWave = document.getElementById("voice-wave");
  const starterCards = document.querySelectorAll(".starter-card");
  const newChatBtn = document.getElementById("new-chat-btn");
  const chatsTabBtn = document.getElementById("chats-tab-btn");
  const miniNewChatBtn = document.getElementById("mini-new-chat-btn");
  const clearSessionBtn = document.getElementById("clear-session-btn");
  const logoutBtn = document.getElementById("logout-btn");
  const workspacesBtn = document.getElementById("workspaces-btn");
  const workspaceNavigation = document.getElementById("workspace-navigation");
  const workspaceProjectsTree = document.getElementById("workspace-projects-tree");
  const sidebarToggleBtn = document.getElementById("sidebar-toggle-btn");
  const appBreadcrumb = document.getElementById("app-breadcrumb");

  // Workspace Hub & Category-Scoped Search Elements
  const sidebarCreateWsBtn = document.getElementById("sidebar-create-ws-btn");
  const openWsHubBtn = document.getElementById("open-ws-hub-btn");
  const workspaceHubBtn = document.getElementById("workspace-hub-btn");
  const sidebarWsSearchInput = document.getElementById("sidebar-ws-search");

  const workspacesScreen = document.getElementById("workspaces-screen");
  const hubBackChatBtn = document.getElementById("hub-back-chat-btn");
  const hubCreateWsBtn = document.getElementById("hub-create-ws-btn");
  const wsCategoryTabs = document.getElementById("ws-category-tabs");
  const workspacesSearchInput = document.getElementById("workspaces-search");
  const wsSearchScopeBadge = document.getElementById("ws-search-scope-badge");
  const wsClearActiveScopeBtn = document.getElementById("ws-clear-active-scope-btn");
  const workspacesGrid = document.getElementById("workspaces-grid");

  // Workspace Modal Elements
  const workspaceModal = document.getElementById("workspace-modal");
  const wsModalTitle = document.getElementById("ws-modal-title");
  const wsModalClose = document.getElementById("ws-modal-close");
  const wsModalForm = document.getElementById("workspace-modal-form");
  const wsModalName = document.getElementById("ws-modal-name");
  const wsModalCategory = document.getElementById("ws-modal-category");
  const wsModalCustomCatGroup = document.getElementById("ws-modal-custom-cat-group");
  const wsModalCustomCategory = document.getElementById("ws-modal-custom-category");
  const wsModalDesc = document.getElementById("ws-modal-desc");
  const wsModalError = document.getElementById("ws-modal-error");
  const wsModalCancel = document.getElementById("ws-modal-cancel");
  const wsModalSubmit = document.getElementById("ws-modal-submit");

  let currentUsername = sessionStorage.getItem("sap_user") || null;
  let currentUserId = Number(sessionStorage.getItem("sap_u_id")) || null;
  let currentChatId = Number(sessionStorage.getItem("sap_chat_id")) || null;
  let currentQuesId = Number(sessionStorage.getItem("sap_ques_id")) || 1;
  let currentChatTitle = sessionStorage.getItem("sap_chat_title") || null;
  let activeCharts = [];
  let currentSessionId = "sess_" + Date.now();
  let lastRegularSessionId = null;

  // Workspace state
  const DEFAULT_CATEGORIES = ["General", "Sales", "Inventory", "Finance", "Purchasing", "Customers"];
  let currentWsId = sessionStorage.getItem("sap_ws_id") ? Number(sessionStorage.getItem("sap_ws_id")) : null;
  let currentWsName = sessionStorage.getItem("sap_ws_name") || null;
  let workspaceTreeData = [];
  let workspaceCategories = [...DEFAULT_CATEGORIES];
  let selectedWsCategory = sessionStorage.getItem("sap_ws_category") || "All";
  let sidebarWsSearch = "";
  let hubWsSearch = "";
  let hubFocusedWsId = null;
  let editingWorkspaceId = null;
  let workspaceTreeRequestToken = 0;
  let workspaceNavigationOpen = sessionStorage.getItem("sap_workspace_nav_open") === "1";
  const dashboardRequestTokens = new Map();
  let workspaceChatCreationBusy = false;

  // --- 1B. 3D Tumbling Isometric Cubes Video-Motion Background + Card Tilt ---
  function init3DNeuralCanvas(canvasId, config = {}) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return null;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return null;

    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    const cubeCount = config.nodeCount || 22;
    const alphaScale = config.alphaScale || 1;
    const isLoginCanvas = canvasId === "login-3d-canvas";
    const cubeThemes = isLoginCanvas
      ? [
          { top: "rgba(255, 136, 179, 0.24)", left: "rgba(171, 51, 104, 0.18)", right: "rgba(70, 19, 40, 0.14)", edge: "rgba(255, 185, 153, 0.42)" },
          { top: "rgba(142, 190, 255, 0.22)", left: "rgba(255, 185, 153, 0.18)", right: "rgba(171, 51, 104, 0.12)", edge: "rgba(255, 136, 179, 0.40)" }
        ]
      : [
          { top: "rgba(255, 136, 179, 0.14)", left: "rgba(255, 185, 153, 0.12)", right: "rgba(171, 51, 104, 0.08)", edge: "rgba(255, 136, 179, 0.24)" },
          { top: "rgba(142, 190, 255, 0.13)", left: "rgba(255, 185, 153, 0.10)", right: "rgba(171, 51, 104, 0.07)", edge: "rgba(142, 190, 255, 0.22)" }
        ];

    let width = 0;
    let height = 0;
    let pointerX = 0;
    let pointerY = 0;
    let animId = null;

    const cubes = Array.from({ length: cubeCount }, (_, idx) => ({
      x: Math.random(),
      y: Math.random(),
      z: 0.45 + Math.random() * 0.95,
      size: 16 + Math.random() * 26,
      vx: (Math.random() - 0.5) * 0.00045,
      vy: -0.00025 - Math.random() * 0.0004,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.008,
      bobPhase: Math.random() * Math.PI * 2,
      theme: cubeThemes[idx % cubeThemes.length]
    }));

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth || window.innerWidth;
      height = canvas.clientHeight || window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    window.addEventListener("resize", resize);

    window.addEventListener("mousemove", (e) => {
      pointerX = (e.clientX / (window.innerWidth || 1) - 0.5) * 28;
      pointerY = (e.clientY / (window.innerHeight || 1) - 0.5) * 22;
    }, { passive: true });

    function drawIsometricCube(cx, cy, s, rot, theme) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(Math.sin(rot) * 0.22);
      ctx.globalAlpha = alphaScale;

      const rx = s * 0.86;
      const ry = s * 0.46;
      const h = s * 0.92;

      // Top face
      ctx.beginPath();
      ctx.moveTo(0, -ry);
      ctx.lineTo(rx, 0);
      ctx.lineTo(0, ry);
      ctx.lineTo(-rx, 0);
      ctx.closePath();
      ctx.fillStyle = theme.top;
      ctx.fill();
      ctx.strokeStyle = theme.edge;
      ctx.lineWidth = 1;
      ctx.stroke();

      // Left face
      ctx.beginPath();
      ctx.moveTo(-rx, 0);
      ctx.lineTo(0, ry);
      ctx.lineTo(0, ry + h);
      ctx.lineTo(-rx, h);
      ctx.closePath();
      ctx.fillStyle = theme.left;
      ctx.fill();
      ctx.stroke();

      // Right face
      ctx.beginPath();
      ctx.moveTo(0, ry);
      ctx.lineTo(rx, 0);
      ctx.lineTo(rx, h);
      ctx.lineTo(0, ry + h);
      ctx.closePath();
      ctx.fillStyle = theme.right;
      ctx.fill();
      ctx.stroke();

      ctx.restore();
    }

    let frameTick = 0;
    function render() {
      if (canvas.offsetParent === null) {
        animId = requestAnimationFrame(render);
        return;
      }
      ctx.clearRect(0, 0, width, height);
      frameTick += 0.016;

      const sorted = [...cubes].sort((a, b) => a.z - b.z);
      for (let i = 0; i < sorted.length; i++) {
        const c = sorted[i];
        c.x += c.vx;
        c.y += c.vy;
        c.rot += c.vrot;

        if (c.y < -0.1) { c.y = 1.1; c.x = Math.random(); }
        if (c.x < -0.08) c.x = 1.08;
        if (c.x > 1.08) c.x = -0.08;

        const bob = Math.sin(frameTick * 1.4 + c.bobPhase) * 8 * c.z;
        const px = c.x * width + pointerX * c.z;
        const py = c.y * height + pointerY * c.z + bob;
        drawIsometricCube(px, py, c.size * c.z, c.rot, c.theme);
      }

      animId = requestAnimationFrame(render);
    }

    animId = requestAnimationFrame(render);
    return () => {
      if (animId) cancelAnimationFrame(animId);
    };
  }

  function initLoginCardTilt() {
    if (!login3dStage || !loginCard) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    login3dStage.addEventListener("mousemove", (e) => {
      const rect = loginCard.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      const ry = (x - 0.5) * 11;
      const rx = (0.5 - y) * 11;
      loginCard.style.setProperty("--rx", `${rx.toFixed(2)}deg`);
      loginCard.style.setProperty("--ry", `${ry.toFixed(2)}deg`);
      loginCard.style.setProperty("--mx", `${(x * 100).toFixed(1)}%`);
      loginCard.style.setProperty("--my", `${(y * 100).toFixed(1)}%`);
    });

    login3dStage.addEventListener("mouseleave", () => {
      loginCard.style.setProperty("--rx", "0deg");
      loginCard.style.setProperty("--ry", "0deg");
    });
  }

  init3DNeuralCanvas("app-ambient-canvas", { nodeCount: 14, alphaScale: 0.55 });

  // --- 1C. Voice Notes Login Wave Animation & Auto-Slider ---
  (function initVoiceNotesShowcase() {
    const thread = document.getElementById("voice-demo-thread");
    const canvas = document.getElementById("voice-wave-canvas");
    const mic = document.getElementById("voice-demo-mic");
    const supportBtn = document.getElementById("support-btn");
    const supportDialog = document.getElementById("support-dialog");
    const supportClose = document.getElementById("support-dialog-close");

    if (supportBtn && supportDialog) {
      supportBtn.addEventListener("click", () => {
        if (typeof supportDialog.showModal === "function") supportDialog.showModal();
      });
      if (supportClose) supportClose.addEventListener("click", () => supportDialog.close());
      supportDialog.addEventListener("click", (e) => {
        if (e.target === supportDialog) {
          const r = supportDialog.getBoundingClientRect();
          if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) {
            supportDialog.close();
          }
        }
      });
    }

    if (!thread || !canvas || !mic) return;

    const examples = [
      [
        "Top sales",
        "What are our top selling brands?",
        "<strong class=\"number\">₹42.8 L</strong><p>Led by top 5 brands across 14 branches.</p>"
      ],
      [
        "Gross profit",
        "How is our gross profit margin?",
        "<strong class=\"number\">24.6%</strong><p>Up +2.1% compared to last quarter.</p>"
      ],
      [
        "Stock watch",
        "Which warehouses need restock?",
        "<strong class=\"number\">3 alerts</strong><p>Live inventory sync across all branches.</p>"
      ]
    ];

    const choices = thread.querySelector(".choices");
    const question = thread.querySelector("[data-q]");
    const response = thread.querySelector("[data-a]");
    let selection = 0;

    function choose(index, interactive = true) {
      selection = index;
      if (question) question.textContent = examples[index][1];
      if (response) response.innerHTML = examples[index][2];
      if (choices) {
        Array.from(choices.children).forEach((pill, i) => {
          pill.setAttribute("aria-current", String(i === index));
        });
      }
      if (interactive) {
        thread.classList.remove("changed");
        void thread.offsetWidth;
        thread.classList.add("changed");
        onPrompt();
      }
    }

    if (choices) {
      examples.forEach(([label]) => {
        const pill = document.createElement("span");
        pill.className = "choice-pill";
        pill.textContent = label;
        choices.appendChild(pill);
      });
    }
    choose(0, false);

    function reserveRoom() {
      const bounds = thread.getBoundingClientRect();
      if (!bounds.width) return;
      const copy = thread.cloneNode(true);
      copy.setAttribute("aria-hidden", "true");
      copy.classList.remove("changed");
      Object.assign(copy.style, {
        position: "absolute",
        width: bounds.width + "px",
        visibility: "hidden",
        pointerEvents: "none",
        left: "0",
        top: "0",
        minHeight: "0px",
        margin: "0px"
      });
      const voice = copy.querySelector(".spoken");
      if (voice) voice.style.minHeight = "0px";
      const reply = copy.querySelector(".reply");
      if (reply) reply.style.minHeight = "0px";
      thread.parentNode.appendChild(copy);
      let maxHeight = 0, maxVoice = 0, maxReply = 0;
      examples.forEach((sample) => {
        const text = copy.querySelector("[data-q]");
        if (text) text.textContent = sample[1];
        const ans = copy.querySelector("[data-a]");
        if (ans) ans.innerHTML = sample[2];
        maxHeight = Math.max(maxHeight, copy.offsetHeight);
        if (voice) maxVoice = Math.max(maxVoice, voice.offsetHeight);
        if (reply) maxReply = Math.max(maxReply, reply.offsetHeight);
      });
      copy.remove();
      if (voice) {
        const liveSpoken = thread.querySelector(".spoken");
        const liveReply = thread.querySelector(".reply");
        if (liveSpoken) liveSpoken.style.minHeight = maxVoice + "px";
        if (liveReply) liveReply.style.minHeight = maxReply + "px";
      } else {
        thread.style.minHeight = maxHeight + "px";
      }
    }

    let measuredAt = -1;
    if (typeof ResizeObserver === "function") {
      new ResizeObserver(([entry]) => {
        if (measuredAt !== entry.contentRect.width) {
          measuredAt = entry.contentRect.width;
          requestAnimationFrame(reserveRoom);
        }
      }).observe(thread);
    }
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(reserveRoom);
    }

    const targetFps = 60;
    const pen = canvas.getContext("2d");
    let seconds = 0, lastPrompt = -10, lastTick = 0, frame = 0;
    let viewWidth = 0, viewHeight = 0, dpr = 1;
    let inView = true;
    const tau = Math.PI * 2;

    function draw(c, w, h, time, age) {
      const mid = h * 0.5, small = w < 600;
      const pitch = small ? 5.35 : 7.6;
      const n = Math.round(w / pitch);
      const halfWidth = Math.min(4.2, w / n * 0.53);
      const energy = Math.max(0, 1 - age / 1.35);
      const pulse = energy * energy;
      const offset = time * 0.87 + 0.64 * selection;
      const color = c.createLinearGradient(0, 0, w, 0);
      [
        [0, "#fd618300"], [0.09, "#fd897c9c"], [0.21, "#ff9b80"], [0.43, "#ff689b"],
        [0.57, "#ff80bd"], [0.71, "#ff918a"], [0.785, "#ec9ac5"], [0.87, "#85b5ff"],
        [0.94, "#6a94ff9c"], [1, "#7c94ff00"]
      ].forEach(([p, tint]) => color.addColorStop(p, tint));

      const center = w * 0.5;
      const rad = (mic.offsetWidth || 80) / 2;
      const light = c.createRadialGradient(center, mid, rad * 0.5, center, mid, rad * 2.25);
      light.addColorStop(0, "rgba(255,153,187," + (0.36 + 0.07 * Math.sin(3 * time) + pulse * 0.15) + ")");
      light.addColorStop(1, "rgba(245,96,160,0)");
      c.fillStyle = light;
      c.fillRect(0, 0, w, h);
      c.lineCap = "round";

      const shape = new Path2D();
      for (let i = 0; i < n; i++) {
        const u = (i + 0.5) / n;
        const x = u * w;
        const wave = u * 14.1 - 2.5 * offset + 1.38 + 0.36 * Math.sin(time * 1.77 + u * 11);
        const syllable = 0.22 + 0.78 * Math.pow(0.5 + 0.5 * Math.sin(wave * 2), 0.82);
        const modulation = 0.39 + 0.61 * Math.abs(Math.cos(31.7 * u - 5.7 * offset));
        const grain = 0.74 + 0.2 * Math.sin(1.77 * i - 5 * time) + 0.14 * Math.sin(2.61 * i + time * 7);
        const travelling = Math.exp(-Math.pow((Math.abs(u - 0.5) - age * 0.48) / 0.093, 2)) * pulse;
        const tone = 0.93 + 0.09 * Math.sin(4.5 * time + u * 7);
        const amplitude = Math.min(0.421, 0.025 + 0.352 * syllable * modulation * grain * tone + 0.23 * travelling);
        const a = h * amplitude;
        shape.moveTo(x, mid - a);
        shape.lineTo(x, mid + a);
      }
      c.strokeStyle = color;
      c.lineWidth = halfWidth * 2.9;
      c.globalAlpha = 0.052;
      c.stroke(shape);
      c.lineWidth = halfWidth;
      c.globalAlpha = 1;
      c.stroke(shape);

      for (let i = 0; i < 3; i++) {
        const cycle = (time * 0.47 + i / 3) % 1;
        c.beginPath();
        c.arc(center, mid, rad * (1 + cycle * 0.98), 0, tau);
        c.strokeStyle = i === 2 ? "#b6d4ff" : "#ffd1df";
        c.globalAlpha = Math.pow(1 - cycle, 1.8) * (0.21 + 0.22 * pulse);
        c.lineWidth = 1.3 + rad * 0.092 * (1 - cycle);
        c.stroke();
      }
    }

    function paint() {
      if (!pen || !viewWidth || !viewHeight) return;
      pen.setTransform(dpr, 0, 0, dpr, 0, 0);
      pen.clearRect(0, 0, viewWidth, viewHeight);
      pen.save();
      draw(pen, viewWidth, viewHeight, seconds, seconds - lastPrompt);
      pen.restore();
    }

    function onPrompt() {
      lastPrompt = seconds;
      paint();
    }

    function sizeCanvas() {
      const { width, height } = canvas.getBoundingClientRect();
      if (!width || !height) return;
      const scale = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(1450000 / (width * height)));
      if (width === viewWidth && height === viewHeight && dpr === scale) return;
      viewWidth = width;
      viewHeight = height;
      dpr = scale;
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      paint();
    }

    function tick(now) {
      if (!lastTick) lastTick = now;
      const elapsed = now - lastTick;
      if (elapsed >= 1000 / targetFps - 0.65) {
        seconds += Math.min(0.07, elapsed / 1000);
        lastTick = now;
        paint();
      }
      frame = requestAnimationFrame(tick);
    }

    function updatePlayback() {
      cancelAnimationFrame(frame);
      lastTick = 0;
      if (inView && !document.hidden && loginScreen && !loginScreen.classList.contains("hidden")) {
        frame = requestAnimationFrame(tick);
      }
    }

    // Continuous auto-slider loop through sample chat items
    setInterval(() => {
      if (!document.hidden && loginScreen && !loginScreen.classList.contains("hidden")) {
        choose((selection + 1) % examples.length, true);
      }
    }, 4200);

    document.addEventListener("visibilitychange", updatePlayback);
    window.addEventListener("resize", sizeCanvas, { passive: true });
    if (typeof ResizeObserver === "function") new ResizeObserver(sizeCanvas).observe(canvas);
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting;
        updatePlayback();
      }).observe(canvas);
    }
    window.__voiceNotesSync = () => { sizeCanvas(); updatePlayback(); };
    sizeCanvas();
    updatePlayback();
  })();

  // --- Helper: Non-blocking In-App Toast Notifications ---
  function showAppToast(message, type = "error", durationMs = 4600) {
    let stack = document.getElementById("app-toast-stack");
    if (!stack) {
      stack = document.createElement("div");
      stack.id = "app-toast-stack";
      stack.className = "app-toast-stack";
      stack.setAttribute("aria-live", "polite");
      document.body.appendChild(stack);
    }
    const toast = document.createElement("div");
    toast.className = `app-toast is-${type}`;
    const body = document.createElement("span");
    body.textContent = String(message || "Something went wrong.");
    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "app-toast-close";
    closeBtn.textContent = "✕";
    closeBtn.setAttribute("aria-label", "Dismiss notification");
    const dismiss = () => {
      if (toast.parentNode) toast.parentNode.removeChild(toast);
    };
    closeBtn.addEventListener("click", dismiss);
    toast.append(body, closeBtn);
    stack.appendChild(toast);
    if (durationMs > 0) {
      setTimeout(dismiss, durationMs);
    }
  }
  window.showAppToast = showAppToast;

  // --- Helper: Live AI Avatar & UI Icons ---
  const UI_ICONS = {
    chat: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>`,
    trash: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>`,
    folder: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg>`,
    folderOpen: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2v2"></path><path d="M2 10h20"></path></svg>`,
    chart: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line></svg>`,
    download: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>`,
    pdf: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line></svg>`,
    user: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>`
  };

  function createAssistantAvatar(isLive = false) {
    const avatar = document.createElement("div");
    avatar.className = `chat-avatar${isLive ? " is-live" : ""}`;
    avatar.innerHTML = `<img src="assets/triangle-mark.svg" alt="" class="ai-triangle-avatar" aria-hidden="true" />`;
    return avatar;
  }

  function updateBreadcrumb(viewTitle = null) {
    if (!appBreadcrumb) return;
    appBreadcrumb.innerHTML = "";

    if (workspacesScreen && !workspacesScreen.classList.contains("hidden")) {
      const root = document.createElement("span");
      root.className = "breadcrumb-item breadcrumb-current";
      root.textContent = selectedWsCategory === "All"
        ? "Workspaces Hub"
        : `Workspaces • ${selectedWsCategory}`;
      appBreadcrumb.appendChild(root);
      return;
    }

    if (currentWsId) {
      const workspacePart = document.createElement("button");
      workspacePart.type = "button";
      workspacePart.className = "breadcrumb-item breadcrumb-workspace";
      workspacePart.textContent = "Workspaces";
      workspacePart.addEventListener("click", openWorkspaceHub);

      const separatorOne = document.createElement("span");
      separatorOne.className = "breadcrumb-separator";
      separatorOne.textContent = ">";

      const workspaceName = document.createElement("span");
      workspaceName.className = "breadcrumb-item";
      workspaceName.textContent = currentWsName || `Workspace ${currentWsId}`;

      appBreadcrumb.append(workspacePart, separatorOne, workspaceName);

      const selectedTitle = viewTitle || currentChatTitle;
      if (selectedTitle) {
        const separatorTwo = document.createElement("span");
        separatorTwo.className = "breadcrumb-separator";
        separatorTwo.textContent = ">";
        const chatName = document.createElement("span");
        chatName.className = "breadcrumb-item breadcrumb-current";
        chatName.textContent = selectedTitle;
        appBreadcrumb.append(separatorTwo, chatName);
      }
    } else if (workspaceNavigationOpen && !viewTitle && !currentChatTitle) {
      const item = document.createElement("span");
      item.className = "breadcrumb-item";
      item.textContent = "Workspaces";
      appBreadcrumb.appendChild(item);
    } else {
      const item = document.createElement("span");
      item.className = "breadcrumb-item breadcrumb-current";
      item.textContent = viewTitle || currentChatTitle || "New Conversation";
      appBreadcrumb.appendChild(item);
    }
  }

  window.updateAppBreadcrumb = updateBreadcrumb;

  // --- Dynamic Per-User Conversation Management ---
  const convCountBadge = document.getElementById("conv-count-badge");
  const conversationsList = document.getElementById("conversations-list");
  let chatListRequestToken = 0;

  // Stagger only the first screenful, never the whole saved history.
  function revealItems(list) {
    if (!list?.getClientRects().length || !list.animate ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const isSidebar = list.classList.contains("conversations-list");
    const offset = isSidebar ? "-12px 0" : "0 14px";
    for (let i = 0; i < Math.min(list.children.length, 8); i++) {
      list.children[i].animate(
        [{ opacity: 0, translate: offset }, { opacity: 1, translate: "0 0" }],
        { duration: 360, delay: i * 45, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "backwards" }
      );
    }
  }

  function getStorageKey() {
    return "sap_conversations_" + (currentUsername || "guest");
  }

  function getUserConversations() {
    try {
      const data = localStorage.getItem(getStorageKey());
      return data ? JSON.parse(data) : [];
    } catch (e) {
      return [];
    }
  }

  function saveUserConversations(convs) {
    try {
      localStorage.setItem(getStorageKey(), JSON.stringify(convs));
    } catch (e) {
      console.warn("Storage quota exceeded or error saving chats", e);
    }
  }

  function formatTime(timestamp) {
    const d = new Date(timestamp);
    const now = new Date();
    const isToday = d.toDateString() === now.toDateString();
    if (isToday) {
      return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    }
    return d.toLocaleDateString([], { month: "short", day: "numeric" });
  }

  function renderConversationsList() {
    if (!conversationsList) return;
    const convs = getUserConversations();
    if (convCountBadge) {
      convCountBadge.textContent = convs.length;
    }
    conversationsList.innerHTML = "";

    if (convs.length === 0) {
      const emptyHint = document.createElement("div");
      emptyHint.className = "conv-empty-hint";
      emptyHint.innerHTML = "No saved chats yet.<br>Ask a question to begin.";
      conversationsList.appendChild(emptyHint);
      return;
    }

    convs.forEach(conv => {
      const isActive = !currentWsId && conv.id === currentSessionId;
      const item = document.createElement("div");
      item.className = `conversation-item ${isActive ? "active" : ""}`;
      item.setAttribute("data-id", conv.id);

      item.innerHTML = `
        <div class="conv-item-left">
          <span class="conv-item-icon">${UI_ICONS.chat}</span>
          <div class="conv-item-text">
            <span class="conv-item-title" title="${escapeHtml(conv.title)}">${escapeHtml(conv.title)}</span>
            <span class="conv-item-time">${escapeHtml(conv.timeStr || "")}</span>
          </div>
        </div>
        <button class="delete-conv-btn" title="Delete conversation" data-id="${conv.id}">${UI_ICONS.trash}</button>
      `;

      item.addEventListener("click", (e) => {
        if (e.target.closest(".delete-conv-btn")) return;
        selectConversation(conv.id);
      });

      const delBtn = item.querySelector(".delete-conv-btn");
      if (delBtn) {
        delBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          deleteConversation(conv.id);
        });
      }

      conversationsList.appendChild(item);
    });
  }

  function setWorkspaceHubVisible(visible) {
    workspacesScreen?.classList.toggle("hidden", !visible);
    messagesContainer?.classList.toggle("hidden", visible);
    chatInputWrapper?.classList.toggle("hidden", visible);
    for (const button of [openWsHubBtn, workspaceHubBtn]) {
      button?.setAttribute("aria-current", visible ? "page" : "false");
    }
  }

  function closeWorkspaceHub() {
    setWorkspaceHubVisible(false);
    updateBreadcrumb();
  }

  function openWorkspaceHub() {
    stopListening();
    if (window.DashboardManager) window.DashboardManager.close();
    setWorkspaceHubVisible(true);
    renderWorkspaceCategories();
    renderWorkspaceHub();
    if (workspaceTreeData.length) revealItems(workspacesGrid);
    loadWorkspaceTreeFromBackend();
    updateBreadcrumb();
  }

  function renderChatReply(container, text) {
    container.innerHTML = window.marked ? marked.parse(text) : escapeHtml(text);
    if (!/\d[+×÷=−]\d/.test(text)) return;

    // Let the browser wrap sums at operators without changing the copied numbers.
    const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
    let node = walker.nextNode();
    while (node) {
      const next = walker.nextNode();
      const terms = node.data.split(/(?<=\d[+×÷=−])(?=\d)/);
      if (terms.length > 1) {
        const fragment = document.createDocumentFragment();
        terms.forEach((term, i) => {
          if (i) fragment.append(document.createElement("wbr"));
          fragment.append(term);
        });
        node.replaceWith(fragment);
      }
      node = next;
    }
  }

  function selectConversation(sessionId) {
    stopListening();
    closeWorkspaceHub();
    if (window.DashboardManager) window.DashboardManager.close();

    currentWsId = null;
    currentWsName = null;
    sessionStorage.removeItem("sap_ws_id");
    sessionStorage.removeItem("sap_ws_name");
    renderWorkspaceTree();
    updateBreadcrumb();

    currentSessionId = sessionId;
    lastRegularSessionId = sessionId;
    const convs = getUserConversations();
    const conv = convs.find(c => c.id === sessionId);
    if (!conv) return;

    if (conv.backendChatId) {
      currentChatId = Number(conv.backendChatId);
      currentQuesId = Number(conv.quesId) || 1;
      currentChatTitle = conv.chatTitle || conv.title || null;
      sessionStorage.setItem("sap_chat_id", String(currentChatId));
      sessionStorage.setItem("sap_ques_id", String(currentQuesId));
      if (currentChatTitle) {
        sessionStorage.setItem("sap_chat_title", currentChatTitle);
      } else {
        sessionStorage.removeItem("sap_chat_title");
      }
    } else {
      currentChatTitle = conv.chatTitle || conv.title || null;
    }

    renderConversationsList();
    updateBreadcrumb(currentChatTitle || conv.title || "Conversation");

    messagesList.innerHTML = "";
    emptyState.classList.add("hidden");

    if (conv.messages && conv.messages.length > 0) {
      const rebuildRequests = [];
      const rebuildTargets = new Map();
      let lastUserPrompt = "";

      conv.messages.forEach((msg, idx) => {
        try {
          if (msg.role === "user") {
            lastUserPrompt = msg.text || "";
            const row = document.createElement("div");
            row.className = "chat-row user";
            row.innerHTML = `
              <div class="chat-bubble">${escapeHtml(msg.text)}</div>
              <div class="chat-avatar">👤</div>
            `;
            messagesList.appendChild(row);
          } else if (msg.role === "assistant") {
            const row = document.createElement("div");
            row.className = "chat-row assistant";
            const bubble = document.createElement("div");
            bubble.className = "chat-bubble";

            const content = document.createElement("div");
            renderChatReply(content, msg.text || "");
            bubble.appendChild(content);

            const chartBox = document.createElement("div");
            bubble.appendChild(chartBox);
            if (msg.visual) {
              try {
                renderVisualChart(chartBox, msg.visual);
              } catch (chartErr) {
                console.warn("Could not render cached chart", chartErr);
              }
            } else if (msg.text && msg.text.includes("|")) {
              const key = String(idx);
              rebuildRequests.push({ key, summary: msg.text, prompt: lastUserPrompt });
              rebuildTargets.set(key, { msg, chartBox });
            }

            if (msg.pdfContent) appendPdfDownloadButton(bubble, msg.pdfContent);

            if (msg.sql && wantsExcel(lastUserPrompt)) {
              const excelBox = document.createElement("div");
              const dlBtn = document.createElement("button");
              dlBtn.className = "excel-download-btn";
              dlBtn.innerHTML = `${UI_ICONS.download}<span>Download Excel Report (.xlsx)</span>`;
              dlBtn.onclick = () => downloadExcel(msg.sql);
              excelBox.appendChild(dlBtn);
              bubble.appendChild(excelBox);
            }

            if (msg.followups && msg.followups.length > 0) {
              const wrap = document.createElement("div");
              wrap.className = "followups-wrapper";
              msg.followups.forEach(f => {
                const b = document.createElement("button");
                b.className = "followup-btn";
                b.textContent = f;
                b.onclick = () => {
                  promptInput.value = f;
                  submitCurrentPrompt();
                };
                wrap.appendChild(b);
              });
              bubble.appendChild(wrap);
            }

            row.appendChild(createAssistantAvatar(false));
            row.appendChild(bubble);
            messagesList.appendChild(row);
          }
        } catch (msgErr) {
          console.warn("Error rendering cached message", msgErr);
        }
      });

      if (rebuildRequests.length > 0) {
        rebuildHistoryVisuals(rebuildRequests, sessionId, (key, visual) => {
          const target = rebuildTargets.get(key);
          if (!target) return;
          target.msg.visual = visual;
          renderVisualChart(target.chartBox, visual);
        }, () => {
          saveUserConversations(convs);
        });
      }
    } else {
      emptyState.classList.remove("hidden");
    }

    scrollToBottom();
  }

  function deleteConversation(sessionId) {
    let convs = getUserConversations();
    convs = convs.filter(c => c.id !== sessionId);
    saveUserConversations(convs);

    if (currentSessionId === sessionId) {
      createBackendConversation();
    } else {
      renderConversationsList();
    }
  }

  if (chatsTabBtn) {
    chatsTabBtn.addEventListener("click", () => {
      switchToChatsTab();
    });
  }
  if (workspacesBtn) {
    workspacesBtn.addEventListener("click", () => {
      openWorkspaceNavigation(true);
    });
  }
  if (workspaceHubBtn) workspaceHubBtn.addEventListener("click", openWorkspaceHub);
  if (openWsHubBtn) openWsHubBtn.addEventListener("click", openWorkspaceHub);
  if (hubBackChatBtn) hubBackChatBtn.addEventListener("click", closeWorkspaceHub);

  function setSidebarMinimized(minimized) {
    if (!appLayout) return;
    appLayout.classList.toggle("sidebar-minimized", minimized);
    if (minimized) {
      appLayout.classList.remove("workspace-nav-open");
      if (workspaceNavigation) workspaceNavigation.classList.add("hidden");
    } else {
      appLayout.classList.toggle("workspace-nav-open", workspaceNavigationOpen);
      if (workspaceNavigation) workspaceNavigation.classList.toggle("hidden", !workspaceNavigationOpen);
    }
    if (sidebarToggleBtn) {
      sidebarToggleBtn.textContent = minimized ? "›" : "‹";
      sidebarToggleBtn.setAttribute("aria-expanded", minimized ? "false" : "true");
      sidebarToggleBtn.setAttribute("aria-label", minimized ? "Expand sidebar" : "Minimize sidebar");
      sidebarToggleBtn.title = minimized ? "Expand sidebar (Ctrl+B)" : "Minimize sidebar (Ctrl+B)";
    }
    localStorage.setItem("sap_sidebar_minimized", minimized ? "1" : "0");
  }

  if (sidebarToggleBtn) {
    sidebarToggleBtn.addEventListener("click", () => {
      setSidebarMinimized(!appLayout.classList.contains("sidebar-minimized"));
    });
  }

  document.addEventListener("keydown", event => {
    const target = event.target;
    if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT" || target.isContentEditable)) return;
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "b") {
      event.preventDefault();
      setSidebarMinimized(!appLayout.classList.contains("sidebar-minimized"));
    }
  });

  function applyResponsiveSidebar() {
    if (window.innerWidth < 1100) {
      setSidebarMinimized(true);
    } else {
      setSidebarMinimized(localStorage.getItem("sap_sidebar_minimized") === "1");
    }
  }
  window.addEventListener("resize", applyResponsiveSidebar);
  applyResponsiveSidebar();

  function openWorkspaceNavigation(fetchTree = true) {
    if (appLayout && appLayout.classList.contains("sidebar-minimized")) {
      setSidebarMinimized(false);
    }
    workspaceNavigationOpen = true;
    sessionStorage.setItem("sap_workspace_nav_open", "1");
    if (workspaceNavigation) workspaceNavigation.classList.remove("hidden");
    if (chatsTabBtn) chatsTabBtn.setAttribute("aria-selected", "false");
    if (workspacesBtn) {
      workspacesBtn.classList.add("active");
      workspacesBtn.setAttribute("aria-expanded", "true");
      workspacesBtn.setAttribute("aria-selected", "true");
    }
    if (appLayout) appLayout.classList.add("workspace-nav-open");
    if (workspaceTreeData.length) revealItems(workspaceProjectsTree);
    if (fetchTree) loadWorkspaceTreeFromBackend();
    updateBreadcrumb();
  }

  function closeWorkspaceNavigation() {
    workspaceNavigationOpen = false;
    sessionStorage.setItem("sap_workspace_nav_open", "0");
    if (workspaceNavigation) workspaceNavigation.classList.add("hidden");
    if (chatsTabBtn) chatsTabBtn.setAttribute("aria-selected", "true");
    if (workspacesBtn) {
      workspacesBtn.classList.remove("active");
      workspacesBtn.setAttribute("aria-expanded", "false");
      workspacesBtn.setAttribute("aria-selected", "false");
    }
    if (appLayout) appLayout.classList.remove("workspace-nav-open");
    updateBreadcrumb();
  }

  function switchToChatsTab() {
    closeWorkspaceNavigation();
    closeWorkspaceHub();
    if (window.DashboardManager) window.DashboardManager.close();
    const convs = getUserConversations();
    const savedConv = lastRegularSessionId
      ? convs.find(c => c.id === lastRegularSessionId)
      : null;
    if (savedConv) {
      selectConversation(savedConv.id);
      return;
    }
    if (currentWsId) {
      currentWsId = null;
      currentWsName = null;
      sessionStorage.removeItem("sap_ws_id");
      sessionStorage.removeItem("sap_ws_name");
      renderWorkspaceTree();
      createNewConversation();
      updateBreadcrumb("New Conversation");
      return;
    }
    renderConversationsList();
    updateBreadcrumb(currentChatTitle || "New Conversation");
  }

  // --- Category & Scoped Search Helpers ---
  function getAvailableCategories() {
    const set = new Set(DEFAULT_CATEGORIES);
    workspaceCategories.forEach(cat => { if (cat) set.add(cat); });
    workspaceTreeData.forEach(ws => { if (ws.category) set.add(ws.category); });
    return Array.from(set);
  }

  function setSelectedCategory(category) {
    selectedWsCategory = category || "All";
    sessionStorage.setItem("sap_ws_category", selectedWsCategory);
    hubFocusedWsId = null;
    if (wsClearActiveScopeBtn) wsClearActiveScopeBtn.classList.add("hidden");
    renderWorkspaceCategories();
    renderWorkspaceHub();
    revealItems(workspacesGrid);
    updateBreadcrumb();
  }

  function workspaceMatchesSearch(ws, query) {
    if (!query) return true;
    const q = query.toLowerCase();
    if ((ws.ws_name || "").toLowerCase().includes(q)) return true;
    if ((ws.description || "").toLowerCase().includes(q)) return true;
    if ((ws.chats || []).some(c => (c.chat_title || "").toLowerCase().includes(q))) return true;
    if ((ws.dashboards || []).some(d => (d.dhbName || "").toLowerCase().includes(q))) return true;
    return false;
  }

  function getScopedWorkspaces(query, category = "All", focusedWsId = null) {
    return workspaceTreeData.filter(ws => {
      if (focusedWsId != null && Number(ws.ws_id) !== Number(focusedWsId)) return false;
      const wsCat = ws.category || "General";
      if (category !== "All" && wsCat.toLowerCase() !== category.toLowerCase()) return false;
      return workspaceMatchesSearch(ws, query);
    });
  }

  function renderWorkspaceCategories() {
    const cats = ["All", ...getAvailableCategories()];

    if (wsCategoryTabs) {
      wsCategoryTabs.innerHTML = "";
      cats.forEach(cat => {
        const count = cat === "All"
          ? workspaceTreeData.length
          : workspaceTreeData.filter(w => (w.category || "General").toLowerCase() === cat.toLowerCase()).length;

        const tab = document.createElement("button");
        tab.type = "button";
        tab.className = `ws-category-tab ${selectedWsCategory === cat ? "active" : ""}`;
        tab.setAttribute("role", "tab");
        tab.setAttribute("aria-selected", selectedWsCategory === cat ? "true" : "false");
        tab.innerHTML = `<span>${escapeHtml(cat)}</span><span class="ws-category-tab-count">${count}</span>`;
        tab.addEventListener("click", () => setSelectedCategory(cat));
        wsCategoryTabs.appendChild(tab);
      });
    }

    if (wsSearchScopeBadge) {
      if (hubFocusedWsId != null) {
        const focusedWs = workspaceTreeData.find(w => Number(w.ws_id) === Number(hubFocusedWsId));
        wsSearchScopeBadge.textContent = `Searching in: ${focusedWs ? focusedWs.ws_name : "Workspace"}`;
      } else {
        wsSearchScopeBadge.textContent = selectedWsCategory === "All"
          ? "Searching in: All Categories"
          : `Searching in: ${selectedWsCategory}`;
      }
    }
  }

  function renderWorkspaceHub() {
    if (!workspacesGrid) return;
    const query = hubWsSearch.trim();
    const filtered = getScopedWorkspaces(query, selectedWsCategory, hubFocusedWsId);

    workspacesGrid.innerHTML = "";

    filtered.forEach(ws => {
      const wsCat = ws.category || "General";
      const chatList = Array.isArray(ws.chats) ? ws.chats : [];
      const dhbList = Array.isArray(ws.dashboards) ? ws.dashboards : [];
      const qLower = query.toLowerCase();

      const matchingChats = qLower
        ? chatList.filter(c => (c.chat_title || "").toLowerCase().includes(qLower))
        : chatList;
      const matchingDashboards = qLower
        ? dhbList.filter(d => (d.dhbName || "").toLowerCase().includes(qLower))
        : dhbList;

      const card = document.createElement("div");
      card.className = `workspace-card ${currentWsId === ws.ws_id ? "selected" : ""}`;

      card.innerHTML = `
        <div>
          <div class="workspace-card-head">
            <div class="workspace-card-icon">▦</div>
            <div class="workspace-card-copy">
              <span class="workspace-card-name" title="${escapeHtml(ws.ws_name)}">${escapeHtml(ws.ws_name)}</span>
              <span class="workspace-card-cat-badge">${escapeHtml(wsCat)}</span>
            </div>
            <button type="button" class="workspace-card-edit-btn" title="Edit workspace name or category">✎</button>
          </div>
          <p class="workspace-card-description">${escapeHtml(ws.description || "Organized NEXATIV AI analytics, conversations, and live dashboards.")}</p>
          <div class="workspace-card-pills">
            <span class="workspace-pill">${UI_ICONS.chat} ${matchingChats.length} Chat${matchingChats.length === 1 ? "" : "s"}</span>
            <span class="workspace-pill">${UI_ICONS.chart} ${matchingDashboards.length} Dashboard${matchingDashboards.length === 1 ? "" : "s"}</span>
          </div>
        </div>
        <div class="workspace-card-actions">
          <button type="button" class="workspace-card-btn primary ws-open-chat-btn">Open Chat</button>
          <button type="button" class="workspace-card-btn ws-open-dhb-btn">Dashboards</button>
          <button type="button" class="workspace-card-btn ws-focus-scope-btn" title="Search only inside this workspace">Focus</button>
        </div>
      `;

      card.querySelector(".workspace-card-edit-btn").addEventListener("click", (e) => {
        e.stopPropagation();
        openWorkspaceModal(ws);
      });

      card.querySelector(".ws-open-chat-btn").addEventListener("click", (e) => {
        e.stopPropagation();
        closeWorkspaceHub();
        if (ws.chats && ws.chats.length > 0) {
          openWorkspaceChat(ws, ws.chats[0]);
        } else {
          startNewWorkspaceChat(ws.ws_id, ws.ws_name);
        }
      });

      card.querySelector(".ws-open-dhb-btn").addEventListener("click", (e) => {
        e.stopPropagation();
        currentWsId = Number(ws.ws_id);
        currentWsName = ws.ws_name;
        sessionStorage.setItem("sap_ws_id", String(currentWsId));
        sessionStorage.setItem("sap_ws_name", currentWsName);
        closeWorkspaceHub();
        if (window.DashboardManager) {
          window.DashboardManager.open(currentUserId, currentWsId, currentWsName);
        }
        updateBreadcrumb("Dashboards");
      });

      card.querySelector(".ws-focus-scope-btn").addEventListener("click", (e) => {
        e.stopPropagation();
        hubFocusedWsId = Number(ws.ws_id);
        if (wsClearActiveScopeBtn) wsClearActiveScopeBtn.classList.remove("hidden");
        renderWorkspaceCategories();
        renderWorkspaceHub();
        if (workspacesSearchInput) workspacesSearchInput.focus();
      });

      workspacesGrid.appendChild(card);
    });

    const createCard = document.createElement("button");
    createCard.type = "button";
    createCard.className = "workspace-create-card";
    createCard.innerHTML = `
      <div>
        <div style="font-size:28px;margin-bottom:8px;">＋</div>
        <div>Create Workspace${selectedWsCategory !== "All" ? ` in ${escapeHtml(selectedWsCategory)}` : ""}</div>
      </div>
    `;
    createCard.addEventListener("click", () => openWorkspaceModal(null));
    workspacesGrid.appendChild(createCard);
  }

  if (sidebarWsSearchInput) {
    sidebarWsSearchInput.addEventListener("input", (e) => {
      sidebarWsSearch = e.target.value || "";
      renderWorkspaceTree();
    });
  }

  if (workspacesSearchInput) {
    workspacesSearchInput.addEventListener("input", (e) => {
      hubWsSearch = e.target.value || "";
      renderWorkspaceHub();
    });
  }

  if (wsClearActiveScopeBtn) {
    wsClearActiveScopeBtn.addEventListener("click", () => {
      hubFocusedWsId = null;
      wsClearActiveScopeBtn.classList.add("hidden");
      renderWorkspaceCategories();
      renderWorkspaceHub();
    });
  }

  // --- Workspace Create / Edit Modal ---
  function syncModalCategoryOptions(selectedCat = "General") {
    if (!wsModalCategory) return;
    const cats = getAvailableCategories();
    wsModalCategory.innerHTML = "";
    cats.forEach(cat => {
      const opt = document.createElement("option");
      opt.value = cat;
      opt.textContent = cat;
      wsModalCategory.appendChild(opt);
    });
    const customOpt = document.createElement("option");
    customOpt.value = "__custom__";
    customOpt.textContent = "+ Custom Category...";
    wsModalCategory.appendChild(customOpt);

    if (cats.includes(selectedCat)) {
      wsModalCategory.value = selectedCat;
      if (wsModalCustomCatGroup) wsModalCustomCatGroup.classList.add("hidden");
    } else if (selectedCat && selectedCat !== "All") {
      wsModalCategory.value = "__custom__";
      if (wsModalCustomCatGroup) wsModalCustomCatGroup.classList.remove("hidden");
      if (wsModalCustomCategory) wsModalCustomCategory.value = selectedCat;
    } else {
      wsModalCategory.value = "General";
      if (wsModalCustomCatGroup) wsModalCustomCatGroup.classList.add("hidden");
    }
  }

  function openWorkspaceModal(workspace = null) {
    if (!workspaceModal) return;
    editingWorkspaceId = workspace ? Number(workspace.ws_id) : null;
    if (wsModalTitle) wsModalTitle.textContent = workspace ? "Edit Workspace" : "Create New Workspace";
    if (wsModalSubmit) wsModalSubmit.textContent = workspace ? "Update Workspace" : "Create Workspace";
    if (wsModalName) wsModalName.value = workspace ? (workspace.ws_name || "") : "";
    if (wsModalDesc) wsModalDesc.value = workspace ? (workspace.description || "") : "";
    if (wsModalCustomCategory) wsModalCustomCategory.value = "";
    if (wsModalError) wsModalError.classList.add("hidden");

    const defaultCat = workspace
      ? (workspace.category || "General")
      : (selectedWsCategory !== "All" ? selectedWsCategory : "General");
    syncModalCategoryOptions(defaultCat);

    workspaceModal.classList.remove("hidden");
    if (wsModalName) wsModalName.focus();
  }

  function closeWorkspaceModal() {
    if (workspaceModal) workspaceModal.classList.add("hidden");
    editingWorkspaceId = null;
  }

  if (wsModalCategory) {
    wsModalCategory.addEventListener("change", () => {
      if (!wsModalCustomCatGroup) return;
      if (wsModalCategory.value === "__custom__") {
        wsModalCustomCatGroup.classList.remove("hidden");
        if (wsModalCustomCategory) wsModalCustomCategory.focus();
      } else {
        wsModalCustomCatGroup.classList.add("hidden");
      }
    });
  }

  if (sidebarCreateWsBtn) sidebarCreateWsBtn.addEventListener("click", () => openWorkspaceModal(null));
  if (hubCreateWsBtn) hubCreateWsBtn.addEventListener("click", () => openWorkspaceModal(null));
  if (wsModalClose) wsModalClose.addEventListener("click", closeWorkspaceModal);
  if (wsModalCancel) wsModalCancel.addEventListener("click", closeWorkspaceModal);

  if (wsModalForm) {
    wsModalForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!currentUserId) return;
      const wsName = (wsModalName?.value || "").trim();
      let category = wsModalCategory?.value || "General";
      if (category === "__custom__") {
        category = (wsModalCustomCategory?.value || "").trim() || "General";
      }
      const description = (wsModalDesc?.value || "").trim();

      if (!wsName) {
        if (wsModalError) {
          wsModalError.textContent = "Workspace name is required.";
          wsModalError.classList.remove("hidden");
        }
        return;
      }

      if (wsModalSubmit) wsModalSubmit.disabled = true;
      try {
        if (editingWorkspaceId != null) {
          const res = await fetch("/api/v1/ws/meta", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              u_id: currentUserId,
              ws_id: editingWorkspaceId,
              ws_name: wsName,
              category,
              description
            })
          });
          if (!res.ok) throw new Error(await res.text());
        } else {
          const res = await fetch("/api/v1/ws/create", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              u_id: currentUserId,
              ws_name: wsName,
              category,
              description
            })
          });
          if (!res.ok) throw new Error(await res.text());
          const data = await res.json();
          if (data.workspace) {
            currentWsId = Number(data.workspace.ws_id);
            currentWsName = data.workspace.ws_name;
            sessionStorage.setItem("sap_ws_id", String(currentWsId));
            sessionStorage.setItem("sap_ws_name", currentWsName);
            const createdWs = {
              ...data.workspace,
              expanded: true,
              chatsExpanded: true,
              dashboardsExpanded: true,
              dashboardsLoaded: true,
              dashboardsLoading: false,
              dashboardsError: null,
              chats: data.workspace.chats || [],
              dashboards: data.workspace.dashboards || []
            };
            if (!workspaceTreeData.some(w => Number(w.ws_id) === Number(createdWs.ws_id))) {
              workspaceTreeData.push(createdWs);
            }
          }
        }

        if (selectedWsCategory !== "All" && selectedWsCategory !== category) {
          selectedWsCategory = category;
          sessionStorage.setItem("sap_ws_category", selectedWsCategory);
        }
        closeWorkspaceModal();
        renderWorkspaceCategories();
        renderWorkspaceTree();
        renderWorkspaceHub();
        loadWorkspaceTreeFromBackend();
        openWorkspaceNavigation(false);
      } catch (err) {
        if (wsModalError) {
          wsModalError.textContent = err.message || "Could not save workspace.";
          wsModalError.classList.remove("hidden");
        }
      } finally {
        if (wsModalSubmit) wsModalSubmit.disabled = false;
      }
    });
  }

  async function loadDashboardsIntoWorkspace(ws, force = false) {
    if (!currentUserId || !window.DashboardApi) return;
    if (ws.dashboardsLoaded && !force) return;
    const cacheKey = `${currentUserId}:${ws.ws_id}`;
    const token = (dashboardRequestTokens.get(cacheKey) || 0) + 1;
    dashboardRequestTokens.set(cacheKey, token);
    ws.dashboards = ws.dashboards || [];
    ws.dashboardsLoading = true;
    renderWorkspaceTree();
    try {
      const data = await window.DashboardApi.list(currentUserId, ws.ws_id);
      if (dashboardRequestTokens.get(cacheKey) !== token) return;
      const dashboards = Array.isArray(data)
        ? data
        : Array.isArray(data && data.dashboards)
          ? data.dashboards
          : null;
      if (dashboards === null) throw new Error("Unexpected dashboard response");
      ws.dashboards = dashboards;
      ws.dashboard_count = dashboards.length;
      ws.dashboardsLoaded = true;
      ws.dashboardsError = null;
    } catch (error) {
      if (dashboardRequestTokens.get(cacheKey) !== token) return;
      ws.dashboards = [];
      ws.dashboardsError = error.message || "Could not load dashboards";
    } finally {
      if (dashboardRequestTokens.get(cacheKey) === token) {
        ws.dashboardsLoading = false;
        renderWorkspaceTree();
      }
    }
  }

  function refreshWorkspaceDashboards(wsId) {
    const workspace = workspaceTreeData.find(ws => Number(ws.ws_id) === Number(wsId));
    if (!workspace) {
      loadWorkspaceTreeFromBackend();
      return;
    }
    const cacheKey = `${currentUserId}:${workspace.ws_id}`;
    workspace.dashboardsLoaded = false;
    workspace.dashboardsError = null;
    dashboardRequestTokens.set(cacheKey, (dashboardRequestTokens.get(cacheKey) || 0) + 1);
    loadDashboardsIntoWorkspace(workspace, true);
  }

  window.refreshWorkspaceDashboards = refreshWorkspaceDashboards;

  function upsertWorkspaceDashboard(wsId, dashboard) {
    if (!dashboard || dashboard.dhbId == null) return;
    const workspace = workspaceTreeData.find(ws => Number(ws.ws_id) === Number(wsId));
    if (!workspace) {
      loadWorkspaceTreeFromBackend();
      return;
    }
    const normalized = {
      dhbId: Number(dashboard.dhbId),
      dhbName: dashboard.dhbName || `Dashboard ${dashboard.dhbId}`,
      dhbPrompt: dashboard.dhbPrompt || "",
      dhbStatus: dashboard.dhbStatus || "COMPLETED",
    };
    const dashboards = Array.isArray(workspace.dashboards) ? workspace.dashboards.slice() : [];
    const existingIndex = dashboards.findIndex(item => Number(item.dhbId) === normalized.dhbId);
    if (existingIndex >= 0) dashboards[existingIndex] = normalized;
    else dashboards.unshift(normalized);
    workspace.dashboards = dashboards;
    workspace.dashboard_count = dashboards.length;
    workspace.dashboardsLoaded = true;
    workspace.dashboardsError = null;
    workspace.dashboardsExpanded = true;
    renderWorkspaceTree();
    renderWorkspaceHub();
  }

  window.upsertWorkspaceDashboard = upsertWorkspaceDashboard;

  function syncWorkspaceDashboards(wsId, dashboards) {
    if (!Array.isArray(dashboards)) return;
    const workspace = workspaceTreeData.find(ws => Number(ws.ws_id) === Number(wsId));
    if (!workspace) return;
    workspace.dashboards = dashboards;
    workspace.dashboard_count = dashboards.length;
    workspace.dashboardsLoaded = true;
    workspace.dashboardsLoading = false;
    workspace.dashboardsError = null;
    renderWorkspaceTree();
    renderWorkspaceHub();
  }

  window.syncWorkspaceDashboards = syncWorkspaceDashboards;

  async function loadWorkspaceTreeFromBackend() {
    if (!currentUserId || !workspaceProjectsTree) return;
    const requestToken = ++workspaceTreeRequestToken;
    workspaceProjectsTree.setAttribute("aria-busy", "true");
    workspacesGrid.setAttribute("aria-busy", "true");
    try {
      const res = await fetch(`/api/v1/ws/tree/${currentUserId}`, { cache: "no-store" });
      if (requestToken !== workspaceTreeRequestToken) return;
      if (!res.ok) {
        workspaceProjectsTree.innerHTML = '<div class="workspace-section-empty">Could not load workspaces</div>';
        return;
      }
      const data = await res.json();
      if (requestToken !== workspaceTreeRequestToken) return;
      if (!data || !Array.isArray(data.workspaces)) {
        throw new Error("Unexpected workspace response");
      }

      if (Array.isArray(data.categories)) {
        workspaceCategories = data.categories;
      }

      const previousById = new Map(workspaceTreeData.map(w => [Number(w.ws_id), w]));
      const backendWorkspaces = data.workspaces.map(w => {
        const previous = previousById.get(Number(w.ws_id));
        const backendDashboards = Array.isArray(w.dashboards) ? w.dashboards : null;
        return {
          ...w,
          category: w.category || "General",
          description: w.description || "",
          expanded: previous ? previous.expanded : (Number(w.ws_id) === currentWsId),
          dashboardsExpanded: previous ? previous.dashboardsExpanded === true : false,
          chatsExpanded: previous ? previous.chatsExpanded !== false : true,
          dashboardsLoaded: backendDashboards ? true : (previous ? previous.dashboardsLoaded === true : false),
          dashboardsLoading: previous ? previous.dashboardsLoading === true : false,
          dashboardsError: previous ? previous.dashboardsError || null : null,
          dashboards: backendDashboards || (previous && Array.isArray(previous.dashboards) ? previous.dashboards : [])
        };
      });

      if (currentWsId && !backendWorkspaces.some(w => Number(w.ws_id) === Number(currentWsId))) {
        backendWorkspaces.push({
          ws_id: currentWsId,
          ws_name: currentWsName || `Project ${currentWsId}`,
          category: selectedWsCategory !== "All" ? selectedWsCategory : "General",
          description: "",
          expanded: true,
          chats: [],
          dashboardsExpanded: false,
          chatsExpanded: true,
          dashboardsLoaded: true,
          dashboards: []
        });
      }

      workspaceTreeData = backendWorkspaces;
      renderWorkspaceCategories();
      renderWorkspaceTree();
      renderWorkspaceHub();
      if (!previousById.size) {
        revealItems(workspaceProjectsTree);
        revealItems(workspacesGrid);
      }
    } catch (e) {
      if (requestToken !== workspaceTreeRequestToken) return;
      console.warn("Could not load workspace tree:", e);
      workspaceProjectsTree.innerHTML = '<div class="workspace-section-empty">Could not load workspaces</div>';
    } finally {
      if (requestToken === workspaceTreeRequestToken) {
        workspaceProjectsTree.removeAttribute("aria-busy");
        workspacesGrid.removeAttribute("aria-busy");
      }
    }
  }

  function renderWorkspaceTree() {
    if (!workspaceProjectsTree) return;
    workspaceProjectsTree.innerHTML = "";

    const query = sidebarWsSearch.trim();
    const visibleWorkspaces = getScopedWorkspaces(query);

    if (visibleWorkspaces.length === 0) {
      const msg = query
        ? `No matches for "${escapeHtml(query)}"`
        : "No workspaces yet";
      workspaceProjectsTree.innerHTML = `<div class="workspace-section-empty">${msg}</div>`;
      return;
    }

    const qLower = query.toLowerCase();

    visibleWorkspaces.forEach(ws => {
      const isWsActive = currentWsId === ws.ws_id;
      const isExpanded = Boolean(qLower) || ws.expanded;
      ws.chatsExpanded = ws.chatsExpanded !== false;
      ws.dashboardsExpanded = Boolean(qLower) || ws.dashboardsExpanded === true;

      const projBox = document.createElement("div");
      projBox.className = "workspace-dropdown-item";

      const header = document.createElement("button");
      header.type = "button";
      header.className = `workspace-dropdown-header ${isWsActive ? "active" : ""}`;
      header.setAttribute("aria-expanded", isExpanded ? "true" : "false");
      header.innerHTML = `
        <span class="workspace-folder-icon" aria-hidden="true">${isExpanded ? UI_ICONS.folderOpen : UI_ICONS.folder}</span>
        <span class="conv-item-title" title="${escapeHtml(ws.ws_name)}">${escapeHtml(ws.ws_name)}</span>
        <span class="workspace-cat-tag">${escapeHtml(ws.category || "General")}</span>
        <span class="workspace-dropdown-chevron">${isExpanded ? "▾" : "▸"}</span>
      `;

      header.addEventListener("click", (e) => {
        e.stopPropagation();
        ws.expanded = !ws.expanded;
        currentWsId = Number(ws.ws_id);
        currentWsName = ws.ws_name;
        sessionStorage.setItem("sap_ws_id", String(currentWsId));
        sessionStorage.setItem("sap_ws_name", currentWsName);
        if (ws.expanded) loadDashboardsIntoWorkspace(ws, false);
        renderWorkspaceTree();
        updateBreadcrumb();
      });

      projBox.appendChild(header);

      if (isExpanded) {
        const sections = document.createElement("div");
        sections.className = "workspace-selected-sections";

        const allChats = Array.isArray(ws.chats) ? ws.chats : [];
        const wsNameMatches = qLower && (ws.ws_name || "").toLowerCase().includes(qLower);
        const filteredChats = (qLower && !wsNameMatches)
          ? allChats.filter(c => (c.chat_title || "").toLowerCase().includes(qLower))
          : allChats;

        const chatsSection = document.createElement("div");
        chatsSection.className = "workspace-sidebar-section";
        const chatsHeaderRow = document.createElement("div");
        chatsHeaderRow.className = "workspace-section-header-row";
        const chatsHeader = document.createElement("button");
        chatsHeader.type = "button";
        chatsHeader.className = "workspace-section-header";
        chatsHeader.setAttribute("aria-expanded", ws.chatsExpanded ? "true" : "false");
        chatsHeader.innerHTML = `<span>CHATS (${filteredChats.length})</span><span class="workspace-section-chevron">${ws.chatsExpanded ? "▾" : "▸"}</span>`;
        chatsHeader.addEventListener("click", () => {
          ws.chatsExpanded = !ws.chatsExpanded;
          renderWorkspaceTree();
        });
        const createChatBtn = document.createElement("button");
        createChatBtn.type = "button";
        createChatBtn.className = "workspace-section-add";
        createChatBtn.textContent = "+";
        createChatBtn.title = "Create chat";
        createChatBtn.setAttribute("aria-label", `Create chat in ${ws.ws_name}`);
        createChatBtn.addEventListener("click", (event) => {
          event.stopPropagation();
          startNewWorkspaceChat(ws.ws_id, ws.ws_name);
        });
        chatsHeaderRow.append(chatsHeader, createChatBtn);
        chatsSection.appendChild(chatsHeaderRow);

        const chatList = document.createElement("div");
        chatList.className = "workspace-section-list workspace-chat-list";
        if (ws.chatsExpanded) {
          if (filteredChats.length === 0) {
            chatList.innerHTML = '<div class="workspace-section-empty">No matching chats</div>';
          } else {
            filteredChats.forEach(c => {
              const chatRow = document.createElement("button");
              chatRow.type = "button";
              chatRow.className = `workspace-section-item ${isWsActive && currentChatId === c.chat_id ? "active" : ""}`;
              chatRow.innerHTML = `<span class="ws-row-icon" aria-hidden="true">${UI_ICONS.chat}</span><span class="workspace-item-title"></span>`;
              chatRow.querySelector(".workspace-item-title").textContent = c.chat_title || `Chat ${c.chat_id}`;
              chatRow.addEventListener("click", () => openWorkspaceChat(ws, c));
              chatList.appendChild(chatRow);
            });
          }
        }
        chatsSection.appendChild(chatList);
        sections.appendChild(chatsSection);

        const allDashboards = Array.isArray(ws.dashboards) ? ws.dashboards : [];
        const filteredDashboards = (qLower && !wsNameMatches)
          ? allDashboards.filter(d => (d.dhbName || "").toLowerCase().includes(qLower))
          : allDashboards;

        const dashboardsSection = document.createElement("div");
        dashboardsSection.className = "workspace-sidebar-section";
        const dashboardsHeaderRow = document.createElement("div");
        dashboardsHeaderRow.className = "workspace-section-header-row";
        const dashboardsHeader = document.createElement("button");
        dashboardsHeader.type = "button";
        dashboardsHeader.className = "workspace-section-header";
        dashboardsHeader.setAttribute("aria-expanded", ws.dashboardsExpanded ? "true" : "false");
        let dashboardCountText = String(filteredDashboards.length);
        if (ws.dashboardsError) dashboardCountText = "—";
        else if (!ws.dashboardsLoaded) dashboardCountText = "...";
        dashboardsHeader.innerHTML = `<span>DASHBOARDS (${dashboardCountText})</span><span class="workspace-section-chevron">${ws.dashboardsExpanded ? "▾" : "▸"}</span>`;
        dashboardsHeader.addEventListener("click", () => {
          ws.dashboardsExpanded = !ws.dashboardsExpanded;
          if (ws.dashboardsExpanded && (!ws.dashboardsLoaded || !ws.dashboards || ws.dashboards.length === 0)) {
            loadDashboardsIntoWorkspace(ws, true);
          }
          renderWorkspaceTree();
        });
        const createDashboardBtn = document.createElement("button");
        createDashboardBtn.type = "button";
        createDashboardBtn.className = "workspace-section-add";
        createDashboardBtn.textContent = "+";
        createDashboardBtn.title = "Create dashboard";
        createDashboardBtn.setAttribute("aria-label", `Create dashboard in ${ws.ws_name}`);
        createDashboardBtn.addEventListener("click", (event) => {
          event.stopPropagation();
          closeWorkspaceHub();
          if (window.DashboardManager) {
            window.DashboardManager.open(currentUserId, ws.ws_id, ws.ws_name);
            window.DashboardManager.requestCreate();
          }
        });
        dashboardsHeaderRow.append(dashboardsHeader, createDashboardBtn);
        dashboardsSection.appendChild(dashboardsHeaderRow);

        const dashboardList = document.createElement("div");
        dashboardList.className = "workspace-section-list workspace-dashboard-list";
        if (ws.dashboardsExpanded) {
          if (ws.dashboardsLoading) {
            dashboardList.innerHTML = '<div class="workspace-section-empty loading-label" role="status">Loading dashboards…</div>';
          } else if (ws.dashboardsError) {
            dashboardList.innerHTML = `<div class="workspace-section-empty">${escapeHtml(ws.dashboardsError)}</div>`;
          } else if (filteredDashboards.length === 0) {
            dashboardList.innerHTML = '<div class="workspace-section-empty">No matching dashboards</div>';
          } else {
            filteredDashboards.forEach(dashboard => {
              const dashboardRow = document.createElement("button");
              dashboardRow.type = "button";
              dashboardRow.className = `workspace-section-item ${window.activeDashboardId === dashboard.dhbId ? "active" : ""}`;
              dashboardRow.innerHTML = `<span class="ws-row-icon" aria-hidden="true">${UI_ICONS.chart}</span><span class="workspace-item-title"></span>`;
              dashboardRow.querySelector(".workspace-item-title").textContent = dashboard.dhbName || `Dashboard ${dashboard.dhbId}`;
              dashboardRow.addEventListener("click", () => {
                currentWsId = Number(ws.ws_id);
                currentWsName = ws.ws_name;
                currentChatId = null;
                currentChatTitle = null;
                sessionStorage.setItem("sap_ws_id", String(currentWsId));
                sessionStorage.setItem("sap_ws_name", currentWsName);
                sessionStorage.removeItem("sap_chat_title");
                closeWorkspaceHub();
                if (window.DashboardManager) {
                  window.DashboardManager.open(currentUserId, currentWsId, currentWsName);
                  window.DashboardManager.openDashboard(dashboard.dhbId);
                }
                updateBreadcrumb(dashboard.dhbName || `Dashboard ${dashboard.dhbId}`);
                renderWorkspaceTree();
              });
              dashboardList.appendChild(dashboardRow);
            });
          }
        }
        dashboardsSection.appendChild(dashboardList);
        sections.appendChild(dashboardsSection);
        projBox.appendChild(sections);
      }

      workspaceProjectsTree.appendChild(projBox);
    });
  }

  async function startNewWorkspaceChat(wsId, wsName) {
    stopListening();
    closeWorkspaceHub();
    if (window.DashboardManager) window.DashboardManager.close();
    if (!currentUserId || workspaceChatCreationBusy) return;
    workspaceChatCreationBusy = true;

    currentWsId = Number(wsId);
    currentWsName = wsName;
    sessionStorage.setItem("sap_ws_id", String(currentWsId));
    sessionStorage.setItem("sap_ws_name", currentWsName);

    try {
      const res = await fetch(`/api/v1/ws/next_chat_id/${currentUserId}/${currentWsId}`);
      if (!res.ok) throw new Error("Failed to fetch next workspace chat ID");
      const data = await res.json();
      currentChatId = Number(data.chat_id);
    } catch (err) {
      workspaceChatCreationBusy = false;
      showAppToast("Could not create the chat. Please try again.", "error");
      return;
    }

    currentQuesId = 1;
    currentChatTitle = null;
    currentSessionId = `ws_${currentWsId}_chat_${currentChatId}`;
    updateBreadcrumb();

    sessionStorage.setItem("sap_chat_id", String(currentChatId));
    sessionStorage.setItem("sap_ques_id", "1");
    sessionStorage.removeItem("sap_chat_title");

    messagesList.innerHTML = "";
    emptyState.classList.remove("hidden");
    const workspace = workspaceTreeData.find(ws => Number(ws.ws_id) === currentWsId);
    if (workspace) {
      workspace.expanded = true;
      workspace.chatsExpanded = true;
      workspace.chats = Array.isArray(workspace.chats) ? workspace.chats : [];
      if (!workspace.chats.some(chat => Number(chat.chat_id) === currentChatId)) {
        workspace.chats.push({
          chat_id: currentChatId,
          chat_title: "New Chat",
          max_ques_id: 1,
          messages: []
        });
      }
    }
    renderConversationsList();
    renderWorkspaceTree();
    promptInput.value = "";
    promptInput.focus();
    workspaceChatCreationBusy = false;
  }

  function openWorkspaceChat(ws, chatObj) {
    stopListening();
    closeWorkspaceHub();
    if (window.DashboardManager) window.DashboardManager.close();
    currentWsId = Number(ws.ws_id);
    currentWsName = ws.ws_name;
    currentChatId = Number(chatObj.chat_id);
    currentQuesId = Number(chatObj.max_ques_id || 1);
    currentChatTitle = chatObj.chat_title || null;
    currentSessionId = `ws_${currentWsId}_chat_${currentChatId}`;

    sessionStorage.setItem("sap_ws_id", String(currentWsId));
    sessionStorage.setItem("sap_ws_name", currentWsName);
    sessionStorage.setItem("sap_chat_id", String(currentChatId));
    sessionStorage.setItem("sap_ques_id", String(currentQuesId));
    if (currentChatTitle) {
      sessionStorage.setItem("sap_chat_title", currentChatTitle);
    } else {
      sessionStorage.removeItem("sap_chat_title");
    }
    updateBreadcrumb();

    renderConversationsList();
    renderWorkspaceTree();

    messagesList.innerHTML = "";
    emptyState.classList.add("hidden");

    const rebuildRequests = [];
    const rebuildTargets = new Map();
    let lastWsUserPrompt = "";

    (chatObj.messages || []).forEach((msg, idx) => {
      if (msg.role === "user") {
        lastWsUserPrompt = msg.text || "";
        appendUserMessage(msg.text);
      } else {
        const row = document.createElement("div");
        row.className = "chat-row assistant";
        const bubble = document.createElement("div");
        bubble.className = "chat-bubble";

        const content = document.createElement("div");
        renderChatReply(content, msg.text || "");
        bubble.appendChild(content);

        const chartBox = document.createElement("div");
        bubble.appendChild(chartBox);
        if (msg.visual) {
          try {
            renderVisualChart(chartBox, msg.visual);
          } catch (chartErr) {
            console.warn("Could not render workspace chart", chartErr);
          }
        } else if (msg.text && msg.text.includes("|")) {
          const key = String(idx);
          rebuildRequests.push({ key, summary: msg.text, prompt: lastWsUserPrompt });
          rebuildTargets.set(key, { msg, chartBox });
        }

        if (msg.pdfContent) appendPdfDownloadButton(bubble, msg.pdfContent);

        if (msg.sql && wantsExcel(lastWsUserPrompt)) {
          const excelBox = document.createElement("div");
          const dlBtn = document.createElement("button");
          dlBtn.className = "excel-download-btn";
          dlBtn.innerHTML = `<span>📥 Download Excel Report (.xlsx)</span>`;
          dlBtn.onclick = () => downloadExcel(msg.sql);
          excelBox.appendChild(dlBtn);
          bubble.appendChild(excelBox);
        }

        row.appendChild(createAssistantAvatar(false));
        row.appendChild(bubble);
        messagesList.appendChild(row);
      }
    });

    if (rebuildRequests.length > 0) {
      rebuildHistoryVisuals(rebuildRequests, currentSessionId, (key, visual) => {
        const target = rebuildTargets.get(key);
        if (!target) return;
        target.msg.visual = visual;
        renderVisualChart(target.chartBox, visual);
      });
    }

    scrollToBottom();
  }

  function createNewConversation() {
    stopListening();
    closeWorkspaceHub();
    if (window.DashboardManager) window.DashboardManager.close();
    currentSessionId = "sess_" + Date.now();
    lastRegularSessionId = null;
    messagesList.innerHTML = "";
    emptyState.classList.remove("hidden");
    renderConversationsList();
    promptInput.value = "";
    promptInput.focus();
  }

  async function createBackendConversation() {
    stopListening();
    closeWorkspaceHub();
    if (window.DashboardManager) window.DashboardManager.close();
    closeWorkspaceNavigation();

    currentWsId = null;
    currentWsName = null;
    sessionStorage.removeItem("sap_ws_id");
    sessionStorage.removeItem("sap_ws_name");
    renderWorkspaceTree();

    if (!currentUserId) {
      showLogin();
      return;
    }

    try {
      const res = await fetch(`/api/v1/next_chat_id/${currentUserId}`);
      if (!res.ok) throw new Error("Could not create a new chat");
      const data = await res.json();

      currentChatId = Number(data.chat_id);
      sessionStorage.setItem("sap_chat_id", String(currentChatId));
    } catch (err) {
      console.warn("New chat ID could not be obtained:", err);
    }

    currentQuesId = 1;
    currentChatTitle = null;
    sessionStorage.setItem("sap_ques_id", "1");
    sessionStorage.removeItem("sap_chat_title");
    createNewConversation();
    updateBreadcrumb("New Conversation");
  }

  function updateCurrentConversationTitle(title) {
    if (!title) return;

    const convs = getUserConversations();
    const conv = convs.find(c => c.id === currentSessionId);
    if (conv) {
      conv.title = title;
      conv.chatTitle = title;
      conv.backendChatId = currentChatId;
      saveUserConversations(convs);
      renderConversationsList();
    }
    if (!currentWsId) updateBreadcrumb(title);
  }

  function appendMessageToSession(role, data) {
    if (currentWsId) return;

    const convs = getUserConversations();
    let conv = convs.find(c => c.id === currentSessionId);
    if (!conv) {
      const rawText = typeof data === "string" ? data : (data.text || "New Chat");
      const cleanTitle = rawText.length > 38 ? rawText.slice(0, 37).trim() + "..." : rawText.trim();
      const title = cleanTitle.charAt(0).toUpperCase() + cleanTitle.slice(1);

      conv = {
        id: currentSessionId,
        title: title,
        chatTitle: currentChatTitle,
        backendChatId: currentChatId,
        quesId: currentQuesId,
        createdAt: Date.now(),
        timeStr: formatTime(Date.now()),
        messages: []
      };
      convs.unshift(conv);
    } else {
      conv.chatTitle = currentChatTitle;
      conv.backendChatId = currentChatId;
      conv.quesId = currentQuesId;
    }

    if (role === "user") {
      conv.messages.push({ role: "user", text: typeof data === "string" ? data : data.text });
    } else {
      conv.messages.push({
        role: "assistant",
        text: data.text || "",
        visual: data.visual || null,
        sql: data.sql || null,
        pdfContent: data.pdfContent || null,
        followups: data.followups || []
      });
    }

    saveUserConversations(convs);
    lastRegularSessionId = currentSessionId;
    renderConversationsList();
  }

  // --- 2. Password Visibility Toggle ---
  if (togglePasswordBtn && passwordInput) {
    togglePasswordBtn.addEventListener("click", () => {
      const show = passwordInput.getAttribute("type") === "password";
      passwordInput.setAttribute("type", show ? "text" : "password");
      togglePasswordBtn.setAttribute("aria-pressed", String(show));
      togglePasswordBtn.setAttribute("aria-label", show ? "Hide password" : "Show password");
    });
  }

  async function syncRecentChatsFromBackend() {
    if (!currentUserId) return;
    const requestToken = ++chatListRequestToken;
    conversationsList.setAttribute("aria-busy", "true");
    try {
      const res = await fetch(`/api/v1/chats/${currentUserId}`, { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (requestToken !== chatListRequestToken) return;
      if (!data || !Array.isArray(data.chats) || data.chats.length === 0) return;

      const existing = getUserConversations();
      const hadCachedChats = existing.length > 0;
      const byBackendId = new Map(
        existing
          .filter(c => c.backendChatId != null)
          .map(c => [Number(c.backendChatId), c])
      );

      let changed = false;
      data.chats.forEach(remoteChat => {
        const cid = Number(remoteChat.chat_id);
        if (!cid) return;
        const existingConv = byBackendId.get(cid);
        if (!existingConv) {
          existing.push({
            id: `backend_${cid}`,
            title: remoteChat.chat_title || `Chat ${cid}`,
            chatTitle: remoteChat.chat_title || null,
            backendChatId: cid,
            quesId: Number(remoteChat.max_ques_id || 1),
            createdAt: Date.now(),
            timeStr: "Saved",
            messages: (remoteChat.messages || []).map(m => ({
              role: m.role,
              text: m.text || "",
              sql: m.sql || null
            }))
          });
          changed = true;
        }
      });

      if (changed) {
        saveUserConversations(existing);
        renderConversationsList();
        if (!hadCachedChats) revealItems(conversationsList);
      }
    } catch (err) {
      console.warn("Could not sync recent chats from backend:", err);
    } finally {
      if (requestToken === chatListRequestToken) conversationsList.removeAttribute("aria-busy");
    }
  }

  // --- 3. Authentication Gate ---
  function showApp() {
    loginScreen.classList.add("hidden");
    appScreen.classList.remove("hidden");
    document.documentElement.classList.remove("has-session");
    if (sidebarUserName && currentUsername) {
      sidebarUserName.textContent = currentUsername.charAt(0).toUpperCase() + currentUsername.slice(1);
    }
    if (userAvatarInitial && currentUsername) {
      userAvatarInitial.textContent = currentUsername.charAt(0).toUpperCase();
    }
    try {
      renderConversationsList();
      syncRecentChatsFromBackend();
      if (workspaceNavigationOpen) {
        openWorkspaceNavigation(true);
      } else {
        closeWorkspaceNavigation();
        loadWorkspaceTreeFromBackend();
      }
      updateBreadcrumb();
    } catch (e) {
      console.warn("Error rendering conversations list", e);
    }
    createNewConversation();
    revealItems(conversationsList);
  }

  function showLogin() {
    sessionStorage.removeItem("sap_user");
    sessionStorage.removeItem("sap_u_id");
    sessionStorage.removeItem("sap_chat_id");
    sessionStorage.removeItem("sap_ques_id");
    sessionStorage.removeItem("sap_chat_title");
    sessionStorage.removeItem("sap_ws_id");
    sessionStorage.removeItem("sap_ws_name");
    currentWsId = null;
    currentWsName = null;
    workspaceTreeData = [];
    workspaceTreeRequestToken += 1;
    chatListRequestToken += 1;
    conversationsList.removeAttribute("aria-busy");
    workspaceProjectsTree.removeAttribute("aria-busy");
    workspacesGrid.removeAttribute("aria-busy");
    dashboardRequestTokens.clear();
    sessionStorage.setItem("sap_workspace_nav_open", "0");
    workspaceNavigationOpen = false;
    if (workspaceProjectsTree) workspaceProjectsTree.innerHTML = "";

    currentUsername = null;
    currentUserId = null;
    currentChatId = null;
    currentQuesId = 1;
    currentChatTitle = null;
    lastRegularSessionId = null;
    appScreen.classList.add("hidden");
    loginScreen.classList.remove("hidden");
    document.documentElement.classList.remove("has-session");
    passwordInput.value = "";
    loginError.classList.add("hidden");
    if (conversationsList) conversationsList.innerHTML = "";
    if (convCountBadge) convCountBadge.textContent = "0";
    if (typeof window.__voiceNotesSync === "function") {
      requestAnimationFrame(window.__voiceNotesSync);
    }
  }

  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    loginError.classList.add("hidden");

    const u = usernameInput.value.trim();
    const p = passwordInput.value;

    if (!u || !p) {
      loginError.textContent = "Please enter both username and password.";
      loginError.classList.remove("hidden");
      return;
    }

    const submitBtn = document.getElementById("login-btn");
    submitBtn.disabled = true;
    submitBtn.innerHTML = `<span>Connecting SAP HANA...</span>`;

    try {
      const res = await fetch("/api/v1/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: u, password: p })
      });

      if (res.ok) {
        const data = await res.json();
        currentUsername = data.username || u;
        currentUserId = Number(data.U_ID);
        sessionStorage.setItem("sap_user", currentUsername);
        sessionStorage.setItem("sap_u_id", String(currentUserId));

        try {
          const chatRes = await fetch(`/api/v1/next_chat_id/${currentUserId}`);
          if (!chatRes.ok) throw new Error("Could not obtain backend chat ID");
          const chatData = await chatRes.json();
          currentChatId = Number(chatData.chat_id);
          currentQuesId = 1;
          currentChatTitle = null;
          sessionStorage.setItem("sap_chat_id", String(currentChatId));
          sessionStorage.setItem("sap_ques_id", "1");
          sessionStorage.removeItem("sap_chat_title");
        } catch (chatErr) {
          loginError.textContent = "Signed in, but could not initialize a chat.";
          loginError.classList.remove("hidden");
        }

        showApp();
      } else if (res.status === 401) {
        loginError.textContent = "Invalid username or password. Please try again.";
        loginError.classList.remove("hidden");
      } else {
        const err = await res.json().catch(() => ({}));
        loginError.textContent = err.detail || "Authentication error occurred.";
        loginError.classList.remove("hidden");
      }
    } catch (err) {
      loginError.textContent = "Cannot reach server. Ensure FastAPI backend is running.";
      loginError.classList.remove("hidden");
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = `<span>Sign In</span><svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round" fill="none"><path d="M4 12h15m-6.5-6.5L19 12l-6.5 6.5"/></svg>`;
    }
  });

  // --- 4. Logout & Clear Conversation ---
  logoutBtn.addEventListener("click", async () => {
    stopListening();
    try {
      await fetch("/api/v1/clear_conversation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ session_id: "default" })
      });
    } catch (e) {}
    messagesList.innerHTML = "";
    emptyState.classList.remove("hidden");
    showLogin();
  });

  clearSessionBtn.addEventListener("click", async () => {
    try {
      await fetch("/api/v1/clear_cache", { method: "POST" });
    } catch (e) {}
    localStorage.removeItem(getStorageKey());
    createBackendConversation();
  });

  newChatBtn.addEventListener("click", () => {
    createBackendConversation();
  });

  if (miniNewChatBtn) {
    miniNewChatBtn.addEventListener("click", () => {
      createBackendConversation();
    });
  }

  // --- 5. Unified Prompt Submission ---
  function submitCurrentPrompt() {
    stopListening();
    const prompt = promptInput.value.trim();
    if (!prompt) return;
    promptInput.value = "";
    promptInput.style.height = "auto";
    handleUserMessage(prompt);
  }

  // --- 6. Quick-Start Prompt Cards ---
  starterCards.forEach(card => {
    card.addEventListener("click", () => {
      const promptText = card.getAttribute("data-prompt");
      if (promptText) {
        promptInput.value = promptText;
        submitCurrentPrompt();
      }
    });
  });

  // --- 7. Auto-Resizing Chat Textarea & Submission ---
  promptInput.addEventListener("input", () => {
    promptInput.style.height = "auto";
    promptInput.style.height = Math.min(promptInput.scrollHeight, 120) + "px";
  });

  promptInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submitCurrentPrompt();
    }
  });

  chatForm.addEventListener("submit", (e) => {
    e.preventDefault();
    submitCurrentPrompt();
  });

  if (sendBtn) {
    sendBtn.addEventListener("click", (e) => {
      e.preventDefault();
      submitCurrentPrompt();
    });
  }

  // --- 7B. Continuous Voice-to-Text with Live Audio Wave ---
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  let recognition = null;
  let isListening = false;
  let committedTranscript = "";
  let audioStream = null;

  const SAP_PHONETIC_REPLACEMENTS = [
    { re: /\b(cross|growth|gross)\s+(profit|profile|product|prove\s*it)\b/gi, sub: "gross profit" },
    { re: /\b(cross|growth)\s+margin\b/gi, sub: "gross margin" },
    { re: /\b(sub\s*hana|sapna|sep\s*hana|sap\s*hanna|sub\s*hannah)\b/gi, sub: "SAP HANA" },
    { re: /\b(where\s*house|wear\s*house|ware\s*houses|where\s*houses)\b/gi, sub: "warehouse" },
    { re: /\bgo\s*down\b/gi, sub: "godown" },
    { re: /\b(dock|dog|dark)\s+num(ber)?\b/gi, sub: "DocNum" },
    { re: /\b(dock|dog|dark)\s+entry\b/gi, sub: "DocEntry" },
    { re: /\bdoc\s+num\b/gi, sub: "DocNum" },
    { re: /\bdoc\s+entry\b/gi, sub: "DocEntry" },
    { re: /\b(g\s*s\s*t\s*i\s*n|just\s*in|testing|gst\s*in)\b/gi, sub: "GSTIN" },
    { re: /\bh\s*s\s*n(\s*code)?\b/gi, sub: "HSN" },
    { re: /\bp\s*a\s*n(\s*number|card)?\b/gi, sub: "PAN" },
    { re: /\b(good\s*rage|god\s*rage|god\s*rich)\b/gi, sub: "Godrej" },
    { re: /\b(we\s*won|veevo|v\s*e\s*e\s*v\s*o|we\s*bow)\b/gi, sub: "Vivo" },
    { re: /\b(some\s*sung|sam\s*sung)\b/gi, sub: "Samsung" },
    { re: /\b(havel|havels|howels)\b/gi, sub: "Havells" },
    { re: /\b(neck|net)\s+(sales?|sail)\b/gi, sub: "net sales" },
    { re: /\b(turn\s*over)\b/gi, sub: "turnover" },
    { re: /\b(out\s*standing)\b/gi, sub: "outstanding" },
    { re: /\b(in\s*voice|in\s*voices)\b/gi, sub: "invoice" },
    { re: /\b(p\s*and\s*l|p\s*&\s*l|profit\s*and\s*loss)\b/gi, sub: "P&L" },
    { re: /\b(year\s*to\s*date|y\s*o\s*y)\b/gi, sub: "YoY" },
    { re: /\b(month\s*to\s*date|m\s*o\s*m)\b/gi, sub: "MoM" },
    { re: /\b(top\s*selling)\b/gi, sub: "top selling" },
    { re: /\b(stock\s*value)\b/gi, sub: "stock value" },
    { re: /\b(stock\s*quantity|stock\s*count)\b/gi, sub: "stock quantity" }
  ];

  function correctSAPTerminology(text) {
    if (!text) return "";
    let cleaned = text;
    for (const rule of SAP_PHONETIC_REPLACEMENTS) {
      cleaned = cleaned.replace(rule.re, rule.sub);
    }
    return cleaned;
  }

  if (SpeechRecognition) {
    recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-IN";

    recognition.onstart = () => {
      isListening = true;
      micBtn.classList.add("listening");
      if (voiceWave) voiceWave.classList.remove("hidden");
      micBtn.title = "Microphone is ON (Noise suppression active, click to stop or send)";
      promptInput.placeholder = "🎙️ Listening with noise suppression... speak at your pace";
      committedTranscript = promptInput.value.trim() ? promptInput.value.trim() + " " : "";
    };

    recognition.onresult = (event) => {
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          committedTranscript += event.results[i][0].transcript + " ";
        } else {
          interim += event.results[i][0].transcript;
        }
      }
      const rawCombined = (committedTranscript + interim).trimStart();
      promptInput.value = correctSAPTerminology(rawCombined);
      promptInput.style.height = "auto";
      promptInput.style.height = Math.min(promptInput.scrollHeight, 120) + "px";
    };

    recognition.onend = () => {
      if (isListening) {
        try {
          committedTranscript = promptInput.value.trim() ? promptInput.value.trim() + " " : "";
          recognition.start();
        } catch (e) {
          setTimeout(() => {
            if (isListening) {
              try { recognition.start(); } catch (err) { stopListening(); }
            }
          }, 100);
        }
      } else {
        stopListening();
      }
    };

    recognition.onerror = (event) => {
      if (event.error === "no-speech") return;
      console.warn("Speech recognition notice:", event.error);
      stopListening();
    };
  }

  async function startListening() {
    if (!recognition) {
      showAppToast("Voice-to-Text is supported in Google Chrome, Microsoft Edge, and Safari.", "info");
      return;
    }

    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      try {
        if (!audioStream) {
          audioStream = await navigator.mediaDevices.getUserMedia({
            audio: {
              echoCancellation: true,
              noiseSuppression: true,
              autoGainControl: true
            }
          });
        }
      } catch (err) {
        console.warn("Hardware noise cancellation notice:", err);
      }
    }

    try {
      recognition.start();
    } catch (e) {
      stopListening();
    }
  }

  function stopListening() {
    isListening = false;
    if (micBtn) {
      micBtn.classList.remove("listening");
      micBtn.title = "Voice to Text (Click to speak)";
    }
    if (voiceWave) voiceWave.classList.add("hidden");
    if (promptInput) {
      promptInput.placeholder = "Ask about sales, stock, customers, or click mic to speak...";
    }
    if (recognition) {
      try { recognition.stop(); } catch (e) {}
    }
    if (audioStream) {
      try {
        audioStream.getTracks().forEach(t => t.stop());
      } catch (e) {}
      audioStream = null;
    }
  }

  if (micBtn) {
    micBtn.addEventListener("click", () => {
      if (isListening) stopListening();
      else startListening();
    });
  }

  // --- 8. Core Message Flow & Thinking Animation ---
  function wantsExcel(text) {
    return /\b(excel|xlsx|sheet|spreadsheet)\b/i.test(text);
  }

  function wantsPdf(text) {
    return /\bpdfs?\b|\bportable document(?: format)?\b/i.test(text);
  }

  function appendPdfDownloadButton(container, content) {
    if (!content || !content.trim()) return;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "pdf-download-btn";
    button.innerHTML = `${UI_ICONS.pdf}<span>Download PDF Report (.pdf)</span>`;
    button.addEventListener("click", () => downloadPdf(content));
    container.appendChild(button);
  }

  function appendUserMessage(text) {
    emptyState.classList.add("hidden");

    const row = document.createElement("div");
    row.className = "chat-row user";
    row.innerHTML = `
      <div class="chat-bubble">${escapeHtml(text)}</div>
      <div class="chat-avatar">${UI_ICONS.user}</div>
    `;
    messagesList.appendChild(row);
    scrollToBottom();
  }

  async function handleUserMessage(userPrompt) {
    appendUserMessage(userPrompt);
    appendMessageToSession("user", userPrompt);

    const msgId = "msg_" + Date.now();
    const row = document.createElement("div");
    row.className = "chat-row assistant";
    const avatarEl = createAssistantAvatar(true);
    const bubbleEl = document.createElement("div");
    bubbleEl.className = "chat-bubble";
    bubbleEl.id = msgId;
    bubbleEl.innerHTML = `
      <div class="thinking-card" role="status" id="thinking_${msgId}">
        <div class="thinking-header">
          <div class="thinking-wave" aria-hidden="true">
            <span></span><span></span><span></span><span></span><span></span>
          </div>
          <span class="thinking-label">NEXATIV AI is querying SAP HANA...</span>
        </div>
        <div class="thinking-step" id="thinking_step_${msgId}">Analyzing business intent &amp; rules...</div>
        <div class="thinking-shimmer-bar"></div>
      </div>
    `;
    row.appendChild(avatarEl);
    row.appendChild(bubbleEl);
    messagesList.appendChild(row);
    scrollToBottom();

    const thinkingSteps = [
      "Analyzing business intent & rules...",
      "Checking SAP HANA table joins & UDFs...",
      "Querying real-time enterprise database...",
      "Synthesizing executive insights..."
    ];
    let stepIndex = 0;
    const stepEl = document.getElementById(`thinking_step_${msgId}`);
    const thinkingInterval = setInterval(() => {
      stepIndex = (stepIndex + 1) % thinkingSteps.length;
      if (stepEl) {
        stepEl.style.opacity = "0";
        setTimeout(() => {
          if (stepEl) {
            stepEl.textContent = thinkingSteps[stepIndex];
            stepEl.style.opacity = "1";
          }
        }, 150);
      }
    }, 2200);

    let fullResponse = "";
    let capturedSql = null;
    let capturedVisual = null;
    let capturedPdfContent = null;
    let hasError = false;
    let hasStartedStreaming = false;
    let isClarification = false;

    const contentContainer = document.createElement("div");
    contentContainer.className = "assistant-response";
    const chartContainer = document.createElement("div");
    const excelContainer = document.createElement("div");
    const pdfContainer = document.createElement("div");
    const followupsContainer = document.createElement("div");

    try {
      if (!currentUserId || !currentChatId) {
        throw new Error("Missing login or chat session. Please sign in again.");
      }

      const response = await fetch("/api/v1/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: userPrompt,
          u_id: currentUserId,
          chat_id: currentChatId,
          ques_id: currentQuesId,
          chat_title: currentChatTitle,
          ws_id: currentWsId,
          ws_name: currentWsName
        })
      });

      if (!response.ok) {
        throw new Error(`Server returned status ${response.status}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder("utf-8");
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop();

        for (const line of lines) {
          if (!line.trim()) continue;
          try {
            const chunk = JSON.parse(line);

            if (chunk.type === "metadata") {
              capturedSql = chunk.sql;
            } else if (chunk.type === "pdf_content") {
              capturedPdfContent = chunk.content;
            } else if (chunk.type === "chunk") {
              if (!hasStartedStreaming) {
                hasStartedStreaming = true;
                clearInterval(thinkingInterval);
                bubbleEl.innerHTML = "";
                bubbleEl.appendChild(contentContainer);
                bubbleEl.appendChild(chartContainer);
                bubbleEl.appendChild(excelContainer);
                bubbleEl.appendChild(pdfContainer);
                bubbleEl.appendChild(followupsContainer);
              }

              fullResponse += chunk.text;
              renderChatReply(contentContainer, fullResponse);
              scrollToBottom();
            } else if (chunk.type === "visual") {
              capturedVisual = chunk.visual;
              renderVisualChart(chartContainer, capturedVisual);
            } else if (chunk.type === "chat_title") {
              currentChatTitle = chunk.title || null;
              if (currentChatTitle) {
                sessionStorage.setItem("sap_chat_title", currentChatTitle);
              } else {
                sessionStorage.removeItem("sap_chat_title");
              }
              if (currentWsId) {
                loadWorkspaceTreeFromBackend();
              } else {
                updateCurrentConversationTitle(currentChatTitle);
              }
            } else if (chunk.type === "clarification_menu") {
              isClarification = true;
              if (!hasStartedStreaming) {
                hasStartedStreaming = true;
                clearInterval(thinkingInterval);
                bubbleEl.innerHTML = "";
                bubbleEl.appendChild(contentContainer);
                bubbleEl.appendChild(chartContainer);
                bubbleEl.appendChild(excelContainer);
                bubbleEl.appendChild(pdfContainer);
                bubbleEl.appendChild(followupsContainer);
              }
              contentContainer.innerHTML = `<div style="color: var(--primary); font-weight: 600; margin-bottom: 8px;">${escapeHtml(chunk.message || "Please clarify:")}</div>`;
              if (chunk.options && chunk.options.length) {
                const optRow = document.createElement("div");
                optRow.className = "followups-wrapper";
                chunk.options.forEach(opt => {
                  const btn = document.createElement("button");
                  btn.className = "followup-btn";
                  btn.textContent = opt;
                  btn.onclick = () => handleUserMessage(`${userPrompt} (Use exactly: ${opt})`);
                  optRow.appendChild(btn);
                });
                followupsContainer.appendChild(optRow);
              }
            } else if (chunk.type === "metrics") {
              console.log("Telemetry metrics:", chunk);
            } else if (chunk.type === "error") {
              hasError = true;
              clearInterval(thinkingInterval);
              bubbleEl.innerHTML = `<div class="login-error-alert">${escapeHtml(chunk.text)}</div>`;
            }
          } catch (e) {
            console.error("Error parsing NDJSON chunk", e);
          }
        }
      }

      clearInterval(thinkingInterval);
      avatarEl.classList.remove("is-live");

      if (!hasError && !isClarification) {
        currentQuesId += 1;
        sessionStorage.setItem("sap_ques_id", String(currentQuesId));
        if (!currentWsId) {
          const convs = getUserConversations();
          const conv = convs.find(c => c.id === currentSessionId);
          if (conv) {
            conv.quesId = currentQuesId;
            conv.backendChatId = currentChatId;
            conv.chatTitle = currentChatTitle;
            saveUserConversations(convs);
          }
        }
      }

      if (!hasError && fullResponse) {
        const rawLines = fullResponse.split("\n");
        const cleanLines = [];
        const followups = [];

        for (const line of rawLines) {
          if (line.includes("[BUTTON]")) {
            followups.push(line.replace("[BUTTON]", "").trim());
          } else {
            cleanLines.push(line);
          }
        }

        fullResponse = cleanLines.join("\n").trim();
        renderChatReply(contentContainer, fullResponse);

        if (followups.length > 0) {
          const wrap = document.createElement("div");
          wrap.className = "followups-wrapper";
          followups.forEach(f => {
            const b = document.createElement("button");
            b.className = "followup-btn";
            b.textContent = f;
            b.onclick = () => handleUserMessage(f);
            wrap.appendChild(b);
          });
          followupsContainer.appendChild(wrap);
        }

        if (capturedSql && wantsExcel(userPrompt)) {
          const dlBtn = document.createElement("button");
          dlBtn.className = "excel-download-btn";
          dlBtn.innerHTML = `<span>📥 Download Excel Report (.xlsx)</span>`;
          dlBtn.onclick = () => downloadExcel(capturedSql);
          excelContainer.appendChild(dlBtn);
        }

        if (capturedPdfContent) {
          appendPdfDownloadButton(pdfContainer, capturedPdfContent);
        }

        appendMessageToSession("assistant", {
          text: fullResponse,
          visual: capturedVisual,
          sql: capturedSql,
          pdfContent: capturedPdfContent,
          followups: followups
        });
      }

    } catch (err) {
      clearInterval(thinkingInterval);
      avatarEl.classList.remove("is-live");
      bubbleEl.innerHTML = `<div class="login-error-alert">Connection Error: ${escapeHtml(err.message)}</div>`;
    }

    scrollToBottom();
  }

  // --- 9. Plotly Visual Rendering (Dark Glass Palette + bdata Decode + ECharts Fallback) ---
  function decodePlotlyTypedValue(val) {
    if (val && typeof val === "object" && !Array.isArray(val) && typeof val.bdata === "string" && typeof val.dtype === "string") {
      try {
        const binStr = atob(val.bdata);
        const bytes = new Uint8Array(binStr.length);
        for (let i = 0; i < binStr.length; i++) bytes[i] = binStr.charCodeAt(i);
        const buf = bytes.buffer;
        switch (val.dtype) {
          case "f8": return Array.from(new Float64Array(buf));
          case "f4": return Array.from(new Float32Array(buf));
          case "i4": return Array.from(new Int32Array(buf));
          case "u4": return Array.from(new Uint32Array(buf));
          case "i2": return Array.from(new Int16Array(buf));
          case "u2": return Array.from(new Uint16Array(buf));
          case "i1": return Array.from(new Int8Array(buf));
          case "u1": return Array.from(new Uint8Array(buf));
          default: return [];
        }
      } catch (e) {
        return [];
      }
    }
    if (Array.isArray(val)) return val.map(decodePlotlyTypedValue);
    if (val && typeof val === "object") {
      const out = {};
      for (const [k, v] of Object.entries(val)) {
        if (k !== "template") out[k] = decodePlotlyTypedValue(v);
      }
      return out;
    }
    return val;
  }

  function renderChartFallbackWithECharts(targetEl, chart) {
    if (!targetEl || !window.DashboardCharts || !chart || !Array.isArray(chart.data) || !chart.data.length) return;
    const rawType = String(chart.default_type || "bar").toLowerCase();
    const chartType = rawType === "pie" ? "pie" : (rawType === "line" || rawType === "area" ? "line" : "bar");
    const yKeys = Array.isArray(chart.y_keys) ? chart.y_keys : [];
    const series = yKeys.map(field => ({
      field,
      label: field,
      format: chart.metric_unit === "currency" ? "currency" : (chart.metric_unit === "percent" ? "percentage" : "number")
    }));
    targetEl.style.height = "380px";
    window.DashboardCharts.render(
      targetEl,
      chartType,
      "",
      chart.x_key,
      series,
      chart.data,
      null,
      { orientation: rawType === "hbar" ? "horizontal" : "vertical", height: 380 }
    );
  }

  async function rebuildHistoryVisuals(items, expectedSessionId, onVisualReady, onAllDone) {
    if (!Array.isArray(items) || !items.length) return;
    try {
      const res = await fetch("/api/v1/visuals/rebuild", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items })
      });
      if (!res.ok) return;
      const payload = await res.json();
      if (currentSessionId !== expectedSessionId) return;
      const visuals = (payload && payload.visuals) || {};
      let anyUpdated = false;
      for (const [key, visual] of Object.entries(visuals)) {
        if (visual) {
          onVisualReady(key, visual);
          anyUpdated = true;
        }
      }
      if (anyUpdated && typeof onAllDone === "function") onAllDone();
    } catch (err) {
      console.warn("Could not rebuild history visuals:", err);
    }
  }

  function renderVisualChart(container, visual) {
    if (!visual || !container) return;

    let charts = Array.isArray(visual.charts) ? visual.charts : [];
    if (!charts.length && visual.chart) charts = [visual.chart];
    if (!charts.length && visual.plotly_fig) charts = [{ plotly_fig: visual.plotly_fig }];

    charts.forEach(chart => {
      if (!chart || (!chart.plotly_fig && (!Array.isArray(chart.data) || !chart.data.length))) return;

      const chartDivId = "chart_" + Math.random().toString(36).substring(2, 9);
      const chartWrapper = document.createElement("div");
      chartWrapper.className = "chart-container";
      const plotEl = document.createElement("div");
      plotEl.id = chartDivId;
      plotEl.style.width = "100%";
      plotEl.style.minHeight = "380px";
      chartWrapper.appendChild(plotEl);
      container.appendChild(chartWrapper);

      if (!window.Plotly || !chart.plotly_fig) {
        renderChartFallbackWithECharts(plotEl, chart);
        return;
      }

      const chatPalette = ["#AB3368", "#EF7337", "#FF7D96", "#6A94FF", "#461328"];
      const decodedData = decodePlotlyTypedValue(chart.plotly_fig.data || []).map((trace, idx) => {
        if (!trace || typeof trace !== "object") return trace;
        const color = chatPalette[idx % chatPalette.length];
        if (trace.marker && (!trace.marker.color || trace.marker.color === "#636efa" || trace.marker.color === "#EF553B")) {
          trace.marker = { ...trace.marker, color };
        }
        if (trace.line && (!trace.line.color || trace.line.color === "#636efa" || trace.line.color === "#EF553B")) {
          trace.line = { ...trace.line, color };
        }
        return trace;
      });
      const decodedLayout = decodePlotlyTypedValue(chart.plotly_fig.layout || {});
      delete decodedLayout.template;
      decodedLayout.autosize = true;
      decodedLayout.font = { color: "#272224", family: "Montserrat, sans-serif", size: 12 };
      decodedLayout.paper_bgcolor = "rgba(0,0,0,0)";
      decodedLayout.plot_bgcolor = "rgba(0,0,0,0)";
      decodedLayout.colorway = ["#AB3368", "#EF7337", "#FF7D96", "#6A94FF", "#461328"];
      decodedLayout.hoverlabel = {
        bgcolor: "#FFFFFF",
        font: { color: "#272224", family: "Montserrat, sans-serif", size: 12 },
        bordercolor: "#AB3368"
      };
      decodedLayout.xaxis = {
        ...(decodedLayout.xaxis || {}),
        gridcolor: "rgba(112, 83, 101, 0.08)",
        linecolor: "rgba(112, 83, 101, 0.18)",
        color: "#655E62",
        automargin: true
      };
      decodedLayout.yaxis = {
        ...(decodedLayout.yaxis || {}),
        gridcolor: "rgba(112, 83, 101, 0.08)",
        linecolor: "rgba(112, 83, 101, 0.18)",
        color: "#655E62",
        automargin: true
      };

      const mountPlot = () => {
        try {
          const maybePromise = Plotly.newPlot(plotEl, decodedData, decodedLayout, { responsive: true, displayModeBar: false });
          if (maybePromise && typeof maybePromise.catch === "function") {
            maybePromise.catch(err => {
              console.warn("Plotly render failed, falling back to ECharts:", err);
              renderChartFallbackWithECharts(plotEl, chart);
            });
          }
          activeCharts.push(chartDivId);
        } catch (err) {
          console.warn("Plotly sync render failed, falling back to ECharts:", err);
          renderChartFallbackWithECharts(plotEl, chart);
        }
      };

      if (plotEl.offsetWidth === 0) {
        requestAnimationFrame(mountPlot);
      } else {
        mountPlot();
      }
    });

    scrollToBottom();
  }

  // --- 10. Excel & PDF Downloaders ---
  async function downloadExcel(sql) {
    try {
      const res = await fetch("/api/v1/export_excel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sql,
          filename: `Chat_Bot_Report_${new Date().toISOString().slice(0, 10)}.xlsx`
        })
      });

      if (!res.ok) {
        const responseText = await res.text();
        let message = responseText || "Excel export failed";
        try {
          const parsed = JSON.parse(responseText);
          message = parsed.detail || message;
        } catch (_parseErr) {}
        throw new Error(message);
      }

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Chat_Bot_Report_${new Date().toISOString().slice(0, 10)}.xlsx`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (e) {
      showAppToast("Excel export notice: " + (e.message || "Could not generate Excel report."), "error");
    }
  }

  async function downloadPdf(content) {
    try {
      const res = await fetch("/api/v1/export_pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content,
          filename: `Chat_Bot_Report_${new Date().toISOString().slice(0, 10)}.pdf`
        })
      });

      if (!res.ok) {
        const responseText = await res.text();
        let message = responseText || "PDF export failed";
        try {
          const error = JSON.parse(responseText);
          message = error.detail || message;
        } catch (_parseError) {}
        throw new Error(message);
      }

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `Chat_Bot_Report_${new Date().toISOString().slice(0, 10)}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      showAppToast("PDF export notice: " + (error.message || "Could not generate PDF report."), "error");
    }
  }

  function scrollToBottom() {
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
  }

  function escapeHtml(str) {
    if (!str) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  // --- 11. Initial App Boot ---
  if (currentUsername && currentUserId && currentChatId) {
    showApp();
  } else {
    showLogin();
  }
});
