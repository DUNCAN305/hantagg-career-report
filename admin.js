/* ==========================================================================
   Hanta.gg Operator Guidance Center — Controller (admin.js)
   Supports both Local Python Server (server.py) and Google Apps Script (Code.gs)
   Protected by Operator Password Authentication
   ========================================================================== */

(() => {
  "use strict";

  const SESSION_KEY = "hantagg_admin_pw_session";
  const API_BASE = ((window.HANTAGG_CONFIG && window.HANTAGG_CONFIG.API_BASE) || "").trim();
  const IS_GAS_MODE = Boolean(API_BASE);

  let adminPassword = sessionStorage.getItem(SESSION_KEY) || "";
  let applications = [];
  let config = {};
  let selectedId = null;
  let activeFilter = "ALL";
  let activeTemplate = "RECEIVED";
  let activeChannel = "email";

  const TEMPLATE_TO_NEXT_STATUS = {
    RECEIVED: "PAYMENT_PENDING",
    IN_ANALYSIS: "IN_ANALYSIS",
    REVISION_REQUESTED: "REVISION_REQUESTED",
    DELIVERED: "DELIVERED"
  };

  const TEMPLATE_STAGE_LABELS = {
    RECEIVED: "접수·입금 안내",
    IN_ANALYSIS: "H-INDEX v.5 분석 착수 안내",
    REVISION_REQUESTED: "서류 보완 요청",
    DELIVERED: "리포트 발송 완료 안내"
  };

  // Unified API Client (Local server.py OR Google Apps Script Web App)
  async function apiCall(action, payload = {}, localSpec = null) {
    let res;
    if (IS_GAS_MODE) {
      res = await fetch(API_BASE, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ action, adminPassword, ...payload })
      });
    } else {
      const spec = localSpec || { method: "GET", url: "/api/applications" };
      const headers = { "X-Admin-Password": adminPassword };
      const init = { method: spec.method, headers };
      if (spec.method !== "GET") {
        headers["Content-Type"] = "application/json";
        init.body = JSON.stringify({ ...payload, adminPassword });
      }
      res = await fetch(spec.url, init);
    }

    const data = await res.json().catch(() => ({}));
    if (res.status === 401 || data.unauthorized) {
      handleUnauthorized();
      throw new Error(data.error || "운영자 인증이 필요합니다.");
    }
    if (!res.ok || data.ok === false) {
      throw new Error(data.error || data.message || `HTTP ${res.status}`);
    }
    return data;
  }

  function showAuthGate(errorMsg = "") {
    document.getElementById("authGate").hidden = false;
    document.getElementById("adminMain").hidden = true;
    document.getElementById("exportCsvBtn").hidden = true;
    document.getElementById("openSettingsBtn").hidden = true;
    document.getElementById("logoutBtn").hidden = true;
    document.getElementById("authError").textContent = errorMsg;
  }

  function showDashboard() {
    document.getElementById("authGate").hidden = true;
    document.getElementById("adminMain").hidden = false;
    document.getElementById("exportCsvBtn").hidden = false;
    document.getElementById("openSettingsBtn").hidden = false;
    document.getElementById("logoutBtn").hidden = false;
    document.getElementById("authError").textContent = "";
  }

  function handleUnauthorized() {
    adminPassword = "";
    sessionStorage.removeItem(SESSION_KEY);
    showAuthGate("인증이 만료되었거나 비밀번호가 일치하지 않습니다.");
  }

  document.getElementById("adminLoginForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const pw = document.getElementById("adminPasswordInput").value;
    document.getElementById("authError").textContent = "";
    adminPassword = pw;
    try {
      await apiCall("login", { adminPassword: pw }, { method: "POST", url: "/api/admin/login" });
      sessionStorage.setItem(SESSION_KEY, pw);
      document.getElementById("adminPasswordInput").value = "";
      showDashboard();
      await loadAll();
    } catch (err) {
      adminPassword = "";
      sessionStorage.removeItem(SESSION_KEY);
      document.getElementById("authError").textContent = err.message || "비밀번호가 올바르지 않습니다.";
    }
  });

  document.getElementById("logoutBtn").addEventListener("click", () => {
    adminPassword = "";
    sessionStorage.removeItem(SESSION_KEY);
    showAuthGate("");
    showToast("로그아웃되었습니다.");
  });

  async function loadAll() {
    try {
      const [appsData, cfgData] = await Promise.all([
        apiCall("listApplications", {}, { method: "GET", url: "/api/applications" }),
        apiCall("getConfig", {}, { method: "GET", url: "/api/config" })
      ]);
      applications = appsData.applications || [];
      config = cfgData.config || cfgData || {};

      renderKpis();
      renderQueue();
      if (selectedId && applications.some((a) => a.id === selectedId)) {
        renderDetail(selectedId);
      } else if (applications.length > 0 && !selectedId) {
        selectApplication(applications[0].id);
      } else if (applications.length === 0) {
        selectedId = null;
        document.getElementById("detailEmpty").hidden = false;
        document.getElementById("detailContent").hidden = true;
      }
    } catch (err) {
      if (adminPassword) showToast(`불러오기 오류: ${err.message}`);
    }
  }

  function renderKpis() {
    const total = applications.length;
    const pending = applications.filter((a) => a.statusCode === "RECEIVED" || a.statusCode === "PAYMENT_PENDING").length;
    const analyzing = applications.filter((a) => a.statusCode === "IN_ANALYSIS" || a.statusCode === "REVISION_REQUESTED").length;
    const delivered = applications.filter((a) => a.statusCode === "DELIVERED" || a.statusCode === "COACHING_SCHEDULED").length;

    document.getElementById("kpiTotal").textContent = String(total);
    document.getElementById("kpiPending").textContent = String(pending);
    document.getElementById("kpiAnalyzing").textContent = String(analyzing);
    document.getElementById("kpiDelivered").textContent = String(delivered);

    const statusBits = [];
    if (IS_GAS_MODE) {
      statusBits.push("Google Sheets·Drive·Gmail 연동됨");
    } else {
      statusBits.push(config.smtpConfigured ? "SMTP 연동됨" : "로컬 모드 (메일앱/복사 사용)");
    }
    if (config.autoNotifyNtfy && config.ntfyTopic) statusBits.push("휴대폰 푸시(ntfy) ON");
    if (config.webhookUrl) statusBits.push("웹훅 연동됨");
    document.getElementById("kpiAutomationStatus").textContent = statusBits.join(" · ");
  }

  function getFilteredApps() {
    const q = (document.getElementById("queueSearch").value || "").trim().toLowerCase();
    return applications.filter((a) => {
      if (activeFilter === "NEW" && a.statusCode !== "RECEIVED" && a.statusCode !== "PAYMENT_PENDING") return false;
      if (activeFilter === "IN_ANALYSIS" && a.statusCode !== "IN_ANALYSIS" && a.statusCode !== "REVISION_REQUESTED") return false;
      if (activeFilter === "DELIVERED" && a.statusCode !== "DELIVERED" && a.statusCode !== "COACHING_SCHEDULED") return false;

      if (q) {
        const hay = `${a.id} ${a.name} ${a.email} ${a.targetRoleDetail} ${a.planLabel}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function renderQueue() {
    const listEl = document.getElementById("queueList");
    const filtered = getFilteredApps();

    if (!filtered.length) {
      listEl.innerHTML = `<div class="queue-empty">조건에 해당하는 신청 내역이 없습니다.<br/><a href="./#apply" style="text-decoration:underline; font-weight:700; color:#111;">신청 사이트에서 접수 화면 보기</a></div>`;
      return;
    }

    listEl.innerHTML = filtered
      .map((a) => {
        const badgeClass =
          a.statusCode === "DELIVERED" || a.statusCode === "COACHING_SCHEDULED"
            ? "is-done"
            : a.statusCode === "REVISION_REQUESTED"
            ? "is-warn"
            : "";
        return `
        <button type="button" class="queue-item ${a.id === selectedId ? "active" : ""}" data-select-id="${a.id}">
          <div class="qi-top">
            <span class="qi-id">${escapeHtml(a.id)}</span>
            <span class="qi-badge ${badgeClass}">${escapeHtml(a.status)}</span>
          </div>
          <div class="qi-name">${escapeHtml(a.name)} · ${escapeHtml(a.planPrice)}</div>
          <div class="qi-meta">${escapeHtml(a.track)} · ${escapeHtml(a.targetRoleDetail || a.primaryCluster || "-")}</div>
        </button>`;
      })
      .join("");

    listEl.querySelectorAll("[data-select-id]").forEach((btn) => {
      btn.addEventListener("click", () => selectApplication(btn.dataset.selectId));
    });
  }

  function selectApplication(id) {
    selectedId = id;
    renderQueue();
    renderDetail(id);
  }

  function getSelectedApp() {
    return applications.find((a) => a.id === selectedId) || null;
  }

  function formatDownloadHref(url) {
    if (!url) return "";
    if (url.startsWith("/api/files/")) {
      return `${url}?pw=${encodeURIComponent(adminPassword)}`;
    }
    return url;
  }

  function renderDetail(id) {
    const app = applications.find((a) => a.id === id);
    if (!app) return;

    document.getElementById("detailEmpty").hidden = true;
    document.getElementById("detailContent").hidden = false;

    document.getElementById("detId").textContent = app.id;
    document.getElementById("detStatusBadge").textContent = app.status;
    document.getElementById("detTime").textContent = `접수: ${app.submittedAt} · 발송예정: ${app.estimatedDelivery || "-"}`;
    document.getElementById("detName").textContent = app.name;
    document.getElementById("detPlan").textContent = `${app.planLabel} (${app.planPrice})`;
    document.getElementById("detContact").textContent = `${app.email} · ${app.phone}${app.cafeNickname ? ` · 카페: ${app.cafeNickname}` : ""}`;
    document.getElementById("statusSelect").value = app.statusCode || "RECEIVED";
    document.getElementById("operatorMemo").value = app.operatorMemo || "";

    const profileRows = [
      ["평가 트랙", `${app.track} 트랙`],
      ["희망 산업군", (app.industries || []).join(", ") || "-"],
      ["직무 클러스터", app.primaryCluster || "-"],
      ["세부 희망 직무", app.targetRoleDetail || "-"],
      ["목표 기업", (app.targetCompanies || []).join(", ") || "리포트 추천 희망"],
      ["주력 게임·전적", [app.mainGame, app.gameProfile].filter(Boolean).join(" / ") || "미기재"]
    ];
    document.getElementById("detProfileDl").innerHTML = profileRows
      .map(([k, v]) => `<div><dt>${k}</dt><dd>${escapeHtml(v)}</dd></div>`)
      .join("");

    const fileItems = [];
    const stored = app.storedFiles || {};
    if (stored.resumeUpload) {
      fileItems.push(`<a class="file-dl-link" href="${escapeHtml(formatDownloadHref(stored.resumeUpload))}" target="_blank" rel="noopener"><span>📄 이력서: ${escapeHtml(app.resumeFile)}</span><span>열기/다운로드 ↗</span></a>`);
    } else if (app.resumeFile) {
      fileItems.push(`<div class="file-dl-link"><span>📄 이력서: ${escapeHtml(app.resumeFile)}</span><span style="color:#767671;">메타데이터</span></div>`);
    }
    if (stored.portfolioUpload) {
      fileItems.push(`<a class="file-dl-link" href="${escapeHtml(formatDownloadHref(stored.portfolioUpload))}" target="_blank" rel="noopener"><span>📁 포트폴리오: ${escapeHtml(app.portfolioFile)}</span><span>열기/다운로드 ↗</span></a>`);
    } else if (app.portfolioFile) {
      fileItems.push(`<div class="file-dl-link"><span>📁 포트폴리오: ${escapeHtml(app.portfolioFile)}</span><span style="color:#767671;">메타데이터</span></div>`);
    }
    if (app.portfolioUrl) {
      fileItems.push(`<a class="file-dl-link" href="${escapeHtml(app.portfolioUrl)}" target="_blank" rel="noopener noreferrer"><span>🔗 첨부 링크: ${escapeHtml(app.portfolioUrl)}</span><span>열기 ↗</span></a>`);
    }
    document.getElementById("detFilesList").innerHTML = fileItems.length
      ? fileItems.join("")
      : `<div style="font-size:0.82rem; color:#767671;">첨부된 서류가 없습니다.</div>`;

    document.getElementById("detConcerns").innerHTML = app.concerns
      ? `<strong>고민 / 집중 점검 요청:</strong><br/>${escapeHtml(app.concerns)}`
      : `<strong>고민 / 집중 점검 요청:</strong> 별도 기재 없음`;

    if (app.statusCode === "DELIVERED" || app.statusCode === "COACHING_SCHEDULED") {
      activeTemplate = "DELIVERED";
    } else if (app.statusCode === "IN_ANALYSIS") {
      activeTemplate = "IN_ANALYSIS";
    } else if (app.statusCode === "REVISION_REQUESTED") {
      activeTemplate = "REVISION_REQUESTED";
    } else {
      activeTemplate = "RECEIVED";
    }
    syncTemplateTabs();
    populateComposer(app);
    renderNotificationLog(app);
  }

  function syncTemplateTabs() {
    document.querySelectorAll(".tpl-tab").forEach((t) => {
      t.classList.toggle("active", t.dataset.tpl === activeTemplate);
    });
    document.querySelectorAll(".ch-pill").forEach((p) => {
      p.classList.toggle("active", p.dataset.channel === activeChannel);
    });
    document.getElementById("subjectGroup").hidden = activeChannel !== "email";
  }

  function populateComposer(app) {
    if (!app || !app.templates) return;
    const tpl = app.templates[activeTemplate] || app.templates.RECEIVED;
    document.getElementById("msgSubject").value = tpl.subject || "";
    document.getElementById("msgBody").value = activeChannel === "email" ? tpl.emailBody : tpl.kakaoBody;

    const hint = document.getElementById("smtpHintText");
    if (IS_GAS_MODE) {
      hint.textContent = `Google Apps Script(Gmail) 연동 완료 — '이메일 자동 발송' 클릭 시 hantaggesports@gmail.com에서 ${app.email}로 즉시 발송됩니다.`;
    } else if (config.smtpConfigured) {
      hint.textContent = `SMTP(${config.smtpUser}) 연동 완료 — '이메일 자동 발송' 클릭 시 ${app.email}로 즉시 발송됩니다.`;
    } else {
      hint.textContent = `※ Apps Script 배포 또는 [알림·계좌 설정]에 Gmail 앱 비밀번호를 등록하면 원클릭 자동 발송됩니다. 설정 전에도 '메일 앱으로 열기'·'안내문 복사'로 바로 안내할 수 있습니다.`;
    }
  }

  function renderNotificationLog(app) {
    const logEl = document.getElementById("notificationLog");
    const logs = app.notifications || [];
    if (!logs.length) {
      logEl.innerHTML = `<div style="font-size:0.82rem; color:#767671; padding:12px 0;">아직 발송된 안내 이력이 없습니다. 위에서 첫 안내를 발송해 보세요.</div>`;
      return;
    }
    logEl.innerHTML = logs
      .map(
        (n) => `
      <div class="log-item">
        <div class="log-item-top">
          <span>${escapeHtml(n.stage)} · ${escapeHtml(n.channel)}</span>
          <span class="log-item-time">${escapeHtml(n.sentAt)}</span>
        </div>
        <div style="color:#4a4a47;">${escapeHtml(n.result || n.preview || "")}</div>
      </div>`
      )
      .join("");
  }

  document.querySelectorAll(".q-filter").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".q-filter").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeFilter = btn.dataset.filter;
      renderQueue();
    });
  });

  document.getElementById("queueSearch").addEventListener("input", renderQueue);
  document.getElementById("refreshBtn").addEventListener("click", () => {
    loadAll();
    showToast("최신 신청 목록을 불러왔습니다.");
  });

  document.querySelectorAll(".tpl-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeTemplate = btn.dataset.tpl;
      syncTemplateTabs();
      populateComposer(getSelectedApp());
    });
  });

  document.querySelectorAll(".ch-pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeChannel = btn.dataset.channel;
      syncTemplateTabs();
      populateComposer(getSelectedApp());
    });
  });

  document.getElementById("statusSelect").addEventListener("change", async (e) => {
    const app = getSelectedApp();
    if (!app) return;
    try {
      const res = await apiCall(
        "updateApplication",
        { id: app.id, statusCode: e.target.value },
        { method: "PATCH", url: `/api/applications/${app.id}` }
      );
      replaceAppInState(res.application);
      showToast(`진행 단계가 '${res.application.status}'(으)로 변경되었습니다.`);
    } catch (err) {
      showToast(err.message);
    }
  });

  document.getElementById("saveMemoBtn").addEventListener("click", async () => {
    const app = getSelectedApp();
    if (!app) return;
    try {
      const res = await apiCall(
        "updateApplication",
        { id: app.id, operatorMemo: document.getElementById("operatorMemo").value },
        { method: "PATCH", url: `/api/applications/${app.id}` }
      );
      replaceAppInState(res.application);
      showToast("운영자 메모가 저장되었습니다.");
    } catch (err) {
      showToast(err.message);
    }
  });

  async function dispatchNotice(channel) {
    const app = getSelectedApp();
    if (!app) return;
    const subject = document.getElementById("msgSubject").value.trim();
    const message = document.getElementById("msgBody").value.trim();
    const syncStatus = document.getElementById("syncStatusOnSend").checked;
    const nextStatus = syncStatus ? TEMPLATE_TO_NEXT_STATUS[activeTemplate] : null;

    if (channel === "kakao") {
      try {
        await navigator.clipboard.writeText(message);
      } catch {
        // Ignore clipboard denial
      }
    }

    if (channel === "mailto") {
      const mailtoUrl = `mailto:${encodeURIComponent(app.email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
      window.open(mailtoUrl, "_blank");
    }

    try {
      const res = await apiCall(
        "notifyApplicant",
        {
          id: app.id,
          channel,
          stage: TEMPLATE_STAGE_LABELS[activeTemplate] || "진행 안내",
          subject,
          message,
          nextStatus
        },
        { method: "POST", url: `/api/applications/${app.id}/notify` }
      );
      replaceAppInState(res.application);
      if (channel === "kakao") {
        showToast("카카오톡·문자 안내문이 클립보드에 복사되고 발송 이력에 기록되었습니다.");
      } else {
        showToast(res.message);
      }
    } catch (err) {
      showToast(err.message);
      if (channel === "smtp" && !IS_GAS_MODE && !config.smtpConfigured) {
        openSettingsModal();
      }
    }
  }

  document.getElementById("sendSmtpBtn").addEventListener("click", () => dispatchNotice("smtp"));
  document.getElementById("openMailtoBtn").addEventListener("click", () => dispatchNotice("mailto"));
  document.getElementById("copyKakaoBtn").addEventListener("click", () => dispatchNotice("kakao"));

  function replaceAppInState(updated) {
    const idx = applications.findIndex((a) => a.id === updated.id);
    if (idx !== -1) applications[idx] = updated;
    renderKpis();
    renderQueue();
    renderDetail(updated.id);
  }

  // Settings Modal
  const settingsModal = document.getElementById("settingsModal");

  function openSettingsModal() {
    document.getElementById("cfgBankName").value = config.bankName || "카카오뱅크";
    document.getElementById("cfgBankAccount").value = config.bankAccount || "3333-31-5173303";
    document.getElementById("cfgBankHolder").value = config.bankHolder || "안의찬(한타지지)";
    document.getElementById("cfgContactEmail").value = config.contactEmail || "hantaggesports@gmail.com";
    document.getElementById("cfgKakaoUrl").value = config.kakaoChannelUrl || "";
    document.getElementById("cfgBookingUrl").value = config.bookingUrl || "";
    document.getElementById("cfgNtfyTopic").value = config.ntfyTopic || "hantagg-career-2612-x8k4";
    document.getElementById("cfgAutoNtfy").checked = config.autoNotifyNtfy !== false;
    document.getElementById("cfgWebhookUrl").value = config.webhookUrl || "";
    document.getElementById("cfgAutoWebhook").checked = Boolean(config.autoNotifyWebhook);
    document.getElementById("cfgSmtpHost").value = config.smtpHost || "smtp.gmail.com";
    document.getElementById("cfgSmtpPort").value = config.smtpPort || 587;
    document.getElementById("cfgSmtpUser").value = config.smtpUser || "";
    document.getElementById("cfgSmtpPass").value = config.smtpPass || "";
    document.getElementById("cfgAdminNotifyEmail").value = config.adminNotifyEmail || "hantaggesports@gmail.com";
    document.getElementById("cfgAutoEmail").checked = Boolean(config.autoSendEmail);
    document.getElementById("cfgNewAdminPassword").value = "";
    settingsModal.hidden = false;
  }

  function closeSettingsModal() {
    settingsModal.hidden = true;
  }

  document.getElementById("openSettingsBtn").addEventListener("click", openSettingsModal);
  document.getElementById("closeSettingsBtn").addEventListener("click", closeSettingsModal);
  document.getElementById("cancelSettingsBtn").addEventListener("click", closeSettingsModal);
  settingsModal.addEventListener("click", (e) => {
    if (e.target === settingsModal) closeSettingsModal();
  });

  document.getElementById("settingsForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const cfgPayload = {
      bankName: document.getElementById("cfgBankName").value.trim(),
      bankAccount: document.getElementById("cfgBankAccount").value.trim(),
      bankHolder: document.getElementById("cfgBankHolder").value.trim(),
      contactEmail: document.getElementById("cfgContactEmail").value.trim(),
      kakaoChannelUrl: document.getElementById("cfgKakaoUrl").value.trim(),
      bookingUrl: document.getElementById("cfgBookingUrl").value.trim(),
      ntfyTopic: document.getElementById("cfgNtfyTopic").value.trim(),
      autoNotifyNtfy: document.getElementById("cfgAutoNtfy").checked,
      webhookUrl: document.getElementById("cfgWebhookUrl").value.trim(),
      autoNotifyWebhook: document.getElementById("cfgAutoWebhook").checked,
      smtpHost: document.getElementById("cfgSmtpHost").value.trim(),
      smtpPort: Number(document.getElementById("cfgSmtpPort").value) || 587,
      smtpUser: document.getElementById("cfgSmtpUser").value.trim(),
      smtpPass: document.getElementById("cfgSmtpPass").value.trim(),
      adminNotifyEmail: document.getElementById("cfgAdminNotifyEmail").value.trim(),
      autoSendEmail: document.getElementById("cfgAutoEmail").checked
    };
    try {
      const res = await apiCall(
        "saveConfig",
        IS_GAS_MODE ? { config: cfgPayload } : cfgPayload,
        { method: "PUT", url: "/api/config" }
      );
      config = res.config || cfgPayload;
      closeSettingsModal();
      await loadAll();
      showToast("안내·알림 설정이 저장되었습니다.");
    } catch (err) {
      showToast(`저장 실패: ${err.message}`);
    }
  });

  document.getElementById("changePasswordBtn").addEventListener("click", async () => {
    const newPassword = document.getElementById("cfgNewAdminPassword").value.trim();
    if (newPassword.length < 6) {
      showToast("새 비밀번호는 6자 이상으로 입력해 주세요.");
      return;
    }
    try {
      const res = await apiCall(
        "changePassword",
        { newPassword },
        { method: "POST", url: "/api/admin/change-password" }
      );
      adminPassword = newPassword;
      sessionStorage.setItem(SESSION_KEY, newPassword);
      document.getElementById("cfgNewAdminPassword").value = "";
      showToast(res.message || "운영자 비밀번호가 변경되었습니다.");
    } catch (err) {
      showToast(err.message);
    }
  });

  document.getElementById("testNtfyBtn").addEventListener("click", async () => {
    const ntfyTopic = document.getElementById("cfgNtfyTopic").value.trim();
    if (!ntfyTopic) {
      showToast("먼저 ntfy 토픽 이름을 입력해 주세요.");
      return;
    }
    try {
      const res = await apiCall(
        "testNtfy",
        { ntfyTopic },
        { method: "POST", url: "/api/config/test-ntfy" }
      );
      showToast(res.message);
    } catch (err) {
      showToast(err.message);
    }
  });

  document.getElementById("testWebhookBtn").addEventListener("click", async () => {
    const webhookUrl = document.getElementById("cfgWebhookUrl").value.trim();
    if (!webhookUrl) {
      showToast("먼저 Discord 또는 Slack Webhook URL을 입력해 주세요.");
      return;
    }
    try {
      const res = await apiCall(
        "testWebhook",
        { webhookUrl },
        { method: "POST", url: "/api/config/test-webhook" }
      );
      showToast(res.message);
    } catch (err) {
      showToast(err.message);
    }
  });

  document.getElementById("exportCsvBtn").addEventListener("click", () => {
    if (!applications.length) {
      showToast("내보낼 신청 내역이 없습니다.");
      return;
    }
    const headers = ["접수번호", "상태", "접수일시", "발송예정일", "플랜", "금액", "성함", "이메일", "연락처", "트랙", "희망산업군", "직무클러스터", "세부직무", "목표기업", "이력서", "운영자메모"];
    const rows = [
      headers.join(","),
      ...applications.map((r) =>
        [
          r.id, r.status, r.submittedAt, r.estimatedDelivery, r.planLabel, r.planPrice,
          r.name, r.email, r.phone, r.track, (r.industries || []).join(" / "),
          r.primaryCluster, r.targetRoleDetail, (r.targetCompanies || []).join(" / "),
          r.resumeFile, r.operatorMemo
        ]
          .map((v) => `"${String(v || "").replace(/"/g, '""')}"`)
          .join(",")
      )
    ];
    const blob = new Blob(["\uFEFF" + rows.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "hantagg_career_report_applications.csv";
    a.click();
    URL.revokeObjectURL(url);
    showToast("전체 신청 내역을 CSV로 내보냈습니다.");
  });

  let toastTimer = null;
  function showToast(msg) {
    const toast = document.getElementById("toast");
    toast.textContent = msg;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 3400);
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  // Boot: Check saved session or show Login Gate
  if (adminPassword) {
    apiCall("login", { adminPassword }, { method: "POST", url: "/api/admin/login" })
      .then(() => {
        showDashboard();
        return loadAll();
      })
      .catch(() => showAuthGate(""));
  } else {
    showAuthGate("");
  }
})();
