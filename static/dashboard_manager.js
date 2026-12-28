(function () {
  let activeWorkspace = null;
  let activeDashboardId = null;
  let refreshController = null;
  let dashboardCreationInProgress = false;
  let dashboardListRequestToken = 0;

  function elements() {
    return {
      screen: document.getElementById("dashboard-screen"),
      workspacesScreen: document.getElementById("workspaces-screen"),
      chatContainer: document.getElementById("chat-messages-container"),
      chatInput: document.querySelector(".chat-input-wrapper"),
      breadcrumb: document.getElementById("dashboard-breadcrumb"),
      title: document.getElementById("dashboard-title"),
      description: document.getElementById("dashboard-description"),
      create: document.getElementById("dashboard-create-btn"),
      back: document.getElementById("dashboard-back-btn"),
      refresh: document.getElementById("dashboard-refresh-btn"),
      loading: document.getElementById("dashboard-loading"),
      progress: document.getElementById("dashboard-progress"),
      error: document.getElementById("dashboard-error"),
      list: document.getElementById("dashboard-list"),
      detail: document.getElementById("dashboard-detail")
    };
  }

  function renderDashboardCards(dashboards) {
    const el = elements();
    el.list.innerHTML = "";
    if (dashboards.length === 0) {
      el.list.innerHTML = '<div class="dashboard-empty">No dashboards in this workspace yet. Click "+ Create Dashboard" above to generate one.</div>';
      return;
    }

    dashboards.forEach(dashboard => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "dashboard-card";
      card.innerHTML = `
        <span class="dashboard-card-icon" aria-hidden="true">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line></svg>
        </span>
        <span class="dashboard-card-name"></span>
        <span class="dashboard-card-status"></span>`;
      card.querySelector(".dashboard-card-name").textContent =
        dashboard.dhbName || `Dashboard ${dashboard.dhbId}`;
      card.querySelector(".dashboard-card-status").textContent =
        dashboard.dhbStatus || "COMPLETED";
      card.addEventListener("click", () => openDashboard(dashboard.dhbId, false));
      el.list.appendChild(card);
    });
  }

  function showError(el, message) {
    el.textContent = message.replace(/^\{.*?"detail":\s*"?/, "").replace(/"?\}$/, "");
    el.classList.remove("hidden");
  }

  async function loadList() {
    if (!activeWorkspace) return;
    const workspace = activeWorkspace;
    const requestToken = ++dashboardListRequestToken;
    const el = elements();
    if (refreshController) refreshController.abort();
    el.progress.classList.add("hidden");
    el.loading.textContent = "Loading dashboards...";
    el.loading.classList.remove("hidden");
    el.error.classList.add("hidden");
    el.list.innerHTML = "";
    el.detail.classList.add("hidden");
    el.detail.innerHTML = "";
    el.back.classList.add("hidden");
    if (el.refresh) el.refresh.classList.add("hidden");
    el.create.classList.remove("hidden");
    el.title.textContent = "Dashboards";
    if (el.description) el.description.textContent = "";

    try {
      const data = await window.DashboardApi.list(
        workspace.userId,
        workspace.wsId
      );
      if (requestToken !== dashboardListRequestToken) return;
      if (!data || !Array.isArray(data.dashboards)) {
        throw new Error("Unexpected dashboard response");
      }
      if (window.syncWorkspaceDashboards) {
        window.syncWorkspaceDashboards(workspace.wsId, data.dashboards);
      }
      renderDashboardCards(data.dashboards);
    } catch (error) {
      if (requestToken !== dashboardListRequestToken) return;
      showError(el.error, error.message || "Could not load dashboards.");
    } finally {
      if (requestToken === dashboardListRequestToken) {
        el.loading.classList.add("hidden");
      }
    }
  }

  async function openDashboard(dashboardId, forceRefresh = false) {
    if (!activeWorkspace) return;
    dashboardListRequestToken++;
    activeDashboardId = dashboardId;
    window.activeDashboardId = dashboardId;
    closeCreateDashboardPanel();
    if (refreshController) refreshController.abort();
    refreshController = new AbortController();
    const { signal } = refreshController;
    const el = elements();
    el.progress.classList.add("hidden");
    el.progress.classList.remove("is-complete");
    el.loading.textContent = "Loading dashboard...";
    el.loading.classList.remove("hidden");
    el.error.classList.add("hidden");
    el.list.classList.add("hidden");
    el.detail.classList.remove("hidden");
    el.detail.innerHTML = `<div class="dashboard-grid">${'<div class="dashboard-skeleton"></div>'.repeat(6)}</div>`;
    el.back.classList.remove("hidden");
    el.create.classList.add("hidden");
    if (!forceRefresh) {
      el.title.textContent = "Dashboard";
      if (el.description) el.description.textContent = "";
    }

    try {
      const saved = await window.DashboardApi.saved(
        activeWorkspace.userId,
        activeWorkspace.wsId,
        dashboardId
      );
      if (signal.aborted) return;
      el.title.textContent = saved.dhbName || `Dashboard ${saved.dhbId}`;
      if (el.description) el.description.textContent = saved.dhbPrompt || "";
      if (window.updateAppBreadcrumb) window.updateAppBreadcrumb(saved.dhbName || `Dashboard ${saved.dhbId}`);

      const hasSavedDashboard = Boolean(saved.dashboard || saved.dashboardJson);
      const savedQueryResults = saved.queryResults || {};
      const hasSavedQueryData = Object.values(savedQueryResults).some(
        result => result && result.status === "SUCCESS"
      );
      const refreshStatus = document.getElementById("dashboard-refresh-status");
      if (el.refresh) el.refresh.classList.remove("hidden");

      if (hasSavedDashboard && hasSavedQueryData) {
        window.DashboardRenderer.render(
          el.detail,
          saved.dashboard || saved.dashboardJson,
          savedQueryResults
        );
        el.detail.querySelectorAll(".dashboard-component").forEach(card => card.classList.add("dashboard-widget-updating"));
      }
      el.loading.classList.add("hidden");
      el.progress.classList.remove("hidden");
      if (refreshStatus) refreshStatus.textContent = "Updating live HANA data...";

      const dashboard = await window.DashboardApi.refresh(
        activeWorkspace.userId,
        activeWorkspace.wsId,
        dashboardId,
        signal
      );
      if (signal.aborted) return;
      el.title.textContent = dashboard.dhbName || saved.dhbName || `Dashboard ${dashboard.dhbId}`;
      if (window.updateAppBreadcrumb) window.updateAppBreadcrumb(dashboard.dhbName || saved.dhbName || `Dashboard ${dashboard.dhbId}`);
      window.DashboardRenderer.render(
        el.detail,
        dashboard.dashboard || dashboard.dashboardJson,
        dashboard.queryResults || {}
      );
      el.progress.classList.add("is-complete");
      if (refreshStatus) refreshStatus.textContent = "Updated just now";
      setTimeout(() => {
        if (!signal.aborted) el.progress.classList.add("hidden");
      }, 700);
    } catch (error) {
      if (signal.aborted) return;
      el.progress.classList.add("hidden");
      if (el.detail.querySelector(".dashboard-skeleton")) {
        el.detail.innerHTML = "";
        el.title.textContent = "Dashboard unavailable";
      }
      if (error.name !== "AbortError") {
        el.detail.querySelectorAll(".dashboard-component").forEach(card => {
          card.classList.remove("dashboard-widget-updating");
          card.classList.add("dashboard-widget-error");
          if (!card.querySelector(".dashboard-widget-error-note")) {
            const note = document.createElement("div");
            note.className = "dashboard-widget-error-note";
            note.textContent = "Showing data from saved JSON";
            card.appendChild(note);
            const retry = document.createElement("button");
            retry.type = "button";
            retry.textContent = "Retry";
            retry.addEventListener("click", () => openDashboard(activeDashboardId, true));
            card.appendChild(retry);
          }
        });
        showError(el.error, error.message || "Could not refresh dashboard.");
      }
    } finally {
      if (!signal.aborted) el.loading.classList.add("hidden");
    }
  }

  function openCreateDashboardPanel() {
    if (!activeWorkspace || dashboardCreationInProgress) return;
    const panel = document.getElementById("dashboard-create-panel");
    const nameInput = document.getElementById("dhb-modal-name");
    const promptInput = document.getElementById("dhb-modal-prompt");
    const errEl = document.getElementById("dhb-modal-error");
    if (!panel || !nameInput || !promptInput) return;
    nameInput.value = "";
    promptInput.value = "";
    if (errEl) errEl.classList.add("hidden");
    panel.classList.remove("hidden");
    promptInput.focus();
  }

  function closeCreateDashboardPanel() {
    const panel = document.getElementById("dashboard-create-panel");
    if (panel) panel.classList.add("hidden");
  }

  async function submitCreateDashboard(name, requirement) {
    if (!activeWorkspace || dashboardCreationInProgress) return;
    dashboardListRequestToken++;
    dashboardCreationInProgress = true;
    closeCreateDashboardPanel();

    const el = elements();
    el.loading.textContent = "Generating dashboard...";
    el.loading.classList.remove("hidden");
    el.error.classList.add("hidden");
    el.create.disabled = true;
    el.list.classList.add("hidden");
    el.detail.classList.remove("hidden");
    el.detail.innerHTML = `<div class="dashboard-grid">${'<div class="dashboard-skeleton"></div>'.repeat(6)}</div>`;
    el.back.classList.remove("hidden");
    el.create.classList.add("hidden");
    el.title.textContent = name.trim() || "New dashboard";
    if (el.description) el.description.textContent = requirement.trim();

    try {
      const dashboard = await window.DashboardApi.create(
        activeWorkspace.userId,
        activeWorkspace.wsId,
        name.trim(),
        requirement.trim()
      );
      el.title.textContent = dashboard.dhbName || name.trim();
      if (el.description) el.description.textContent = requirement.trim();
      if (el.refresh) el.refresh.classList.remove("hidden");
      if (window.upsertWorkspaceDashboard) {
        window.upsertWorkspaceDashboard(activeWorkspace.wsId, dashboard);
      }
      if (window.refreshWorkspaceDashboards) {
        window.refreshWorkspaceDashboards(activeWorkspace.wsId);
      }
      try {
        const latest = await window.DashboardApi.list(
          activeWorkspace.userId,
          activeWorkspace.wsId
        );
        if (!latest || !Array.isArray(latest.dashboards)) {
          throw new Error("Unexpected dashboard response");
        }
        renderDashboardCards(latest.dashboards);
      } catch (error) {
        showError(el.error, `Dashboard was created, but its list could not be refreshed: ${error.message}`);
      }
      window.DashboardRenderer.render(
        el.detail,
        dashboard.dashboard,
        dashboard.queryResults || {}
      );
    } catch (error) {
      el.detail.innerHTML = "";
      showError(el.error, error.message || "Could not create dashboard.");
    } finally {
      el.loading.classList.add("hidden");
      el.create.disabled = false;
      dashboardCreationInProgress = false;
    }
  }

  window.DashboardManager = {
    open(userId, wsId, wsName) {
      activeWorkspace = { userId, wsId, wsName };
      const el = elements();
      if (el.workspacesScreen) el.workspacesScreen.classList.add("hidden");
      el.screen.classList.remove("hidden");
      el.chatContainer.classList.add("hidden");
      el.chatInput.classList.add("hidden");
      if (el.breadcrumb) el.breadcrumb.textContent = wsName || `Project ${wsId}`;
      el.list.classList.remove("hidden");
      loadList();
    },

    requestCreate() {
      openCreateDashboardPanel();
    },

    openDashboard(dashboardId) {
      openDashboard(dashboardId, false);
    },

    close() {
      dashboardListRequestToken++;
      closeCreateDashboardPanel();
      if (refreshController) {
        refreshController.abort();
        refreshController = null;
      }
      const el = elements();
      el.screen.classList.add("hidden");
      el.chatContainer.classList.remove("hidden");
      el.chatInput.classList.remove("hidden");
      activeDashboardId = null;
      window.activeDashboardId = null;
      if (window.updateAppBreadcrumb) window.updateAppBreadcrumb();
      window.DashboardCharts.disposeAll();
    }
  };

  document.addEventListener("DOMContentLoaded", () => {
    const create = document.getElementById("dashboard-create-btn");
    const back = document.getElementById("dashboard-back-btn");
    const refresh = document.getElementById("dashboard-refresh-btn");
    const modalForm = document.getElementById("dashboard-modal-form");
    const modalClose = document.getElementById("dhb-panel-close");
    const modalCancel = document.getElementById("dhb-modal-cancel");

    if (create) create.addEventListener("click", openCreateDashboardPanel);
    if (modalClose) modalClose.addEventListener("click", closeCreateDashboardPanel);
    if (modalCancel) modalCancel.addEventListener("click", closeCreateDashboardPanel);

    if (modalForm) {
      document.querySelectorAll("#dhb-preset-chips .modal-preset-chip").forEach(chip => {
        chip.addEventListener("click", () => {
          const nameInput = document.getElementById("dhb-modal-name");
          const promptInput = document.getElementById("dhb-modal-prompt");
          if (nameInput) nameInput.value = chip.getAttribute("data-name") || "";
          if (promptInput) promptInput.value = chip.getAttribute("data-prompt") || "";
        });
      });

      modalForm.addEventListener("submit", event => {
        event.preventDefault();
        const rawName = document.getElementById("dhb-modal-name")?.value || "";
        const requirement = (document.getElementById("dhb-modal-prompt")?.value || "").trim();
        const errEl = document.getElementById("dhb-modal-error");
        if (!requirement) {
          if (errEl) {
            errEl.textContent = "Please enter an analytical requirement.";
            errEl.classList.remove("hidden");
          }
          return;
        }
        const autoName = rawName.trim() || requirement
          .replace(/[^a-zA-Z0-9\s]/g, " ")
          .trim()
          .split(/\s+/)
          .slice(0, 4)
          .map(w => w.charAt(0).toUpperCase() + w.slice(1))
          .join(" ") || "AI Analytics Dashboard";
        submitCreateDashboard(autoName, requirement);
      });
    }

    if (refresh) refresh.addEventListener("click", () => {
      if (activeDashboardId) openDashboard(activeDashboardId, true);
    });
    if (back) back.addEventListener("click", () => {
      closeCreateDashboardPanel();
      if (refreshController) {
        refreshController.abort();
        refreshController = null;
      }
      const el = elements();
      if (el.refresh) el.refresh.classList.add("hidden");
      const progress = document.getElementById("dashboard-progress");
      if (progress) progress.classList.add("hidden");
      window.DashboardCharts.disposeAll();
      el.list.classList.remove("hidden");
      loadList();
    });
  });
})();
