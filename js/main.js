/* RutaAccesible - prototipo front-end (HTML + CSS + JavaScript).
 * Todo se guarda en localStorage del navegador; no hay backend, GPS ni cartografía real.
 * Las cuentas, votos y denuncias son simulados para poder demostrar los criterios de aceptación. */
(function () {
  "use strict";

  /* ---------- utilidades ---------- */
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const DAY = 86400000;
  const M_PER_PCT = 12; // 1 % del ancho del mapa esquemático ≈ 12 m
  const DATA_VERSION = "3";
  const clampN = (v, a, b) => Math.min(b, Math.max(a, v));
  const norm = (s) =>
    String(s || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .trim();
  const esc = (s) =>
    String(s == null ? "" : s).replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
  const fmtDate = (ts) =>
    new Date(ts).toLocaleString("es-PE", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  const fmtDist = (m) =>
    m < 1000
      ? Math.max(10, Math.round(m / 10) * 10) + " m"
      : (m / 1000).toFixed(1) + " km";
  const hash = (str) => {
    let h = 0;
    for (const ch of String(str)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    return h;
  };
  const ls = {
    get(k, def) {
      try {
        const v = localStorage.getItem(k);
        return v === null ? def : JSON.parse(v);
      } catch (e) {
        return def;
      }
    },
    set(k, v) {
      try {
        localStorage.setItem(k, JSON.stringify(v));
        return true;
      } catch (e) {
        return false;
      }
    },
    raw(k) {
      try {
        return localStorage.getItem(k);
      } catch (e) {
        return null;
      }
    },
    setRaw(k, v) {
      try {
        localStorage.setItem(k, v);
      } catch (e) {
        /* sin almacenamiento */
      }
    },
    del(k) {
      try {
        localStorage.removeItem(k);
      } catch (e) {
        /* sin almacenamiento */
      }
    },
  };
  function toast(message) {
    const t = $("#toast");
    t.textContent = message;
    t.classList.add("show");
    clearTimeout(window.toastTimer);
    window.toastTimer = setTimeout(() => t.classList.remove("show"), 3200);
  }

  /* ---------- categorías e iconos (HU-41: icono + etiqueta de texto) ---------- */
  const CAT = {
    "Rampa bloqueada": { icon: "♿" },
    "Vehículo bloqueando rampa": { icon: "⊘" },
    "Vereda deteriorada": { icon: "▲" },
    "Cruce de riesgo": { icon: "!" },
    "Piso irregular": { icon: "▦" },
    "Otro obstáculo": { icon: "●" },
  };
  const iconOf = (r) => (CAT[r.category] || CAT["Otro obstáculo"]).icon;
  const levelOf = (cat) => (cat === "Cruce de riesgo" ? "red" : "orange");

  /* ---------- datos ---------- */
  function seedReports() {
    const now = Date.now();
    return [
      {
        id: 1,
        category: "Rampa bloqueada",
        title: "Rampa de acceso",
        location: "Av. del Parque 320",
        description:
          "La rampa de acceso se encuentra despejada y permite el paso. Se mantiene como referencia de tramo accesible.",
        status: "Activo",
        confirmations: 8,
        level: "green",
        date: "Hoy, 09:40",
        createdAt: now - 3 * DAY,
        updatedAt: now - 3 * DAY,
        mine: false,
        x: 18,
        y: 25,
      },
      {
        id: 2,
        category: "Cruce de riesgo",
        title: "Semáforo con posible falla",
        location: "Calle Unión 210",
        description:
          "Se reportó un cruce que requiere precaución por el funcionamiento irregular del semáforo.",
        status: "Activo",
        confirmations: 3,
        level: "red",
        date: "Hace 35 días",
        createdAt: now - 35 * DAY,
        updatedAt: now - 35 * DAY,
        mine: false,
        x: 76,
        y: 20,
      },
      {
        id: 3,
        category: "Vereda deteriorada",
        title: "Hueco profundo en vereda",
        location: "Av. del Parque 320",
        description:
          "Hay un hueco profundo junto al borde de la vereda, cerca de la entrada del edificio. Puede dificultar el paso.",
        status: "Activo",
        confirmations: 5,
        level: "orange",
        date: "Ayer, 16:30",
        createdAt: now - DAY,
        updatedAt: now - DAY,
        mine: true,
        x: 48,
        y: 67,
      },
      {
        id: 4,
        category: "Piso irregular",
        title: "Piso irregular",
        location: "Calle Unión 200",
        description:
          "Tramo con superficie irregular. Se recomienda avanzar con precaución.",
        status: "Resuelto",
        confirmations: 4,
        level: "orange",
        date: "Hace 2 días",
        createdAt: now - 2 * DAY,
        updatedAt: now - 2 * DAY,
        mine: true,
        x: 22,
        y: 80,
        resolutionLog: [
          { user: "Alex Ríos", at: now - 30 * 3600000 },
          { user: "Usuario simulado 2", at: now - 28 * 3600000 },
          { user: "Usuario simulado 3", at: now - 26 * 3600000 },
        ],
        resolvedAt: now - 26 * 3600000,
      },
      {
        id: 5,
        category: "Cruce de riesgo",
        title: "Falta de señal peatonal",
        location: "Calle Unión 210",
        description:
          "No hay señal ni marcas visibles para cruzar con seguridad en este cruce.",
        status: "Activo",
        confirmations: 2,
        level: "red",
        date: "Hace 4 días",
        createdAt: now - 4 * DAY,
        updatedAt: now - 4 * DAY,
        mine: true,
        x: 77,
        y: 22,
      },
      {
        id: 6,
        category: "Cruce de riesgo",
        title: "Vehículos no respetan el paso",
        location: "Calle Unión 210",
        description:
          "Los vehículos no se detienen para el paso peatonal, especialmente en hora punta.",
        status: "Activo",
        confirmations: 1,
        level: "red",
        date: "Hace 2 días",
        createdAt: now - 2 * DAY,
        updatedAt: now - 2 * DAY,
        mine: false,
        x: 75,
        y: 21,
      },
    ];
  }
  if (ls.raw("ra_data_version") !== DATA_VERSION) {
    ls.del("ra_reports");
    ls.del("ra_confirmations");
    ls.setRaw("ra_data_version", DATA_VERSION);
  }
  let reports = ls.get("ra_reports", null);
  if (!Array.isArray(reports)) reports = seedReports();
  let savedRoutes = ls.get("ra_routes", []);
  let currentStatus = "Todos";
  let listMode = false;
  let pendingPhoto = null;
  let accounts = ls.get("ra_accounts", null);
  if (!accounts) {
    accounts = { "alex.rios@ejemplo.com": { password: "Demo2026" } };
    ls.set("ra_accounts", accounts);
  }
  const user = { x: 52, y: 48 }; // ubicación referencial del usuario en el mapa
  const userName = () => ls.raw("ra_profile_name") || "Alex Ríos";
  const stamp = (r) => r.updatedAt || r.createdAt || Date.now();
  function persist() {
    const ok =
      ls.set("ra_reports", reports) && ls.set("ra_routes", savedRoutes);
    if (!ok)
      toast("No se pudo guardar: el almacenamiento del navegador está lleno.");
  }
  const distanceM = (r) => Math.hypot(r.x - user.x, r.y - user.y) * M_PER_PCT;
  const crossKey = (r) => norm(r.location);
  const crossGroup = (r) =>
    reports.filter(
      (x) =>
        x.status === "Activo" &&
        x.category === "Cruce de riesgo" &&
        crossKey(x) === crossKey(r),
    );

  /* ---------- navegación ---------- */
  function navigate(view) {
    $$(".view").forEach((v) =>
      v.classList.toggle("active", v.id === `view-${view}`),
    );
    $$("[data-view]").forEach((b) =>
      b.classList.toggle("active", b.dataset.view === view),
    );
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (view === "my-reports") renderMyReports();
    if (view === "routes") renderSavedRoutes();
    if (view === "explore")
      requestAnimationFrame(() => {
        if (!mapFitted) fitMap();
        else applyView();
      });
  }
  $$("[data-view]").forEach((b) =>
    b.addEventListener("click", () => navigate(b.dataset.view)),
  );

  /* ---------- mapa esquemático: zoom, desplazamiento y centrado (HU-07) ---------- */
  const canvas = $("#mapCanvas"),
    world = $("#mapWorld");
  const view = { s: 1.5, tx: 0, ty: 0 };
  let mapFitted = false;
  function updateScale() {
    const w = canvas.clientWidth || 700;
    const px100 = ((100 / M_PER_PCT) * w * view.s) / 100;
    let meters = 100;
    for (const m of [20, 50, 100, 200, 500]) {
      meters = m;
      if ((px100 * m) / 100 >= 40) break;
    }
    $("#scaleBar").style.width = Math.round((px100 * meters) / 100) + "px";
    $("#scaleLabel").textContent = meters + " m";
  }
  function applyView() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    view.s = clampN(view.s, 1, 3);
    view.tx = clampN(view.tx, w - w * view.s, 0);
    view.ty = clampN(view.ty, h - h * view.s, 0);
    world.style.transform = `translate(${view.tx}px,${view.ty}px) scale(${view.s})`;
    world.style.setProperty("--inv", (1 / view.s).toFixed(3));
    updateScale();
  }
  function centerOn(pt, s) {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (s) view.s = s;
    view.tx = w / 2 - (view.s * w * pt.x) / 100;
    view.ty = h / 2 - (view.s * h * pt.y) / 100;
    applyView();
  }
  function fitMap() {
    if (!canvas.clientWidth) return;
    mapFitted = true;
    centerOn(user, 1.5);
  }
  function zoomAt(factor, cx, cy) {
    const old = view.s,
      ns = clampN(old * factor, 1, 3);
    const wx = (cx - view.tx) / old,
      wy = (cy - view.ty) / old;
    view.s = ns;
    view.tx = cx - wx * ns;
    view.ty = cy - wy * ns;
    applyView();
  }
  function moveUser(pos) {
    user.x = clampN(pos.x, 4, 96);
    user.y = clampN(pos.y, 4, 96);
    const ym = $("#youMarker");
    ym.style.left = user.x + "%";
    ym.style.top = user.y + "%";
    centerOn(user);
    renderReports();
  }
  let drag = null;
  canvas.addEventListener("pointerdown", (e) => {
    if (e.target.closest(".map-marker, button")) return;
    drag = { x: e.clientX, y: e.clientY, tx: view.tx, ty: view.ty };
    canvas.setPointerCapture(e.pointerId);
    canvas.classList.add("dragging");
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!drag) return;
    view.tx = drag.tx + e.clientX - drag.x;
    view.ty = drag.ty + e.clientY - drag.y;
    applyView();
  });
  const endDrag = () => {
    drag = null;
    canvas.classList.remove("dragging");
  };
  canvas.addEventListener("pointerup", endDrag);
  canvas.addEventListener("pointercancel", endDrag);
  canvas.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      const r = canvas.getBoundingClientRect();
      zoomAt(
        e.deltaY < 0 ? 1.2 : 1 / 1.2,
        e.clientX - r.left,
        e.clientY - r.top,
      );
    },
    { passive: false },
  );
  canvas.addEventListener("keydown", (e) => {
    if (e.target !== canvas) return;
    const step = 50,
      k = e.key;
    if (k === "ArrowLeft") view.tx += step;
    else if (k === "ArrowRight") view.tx -= step;
    else if (k === "ArrowUp") view.ty += step;
    else if (k === "ArrowDown") view.ty -= step;
    else if (k === "+" || k === "=")
      zoomAt(1.2, canvas.clientWidth / 2, canvas.clientHeight / 2);
    else if (k === "-")
      zoomAt(1 / 1.2, canvas.clientWidth / 2, canvas.clientHeight / 2);
    else return;
    e.preventDefault();
    applyView();
  });
  $("#zoomIn").onclick = () =>
    zoomAt(1.25, canvas.clientWidth / 2, canvas.clientHeight / 2);
  $("#zoomOut").onclick = () =>
    zoomAt(1 / 1.25, canvas.clientWidth / 2, canvas.clientHeight / 2);
  $("#recenterButton").onclick = () => {
    centerOn(user, 1.5);
    toast("Mapa centrado en tu ubicación referencial.");
  };
  window.addEventListener("resize", () => {
    if (canvas.clientWidth) applyView();
  });

  /* ---------- lista de reportes, filtros y marcadores ---------- */
  function reportAge(r) {
    const days = Math.floor((Date.now() - stamp(r)) / DAY);
    return days > 30
      ? `Posiblemente desactualizado · ${days} días sin actualizar`
      : `Actualizado hace ${days === 0 ? "menos de 1 día" : days === 1 ? "1 día" : days + " días"}`;
  }
  const isStale = (r) => Date.now() - stamp(r) > 30 * DAY;
  function visibleReports() {
    const selected = $$(".type-filter:checked").map((x) => x.value);
    const q = $("#searchInput").value.trim().toLowerCase();
    const list = reports.filter(
      (r) =>
        r.status === "Activo" &&
        (!selected.length || selected.includes(r.category)) &&
        (!q ||
          `${r.title} ${r.location} ${r.description} ${r.category}`
            .toLowerCase()
            .includes(q)),
    );
    const sort = $("#sortReports").value;
    if (sort === "confirmed")
      list.sort((a, b) => b.confirmations - a.confirmations);
    else if (sort === "recent") list.sort((a, b) => stamp(b) - stamp(a));
    else list.sort((a, b) => distanceM(a) - distanceM(b)); // más cercano → más lejano
    return list;
  }
  function reportMarkup(r) {
    const n = r.category === "Cruce de riesgo" ? crossGroup(r).length : 0;
    const extra =
      (n >= 3
        ? `<span class="cluster-tag">Cruce de riesgo vial · ${n} reportes</span>`
        : "") +
      (r.temporary
        ? `<span class="temp-pill">Temporal · despeje estimado ~${r.clearMinutes} min</span>`
        : "");
    return `<article class="report-item" tabindex="0" data-open-report="${r.id}"><span class="report-icon ${r.level}" aria-hidden="true">${iconOf(r)}</span><span><b>${esc(r.title)}</b><small>${esc(r.category)} · ${esc(r.location)}</small><small>${r.confirmations} confirmaciones · a ${fmtDist(distanceM(r))}</small><small class="report-age ${isStale(r) ? "stale" : ""}">${esc(reportAge(r))}</small>${extra}</span><span class="status-pill ${r.status === "Resuelto" ? "resolved" : ""}">${esc(r.status)}</span></article>`;
  }
  function renderMarkers(list) {
    const seen = new Set();
    let html = "";
    list.forEach((r) => {
      let n = 1;
      if (r.category === "Cruce de riesgo") {
        const k = crossKey(r);
        if (seen.has(k)) return;
        seen.add(k);
        n = crossGroup(r).length;
      }
      const label =
        `${r.category}: ${r.title}, ${r.location}` +
        (n > 1 ? `, ${n} reportes en este cruce` : "");
      html += `<div class="map-marker marker-${r.level} ${n >= 3 ? "marker-cluster" : ""}" style="left:${r.x}%;top:${r.y}%" data-report="${r.id}" tabindex="0" role="button" aria-label="${esc(label)}" title="${esc(r.category)}"><span>${iconOf(r)}</span>${n > 1 ? `<em class="marker-badge" aria-hidden="true">${n}</em>` : ""}</div>`;
      if (n >= 3)
        html += `<span class="cluster-label" style="left:${r.x}%;top:${r.y}%">Cruce de riesgo · ${n} reportes</span>`;
    });
    $("#markerLayer").innerHTML = html;
  }
  function renderReports() {
    const list = visibleReports();
    $("#reportList").innerHTML = list.length
      ? list.map(reportMarkup).join("")
      : '<p class="muted">No se encontraron reportes con esos filtros.</p>';
    $("#resultsCount").textContent = `${list.length} reportes visibles`;
    $("#filterCount").textContent = $$(".type-filter:checked").length;
    renderMarkers(list);
  }
  $("#markerLayer").addEventListener("click", (e) => {
    const m = e.target.closest("[data-report]");
    if (m) showReport(m.dataset.report);
  });
  $("#markerLayer").addEventListener("keydown", (e) => {
    const m = e.target.closest("[data-report]");
    if (m && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      showReport(m.dataset.report);
    }
  });
  $("#reportList").addEventListener("click", (e) => {
    const i = e.target.closest("[data-open-report]");
    if (i) showReport(i.dataset.openReport);
  });
  $("#reportList").addEventListener("keydown", (e) => {
    const i = e.target.closest("[data-open-report]");
    if (i && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      showReport(i.dataset.openReport);
    }
  });
  $("#filterButton").onclick = () =>
    $("#filterPopover").classList.toggle("hidden");
  $("#clearFilters").onclick = () => {
    $$(".type-filter").forEach((x) => (x.checked = false));
    ls.set("ra_filters", []);
    renderReports();
  };
  const savedFilters = ls.get("ra_filters", []);
  $$(".type-filter").forEach((x) => {
    x.checked = savedFilters.includes(x.value);
    x.addEventListener("change", () => {
      ls.set(
        "ra_filters",
        $$(".type-filter:checked").map((f) => f.value),
      );
      renderReports();
    });
  });
  $("#searchInput").addEventListener("input", renderReports);
  $("#sortReports").addEventListener("change", renderReports);
  $("#showAllReports").onclick = () => {
    $$(".type-filter").forEach((x) => (x.checked = false));
    ls.set("ra_filters", []);
    $("#searchInput").value = "";
    renderReports();
    toast("Se muestran todos los reportes.");
  };
  $("#viewToggle").onclick = () => {
    listMode = !listMode;
    $(".explore-grid").classList.toggle("list-mode", listMode);
    $("#viewToggle").textContent = listMode
      ? "⌖ Ver como mapa"
      : "☷ Ver como lista";
    $("#viewToggle").setAttribute("aria-pressed", String(listMode));
    if (!listMode) requestAnimationFrame(applyView);
  };
  function refreshAll() {
    renderReports();
    renderMyReports();
    renderNearbyNotice();
  }

  /* ---------- aviso a usuarios cercanos por vehículo en rampa (HU-14) ---------- */
  let noticeDismissed = null;
  function renderNearbyNotice() {
    const box = $("#nearbyNotice");
    const r = reports
      .filter(
        (x) =>
          x.status === "Activo" &&
          x.category === "Vehículo bloqueando rampa" &&
          x.temporary,
      )
      .sort((a, b) => b.createdAt - a.createdAt)[0];
    if (!r || noticeDismissed === r.id) {
      box.classList.add("hidden");
      box.innerHTML = "";
      return;
    }
    box.classList.remove("hidden");
    box.innerHTML = `<span><b>Aviso a usuarios cercanos:</b> vehículo bloqueando una rampa en ${esc(r.location)} (a ${fmtDist(distanceM(r))}). Bloqueo temporal; despeje estimado en ~${r.clearMinutes} min desde su reporte.</span><button class="alert-close" aria-label="Cerrar aviso">×</button>`;
    box.querySelector("button").onclick = () => {
      noticeDismissed = r.id;
      box.classList.add("hidden");
    };
  }

  /* ---------- detalle de un reporte (HU-09, 12, 19, 20, 22, 23) ---------- */
  function addResolveVote(r) {
    r.resolutionLog = r.resolutionLog || [];
    const n = r.resolutionLog.length;
    r.resolutionLog.push({
      user: n === 0 ? userName() : `Usuario simulado ${n + 1}`,
      at: Date.now(),
    });
    if (r.resolutionLog.length >= 3) {
      r.status = "Resuelto";
      r.resolvedAt = Date.now();
    }
    persist();
    refreshAll();
    return r.status === "Resuelto";
  }
  function showReport(id) {
    const r = reports.find((x) => x.id === Number(id));
    if (!r) return;
    const dlg = $("#detailDialog"),
      active = r.status === "Activo";
    const group = r.category === "Cruce de riesgo" ? crossGroup(r) : [];
    const logs =
      (r.resolutionLog && r.resolutionLog.length
        ? `<p><b>Marcas de resuelto (${r.resolutionLog.length}/3):</b></p><ul class="log-list">${r.resolutionLog.map((v) => `<li>${esc(v.user)} · ${esc(fmtDate(v.at))}</li>`).join("")}</ul>`
        : "") +
      (r.flags && r.flags.length
        ? `<p><b>Denuncias (${r.flags.length}/3):</b></p><ul class="log-list">${r.flags.map((v) => `<li>${esc(v.reason)} · ${esc(v.user)} · ${esc(fmtDate(v.at))}</li>`).join("")}</ul>`
        : "");
    $("#detailContent").innerHTML =
      `<p class="eyebrow">DETALLE DEL REPORTE</p><h2>${esc(r.title)}</h2>
    <div class="detail-meta"><span class="status-pill ${r.status === "Resuelto" ? "resolved" : ""}">${esc(r.status)}</span><span class="status-pill"><span aria-hidden="true">${iconOf(r)}</span> ${esc(r.category)}</span><span class="status-pill">${r.confirmations} confirmaciones</span>${r.confirmations >= 5 ? '<span class="status-pill resolved">Alta confiabilidad comunitaria</span>' : ""}${r.temporary ? `<span class="status-pill">Temporal · ~${r.clearMinutes} min</span>` : ""}</div>
    <div class="photo-box">${r.photo ? `<img src="${r.photo}" alt="Foto del reporte: ${esc(r.title)}">` : '<div class="photo-empty">Sin foto adjunta en este reporte<br><small>En esta demostración las fotos solo se guardan en este navegador.</small></div>'}</div>
    <p><b>Tipo:</b> ${esc(r.category)}</p><p><b>Ubicación:</b> ${esc(r.location)}</p><p>${esc(r.description)}</p>
    <p><small>${esc(reportAge(r))} · Publicado: ${esc(r.date)}${r.updatedAt && r.updatedAt !== r.createdAt ? " · Última confirmación: " + esc(fmtDate(r.updatedAt)) : ""}</small></p>
    ${group.length >= 2 ? `<div class="risk-note">Este cruce acumula <b>${group.length} reportes</b> de riesgo vial${group.length >= 3 ? " y se destaca en el mapa" : ""}.</div>` : ""}
    ${isStale(r) ? '<div class="risk-note">Este reporte supera los 30 días sin actualización. Verifica la información antes de tomar una decisión o confírmalo si sigue vigente.</div>' : ""}
    ${logs}
    ${
      active
        ? `<div class="report-actions"><button class="primary-button" id="confirmReport">✓ Confirmar vigencia</button><button class="outline-button" id="resolveReport">Ya no existe (marcar como resuelto)</button><button class="outline-button" id="flagReport">Denunciar contenido</button></div>
    <div class="flag-box hidden" id="flagBox"><label for="flagReason">Motivo de la denuncia</label><select id="flagReason"><option>Información falsa</option><option>Contenido inapropiado</option><option>Spam</option></select><button class="primary-button" id="sendFlag">Enviar denuncia</button></div>
    <p class="data-note">La confirmación, la resolución y las denuncias se guardan localmente en este navegador. En la demostración cada marca o denuncia adicional simula a otro usuario; la validación entre usuarios reales requiere backend.</p>`
        : `<div class="risk-note">Este reporte está «${esc(r.status)}» y ya no aparece en el mapa ni en la lista pública.</div>`
    }`;
    if (!dlg.open) dlg.showModal();
    if (!active) return;
    $("#confirmReport").onclick = () => {
      const conf = ls.get("ra_confirmations", {}),
        last = conf[r.id] || 0;
      if (Date.now() - last < DAY) {
        toast("Ya confirmaste este reporte durante las últimas 24 horas.");
        return;
      }
      conf[r.id] = Date.now();
      ls.set("ra_confirmations", conf);
      r.confirmations++;
      r.updatedAt = Date.now(); // la confirmación renueva la fecha de vigencia
      persist();
      refreshAll();
      showReport(r.id);
      toast("Vigencia confirmada: la fecha del reporte se actualizó.");
    };
    $("#resolveReport").onclick = () => {
      const done = addResolveVote(r);
      if (done) dlg.close();
      else showReport(r.id);
      toast(
        done
          ? "El reporte alcanzó 3 marcas de resuelto y se retiró del mapa. Queda en el historial."
          : `Marca de resuelto registrada (${r.resolutionLog.length}/3).`,
      );
    };
    $("#flagReport").onclick = () => $("#flagBox").classList.toggle("hidden");
    $("#sendFlag").onclick = () => {
      r.flags = r.flags || [];
      const n = r.flags.length;
      r.flags.push({
        reason: $("#flagReason").value,
        user: n === 0 ? userName() : `Usuario simulado ${n + 1}`,
        at: Date.now(),
      });
      if (r.flags.length >= 3) r.status = "En revisión";
      persist();
      refreshAll();
      if (r.status === "En revisión") {
        dlg.close();
        toast(
          "El reporte recibió 3 denuncias y se ocultó mientras está en revisión.",
        );
      } else {
        showReport(r.id);
        toast(`Denuncia registrada (${r.flags.length}/3).`);
      }
    };
  }

  /* ---------- crear reporte (HU-13, 14, 15) ---------- */
  function posFor(loc) {
    const same = reports.find((r) => norm(r.location) === norm(loc));
    if (same)
      return {
        x: clampN(same.x + (Date.now() % 5) - 2, 6, 94),
        y: clampN(same.y + (Date.now() % 3) - 1, 8, 92),
      };
    const h = hash(norm(loc));
    return { x: 12 + (h % 77), y: 15 + (Math.floor(h / 97) % 70) };
  }
  function resizePhoto(file) {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onerror = () => resolve(null);
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => resolve(null);
        img.onload = () => {
          const k = Math.min(1, 640 / Math.max(img.width, img.height));
          const c = document.createElement("canvas");
          c.width = Math.round(img.width * k);
          c.height = Math.round(img.height * k);
          c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
          resolve(c.toDataURL("image/jpeg", 0.7));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }
  $("#reportPhoto").addEventListener("change", async (e) => {
    const file = e.target.files[0];
    if (!file) {
      pendingPhoto = null;
      $("#photoPreview").src = "";
      $("#photoPreview").classList.add("hidden");
      return;
    }
    pendingPhoto = await resizePhoto(file);
    if (pendingPhoto) {
      $("#photoPreview").src = pendingPhoto;
      $("#photoPreview").classList.remove("hidden");
    }
  });
  $("#reportType").addEventListener("change", (e) =>
    $("#vehicleFields").classList.toggle(
      "hidden",
      e.target.value !== "Vehículo bloqueando rampa",
    ),
  );
  $("#reportForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const type = $("#reportType").value,
      loc = $("#reportLocation").value.trim(),
      desc = $("#reportDescription").value.trim();
    const msg = $("#reportMessage");
    if (!type) {
      msg.textContent =
        "Selecciona el tipo de obstáculo para poder enviar el reporte.";
      return;
    }
    if (!loc) {
      msg.textContent = "Indica la ubicación del obstáculo.";
      return;
    }
    if (desc.length < 12) {
      msg.textContent = "Describe el riesgo con al menos 12 caracteres.";
      return;
    }
    const pos = posFor(loc),
      now = Date.now(),
      vehicle = type === "Vehículo bloqueando rampa";
    const r = {
      id: now,
      category: type,
      title: type,
      location: loc,
      description: desc,
      status: "Activo",
      confirmations: 0,
      level: levelOf(type),
      date: "Ahora",
      createdAt: now,
      updatedAt: now,
      mine: true,
      x: pos.x,
      y: pos.y,
      photo: pendingPhoto,
    };
    if (vehicle) {
      r.temporary = $("#reportTemporary").checked;
      r.clearMinutes = Number($("#clearTime").value);
    }
    reports.unshift(r);
    persist();
    e.target.reset();
    pendingPhoto = null;
    $("#photoPreview").classList.add("hidden");
    $("#vehicleFields").classList.add("hidden");
    noticeDismissed = null;
    msg.textContent =
      "Reporte enviado correctamente." +
      (vehicle && r.temporary
        ? ` Se avisó a los usuarios cercanos (simulado): bloqueo temporal, despeje estimado en ~${r.clearMinutes} min.`
        : "") +
      " Ya aparece en el mapa y en «Mis reportes».";
    toast("Reporte creado.");
    refreshAll();
  });

  /* ---------- Mis reportes (HU-06, 17, 20) ---------- */
  function renderMyReports() {
    const type = $("#myTypeFilter").value;
    const list = reports.filter(
      (r) =>
        r.mine &&
        (currentStatus === "Todos" || r.status === currentStatus) &&
        (!type || r.category === type),
    );
    $("#myReportGrid").innerHTML = list.length
      ? list
          .map((r) => {
            const log =
              r.status === "Resuelto" && r.resolutionLog
                ? `<p><small>Resuelto el ${esc(fmtDate(r.resolvedAt || stamp(r)))} · marcado por: ${esc(r.resolutionLog.map((v) => v.user).join(", "))}</small></p>`
                : "";
            const rev =
              r.status === "En revisión"
                ? "<p><small>Oculto del mapa por 3 denuncias; en revisión.</small></p>"
                : "";
            return `<article class="my-report-card"><span class="status-pill ${r.status === "Resuelto" ? "resolved" : ""}">${esc(r.status)}</span><h3 style="margin-top:10px">${esc(r.title)}</h3><p><span aria-hidden="true">${iconOf(r)}</span> ${esc(r.category)}</p><p>${esc(r.location)} · ${esc(r.date)}</p><p>${esc(r.description)}</p>${log}${rev}<div class="card-actions"><button class="small-action" data-open-report="${r.id}">Ver detalle</button>${r.status === "Activo" ? `<button class="small-action" data-resolve="${r.id}">Marcar resuelto</button>` : ""}<button class="small-action" data-delete-report="${r.id}">Eliminar</button></div></article>`;
          })
          .join("")
      : '<div class="surface"><p class="muted">No hay reportes con esos filtros.</p></div>';
    const mine = reports.filter((r) => r.mine);
    $("#statReports").textContent = mine.length;
    $("#statConfirmations").textContent = mine.reduce(
      (n, r) => n + r.confirmations,
      0,
    );
    $("#statResolved").textContent = mine.filter(
      (r) => r.status === "Resuelto",
    ).length;
  }
  $$(".tab").forEach(
    (b) =>
      (b.onclick = () => {
        currentStatus = b.dataset.status;
        $$(".tab").forEach((x) => x.classList.toggle("active", x === b));
        renderMyReports();
      }),
  );
  $("#myTypeFilter").addEventListener("change", renderMyReports);
  $("#myReportGrid").addEventListener("click", (e) => {
    const open = e.target.closest("[data-open-report]"),
      res = e.target.closest("[data-resolve]"),
      del = e.target.closest("[data-delete-report]");
    if (open) showReport(open.dataset.openReport);
    if (res) {
      const r = reports.find((x) => x.id === Number(res.dataset.resolve));
      const done = addResolveVote(r);
      toast(
        done
          ? "Reporte resuelto: se retiró del mapa y queda en tu historial."
          : `Se registró una marca (${r.resolutionLog.length}/3).`,
      );
    }
    if (del && confirm("¿Eliminar este reporte propio de la demostración?")) {
      reports = reports.filter(
        (x) => x.id !== Number(del.dataset.deleteReport) || !x.mine,
      );
      persist();
      refreshAll();
      toast("Reporte eliminado.");
    }
  });

  /* ---------- perfil de movilidad con selección múltiple (HU-02) ---------- */
  const mobilityBoxes = () => $$('#profileMobility input[name="mobility"]');
  function savedMobility() {
    let list = ls.get("ra_mobility_list", null);
    if (!Array.isArray(list)) {
      const old = ls.raw("ra_mobility");
      list = old ? [old] : [];
    }
    // Migra el valor anterior de versiones previas al nombre actual del perfil
    return list.map((v) =>
      v === "Coche de bebé" ? "Ciclistas y usuarios de scooter" : v,
    );
  }
  function syncRouteMobility() {
    const list = savedMobility(),
      first = list[0] || "Sin preferencia";
    $("#mobility").value = first;
    $("#mobilityHint").textContent =
      `Perfil guardado: ${list.length ? list.join(", ") : "sin definir"}. Cambiarlo aquí solo afecta este cálculo, no tu perfil guardado.`;
  }
  mobilityBoxes().forEach((b) =>
    b.addEventListener("change", () => {
      if (!b.checked) return;
      mobilityBoxes().forEach((o) => {
        if (
          o !== b &&
          (b.value === "Sin preferencia" || o.value === "Sin preferencia")
        )
          o.checked = false;
      });
    }),
  );
  $("#profileName").addEventListener(
    "input",
    (e) =>
      ($("#profileNamePreview").textContent = e.target.value || "Tu nombre"),
  );
  $("#profileForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const msg = $("#profileMessage"),
      chosen = mobilityBoxes()
        .filter((b) => b.checked)
        .map((b) => b.value);
    const email = $("#profileEmail").value.trim();
    if (!chosen.length) {
      msg.textContent =
        "Elige al menos una condición de movilidad (o «Sin preferencia»).";
      return;
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      msg.textContent = "El correo de la cuenta no es válido.";
      return;
    }
    ls.set("ra_mobility_list", chosen);
    ls.setRaw("ra_profile_name", $("#profileName").value.trim() || "Alex Ríos");
    ls.setRaw("ra_profile_email", email);
    ls.setRaw("ra_proximity", $("#proximityAlerts").checked ? "1" : "0");
    applyFontSize($("#fontPreference").value);
    $("#sideName").textContent = userName();
    syncRouteMobility();
    msg.textContent = `Preferencias guardadas: ${chosen.join(", ")}.`;
    toast("Perfil actualizado.");
  });
  $("#proximityAlerts").addEventListener("change", (e) => {
    ls.setRaw("ra_proximity", e.target.checked ? "1" : "0");
    if (!e.target.checked) $("#proximityAlert").classList.add("hidden");
    toast(
      e.target.checked
        ? "Avisos de proximidad activados."
        : "Avisos de proximidad desactivados.",
    );
  });

  /* ---------- alertas de proximidad simuladas (HU-25, HU-26) ---------- */
  const alertsEnabled = () => ls.raw("ra_proximity") !== "0";
  let visited = new Set();
  const groupKey = (r) =>
    r.category === "Cruce de riesgo" ? "x:" + crossKey(r) : "r:" + r.id;
  function showProx(html, cls) {
    const box = $("#proximityAlert");
    box.className = "proximity-alert " + (cls || "");
    box.innerHTML = `<span>${html}</span><button class="alert-close" aria-label="Cerrar aviso">×</button>`;
    box.querySelector("button").onclick = () => box.classList.add("hidden");
  }
  $("#simulateButton").onclick = () => {
    if (!alertsEnabled()) {
      showProx(
        "Los avisos de proximidad están <b>desactivados</b> en «Mi perfil». Actívalos para recibir alertas durante el recorrido simulado.",
        "off",
      );
      return;
    }
    const pending = reports
      .filter(
        (r) =>
          r.status === "Activo" &&
          r.level !== "green" &&
          !visited.has(groupKey(r)),
      )
      .sort((a, b) => distanceM(a) - distanceM(b));
    if (!pending.length) {
      showProx(
        "Fin del recorrido simulado: ya se avisó de todos los obstáculos. Pulsa «Reiniciar» para repetirlo (cada cruce avisa una sola vez por recorrido).",
        "off",
      );
      return;
    }
    const r = pending[0],
      cross = r.category === "Cruce de riesgo",
      target = cross ? 140 : 60 + (r.id % 4) * 10;
    let dx = user.x - r.x,
      dy = user.y - r.y;
    const len = Math.hypot(dx, dy) || 1;
    dx /= len;
    dy /= len;
    const k = target / M_PER_PCT;
    moveUser({ x: r.x + dx * k, y: r.y + dy * k });
    visited.add(groupKey(r));
    const d = Math.round(distanceM(r) / 10) * 10;
    const n = cross ? crossGroup(r).length : 1;
    showProx(
      `<b>⚠ ${esc(r.category)} a unos ${d} m</b> · ${esc(r.title)} (${esc(r.location)}).${cross ? ` Motivo del riesgo: ${esc(r.description)}${n > 1 ? ` (${n} reportes en este cruce)` : ""}` : ""}`,
      cross ? "risk" : "",
    );
  };
  $("#resetSimButton").onclick = () => {
    visited = new Set();
    $("#proximityAlert").classList.add("hidden");
    moveUser({ x: 52, y: 48 });
    toast("Recorrido reiniciado.");
  };

  /* ---------- planificación de rutas accesibles (HU-31, 32, 33, 35, 36) ---------- */
  const STAIRS = [
    { x: 40, y: 38, name: "Escaleras del Pasaje Los Olivos" },
    { x: 62, y: 62, name: "Escalinata junto al Parque Alameda" },
  ];
  const BLOCK_CATS = ["Rampa bloqueada", "Vehículo bloqueando rampa"];
  const PROFILES = {
    "Silla de ruedas": {
      speed: 55,
      block: BLOCK_CATS,
      stairs: "block",
      w: { "Vereda deteriorada": 2, "Piso irregular": 2 },
    },
    "Ciclistas y usuarios de scooter": {
      speed: 150,
      block: BLOCK_CATS,
      stairs: "block",
      w: { "Vereda deteriorada": 2, "Piso irregular": 2 },
    },
    Bastón: {
      speed: 45,
      block: [],
      stairs: "avoid",
      w: { "Vereda deteriorada": 3, "Piso irregular": 3 },
    },
    "Sin preferencia": { speed: 80, block: [], stairs: "ignore", w: {} },
  };
  const PLACES = [
    ["ubicacion actual", () => ({ x: user.x, y: user.y })],
    ["parque alameda", () => ({ x: 50, y: 56 })],
    ["av. del parque", () => ({ x: 30, y: 32 })],
    ["calle union", () => ({ x: 76, y: 25 })],
    ["pasaje los olivos", () => ({ x: 88, y: 62 })],
    ["universidad", () => ({ x: 86, y: 84 })],
    ["hospital", () => ({ x: 68, y: 78 })],
    ["casa", () => ({ x: 14, y: 84 })],
  ];
  function resolvePlace(text) {
    const t = norm(text);
    for (const [k, f] of PLACES) if (t.includes(k)) return f();
    const rep = reports.find(
      (r) =>
        norm(r.location) &&
        (norm(r.location) === t || t.includes(norm(r.location))),
    );
    if (rep) return { x: rep.x, y: rep.y };
    const h = hash(t);
    return { x: 12 + (h % 77), y: 14 + (Math.floor(h / 97) % 72) };
  }
  function segDist(p, a, b) {
    const vx = b.x - a.x,
      vy = b.y - a.y,
      l2 = vx * vx + vy * vy;
    const t = l2 ? clampN(((p.x - a.x) * vx + (p.y - a.y) * vy) / l2, 0, 1) : 0;
    return Math.hypot(p.x - (a.x + t * vx), p.y - (a.y + t * vy));
  }
  const pathDist = (p, pts) =>
    Math.min(...pts.slice(1).map((q, i) => segDist(p, pts[i], q)));
  const pathLen = (pts) =>
    pts
      .slice(1)
      .reduce((n, q, i) => n + Math.hypot(q.x - pts[i].x, q.y - pts[i].y), 0);
  const pathSig = (pts) =>
    pts.map((p) => Math.round(p.x) + "," + Math.round(p.y)).join(">");
  function pointAlong(pts, f) {
    let target = pathLen(pts) * f;
    for (let i = 1; i < pts.length; i++) {
      const l = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
      if (target <= l && l > 0) {
        const t = target / l;
        return {
          x: pts[i - 1].x + (pts[i].x - pts[i - 1].x) * t,
          y: pts[i - 1].y + (pts[i].y - pts[i - 1].y) * t,
        };
      }
      target -= l;
    }
    return pts[pts.length - 1];
  }
  function obstacleList() {
    const out = [],
      seen = new Set();
    reports
      .filter((r) => r.status === "Activo" && r.level !== "green")
      .forEach((r) => {
        if (r.category === "Cruce de riesgo") {
          const k = crossKey(r);
          if (seen.has(k)) return;
          seen.add(k);
          out.push({
            x: r.x,
            y: r.y,
            category: r.category,
            label: `Cruce de riesgo en ${r.location} (${crossGroup(r).length} reportes)`,
          });
        } else
          out.push({
            x: r.x,
            y: r.y,
            category: r.category,
            label: `${r.category}: ${r.title} (${r.location})`,
          });
      });
    return out;
  }
  function evaluatePath(points, profileName) {
    const P = PROFILES[profileName] || PROFILES["Sin preferencia"],
      R = 5;
    const hits = obstacleList().filter((o) => pathDist(o, points) <= R);
    const stairs = STAIRS.filter((s) => pathDist(s, points) <= R);
    const blockers =
      hits.filter((o) => P.block.includes(o.category)).length +
      (P.stairs === "block" ? stairs.length : 0);
    const penalty =
      hits.reduce((n, o) => n + (P.w[o.category] || 1), 0) +
      (P.stairs === "avoid" ? stairs.length * 3 : 0);
    const meters = pathLen(points) * M_PER_PCT;
    const minutes = Math.max(1, Math.round(meters / P.speed + hits.length * 2));
    return {
      points,
      hits,
      stairs,
      blockers,
      penalty,
      meters,
      minutes,
      sig: pathSig(points),
    };
  }
  function computeRoutes(from, to, profileName) {
    const A = resolvePlace(from),
      B = resolvePlace(to);
    if (Math.hypot(A.x - B.x, A.y - B.y) < 4)
      return {
        error:
          "El origen y el destino están demasiado cerca o coinciden. Indica puntos distintos.",
      };
    const mx = (A.x + B.x) / 2,
      my = (A.y + B.y) / 2;
    const raw = [
      [A, { x: B.x, y: A.y }, B],
      [A, { x: A.x, y: B.y }, B],
      [A, { x: mx, y: A.y }, { x: mx, y: B.y }, B],
      [A, { x: A.x, y: my }, { x: B.x, y: my }, B],
    ];
    [14, 50, 86].forEach((v) => {
      raw.push([A, { x: A.x, y: v }, { x: B.x, y: v }, B]);
      raw.push([A, { x: v, y: A.y }, { x: v, y: B.y }, B]);
    });
    const seen = new Set(),
      options = [];
    raw.forEach((pts) => {
      const clean = pts.filter(
        (p, i) =>
          i === 0 || Math.hypot(p.x - pts[i - 1].x, p.y - pts[i - 1].y) > 0.8,
      );
      if (clean.length < 2) return;
      const ev = evaluatePath(clean, profileName);
      if (seen.has(ev.sig)) return;
      seen.add(ev.sig);
      options.push(ev);
    });
    options.sort(
      (a, b) =>
        a.blockers - b.blockers || a.penalty - b.penalty || a.meters - b.meters,
    );
    return { A, B, options: options.slice(0, 3) };
  }
  function routeSvg(o) {
    const info = [
      ...reports.filter((r) => r.status !== "Eliminado"),
      ...STAIRS,
    ];
    let segs = "";
    o.points.slice(1).forEach((q, i) => {
      const p = o.points[i],
        steps = 12;
      for (let k = 0; k < steps; k++) {
        const a = {
            x: p.x + ((q.x - p.x) * k) / steps,
            y: p.y + ((q.y - p.y) * k) / steps,
          },
          b = {
            x: p.x + ((q.x - p.x) * (k + 1)) / steps,
            y: p.y + ((q.y - p.y) * (k + 1)) / steps,
          };
        const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
          ok = info.some((r) => Math.hypot(r.x - mid.x, r.y - mid.y) <= 16);
        segs += `<line x1="${a.x.toFixed(1)}" y1="${a.y.toFixed(1)}" x2="${b.x.toFixed(1)}" y2="${b.y.toFixed(1)}" stroke="${ok ? "#087f72" : "#7b8d85"}" stroke-width="${ok ? 2.4 : 1.6}" ${ok ? "" : 'stroke-dasharray="2.5 2"'} stroke-linecap="round"/>`;
      }
    });
    const obs = obstacleList()
      .map(
        (ob) =>
          `<circle cx="${ob.x}" cy="${ob.y}" r="2.6" fill="${ob.category === "Cruce de riesgo" ? "#c62828" : "#db850e"}" stroke="#fff" stroke-width=".8"/>`,
      )
      .join("");
    const st = STAIRS.map(
      (s) =>
        `<rect x="${s.x - 2}" y="${s.y - 2}" width="4" height="4" fill="#616161" stroke="#fff" stroke-width=".6"/>`,
    ).join("");
    const a = o.points[0],
      b = o.points[o.points.length - 1];
    return `<svg class="route-svg" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Esquema del recorrido con ${o.hits.length} obstáculos activos"><rect width="100" height="100" fill="#eaf2e9"/>${segs}${st}${obs}<circle cx="${a.x}" cy="${a.y}" r="3" fill="#2877d1" stroke="#fff" stroke-width="1"/><rect x="${b.x - 3}" y="${b.y - 3}" width="6" height="6" fill="#173d36" stroke="#fff" stroke-width="1"/></svg>`;
  }
  let routeState = null;
  function renderRoutes() {
    const box = $("#routeResults"),
      st = routeState;
    if (!st) return;
    if (st.error) {
      box.innerHTML = `<div class="risk-note">${esc(st.error)}</div>`;
      return;
    }
    const sel = st.options[st.selected];
    let html = `<h2>Alternativas de recorrido</h2><p class="muted">De ${esc(st.from)} a ${esc(st.to)} · Perfil usado en este cálculo: <b>${esc(st.profile)}</b> (no modifica tu perfil guardado)</p>`;
    if (st.active)
      html += `<div class="active-route"><b>Ruta activa:</b> ${esc(st.names[st.selected])} · ${sel.minutes} min estimados. <div class="route-actions"><button class="small-action" id="simObstacle">⚑ Simular nuevo reporte en el tramo restante</button></div></div>`;
    if (st.pending)
      html += `<div class="reroute-box" role="alert"><b>Se detectó un nuevo obstáculo en tu ruta.</b> ${st.pending.alt ? `Alternativa disponible: ${esc(st.pending.name)} · ${st.pending.alt.minutes} min (${st.pending.alt.minutes - st.pending.current.minutes >= 0 ? "+" : ""}${st.pending.alt.minutes - st.pending.current.minutes} min), con ${st.pending.alt.hits.length} obstáculos.` : "No hay una alternativa con menos obstáculos; continúa con precaución."}<div class="route-actions">${st.pending.alt ? '<button class="primary-button" id="acceptReroute">Aceptar alternativa</button>' : ""}<button class="outline-button" id="rejectReroute">Mantener ruta actual</button></div></div>`;
    if (st.note)
      html += `<p class="form-message" role="status">${esc(st.note)}</p>`;
    st.options.forEach((o, i) => {
      const n = o.hits.length,
        desc = [];
      desc.push(
        n
          ? `Pasa cerca de: ${o.hits.map((h) => h.label).join("; ")}.`
          : "Evita los obstáculos activos reportados.",
      );
      if (o.stairs.length)
        desc.push(
          `Incluye escaleras: ${o.stairs.map((s) => s.name).join(", ")}.`,
        );
      if (o.blockers)
        desc.push(
          `⚠ Incluye ${o.blockers} barrera(s) que tu perfil no puede superar.`,
        );
      html += `<article class="route-option ${i === st.selected ? "selected" : ""}" data-route-index="${i}"><div class="route-option-head"><b>${esc(st.names[i])}</b><span class="status-pill ${n === 0 && !o.blockers ? "resolved" : ""}">${n === 0 ? "Sin obstáculos activos" : n + " obstáculo" + (n > 1 ? "s" : "")}</span></div><p>${esc(desc.join(" "))}</p>${routeSvg(o)}<p class="route-legend">Línea continua: tramo con reportes recientes cerca. Línea punteada gris: <b>tramo sin información suficiente</b>; no está verificado como accesible.</p><div class="route-metrics"><span>⌁ ${fmtDist(o.meters)}</span><span>◷ ${o.minutes} min</span><span>⚑ ${n} obstáculos</span></div><div class="route-actions"><button class="small-action choose-route" data-choose="${i}" aria-pressed="${i === st.selected}">${i === st.selected && st.active ? "✓ Ruta elegida" : "Elegir esta ruta"}</button><button class="small-action save-route" data-save="${i}">Guardar ruta</button></div></article>`;
    });
    html += `<div class="risk-note">Los tramos sin reportes no están verificados como accesibles. La ausencia de información no garantiza que el paso esté libre. <button class="text-button" id="reportGap">Reportar un obstáculo</button></div><p class="map-note">Las distancias, tiempos y rutas se calculan sobre el mapa esquemático con los reportes activos; no usan un servicio cartográfico real.</p>`;
    box.innerHTML = html;
  }
  $("#useLocation").onclick = () => {
    $("#origin").value = "Ubicación actual";
  };
  $("#routeForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const from = $("#origin").value.trim(),
      to = $("#destination").value.trim();
    if (!from || !to) return;
    const profile = $("#mobility").value; // cambio temporal: no se guarda en el perfil
    const res = computeRoutes(from, to, profile);
    if (res.error) {
      routeState = { error: res.error };
      renderRoutes();
      return;
    }
    routeState = {
      from,
      to,
      profile,
      options: res.options,
      names: res.options.map((_, i) =>
        i === 0 ? "Ruta recomendada" : "Alternativa " + i,
      ),
      selected: 0,
      active: false,
      pending: null,
      note: "",
    };
    renderRoutes();
  });
  $("#routeResults").addEventListener("click", (e) => {
    const st = routeState;
    if (!st || st.error) return;
    const ch = e.target.closest("[data-choose]"),
      sv = e.target.closest("[data-save]");
    if (ch) {
      st.selected = Number(ch.dataset.choose);
      st.active = true;
      st.pending = null;
      st.note = `Elegiste: ${st.names[st.selected]} (${st.options[st.selected].minutes} min).`;
      renderRoutes();
    }
    if (sv) {
      const o = st.options[Number(sv.dataset.save)],
        name = `${st.from} → ${st.to} (${st.names[Number(sv.dataset.save)]}, ${o.minutes} min)`;
      if (!savedRoutes.includes(name)) savedRoutes.push(name);
      persist();
      renderSavedRoutes();
      toast("Ruta guardada en este navegador.");
    }
    if (e.target.closest("#reportGap")) navigate("new-report");
    if (e.target.closest("#simObstacle")) {
      const cur = st.options[st.selected],
        pt = pointAlong(cur.points, 0.75),
        now = Date.now();
      reports.unshift({
        id: now,
        category: "Vereda deteriorada",
        title: "Nuevo obstáculo en la ruta",
        location: "Tramo restante de la ruta activa",
        description:
          "Obstáculo reportado en tiempo real sobre el tramo restante de la ruta activa (simulado).",
        status: "Activo",
        confirmations: 0,
        level: "orange",
        date: "Ahora",
        createdAt: now,
        updatedAt: now,
        mine: true,
        x: pt.x,
        y: pt.y,
      });
      persist();
      refreshAll();
      const res = computeRoutes(st.from, st.to, st.profile),
        now2 = evaluatePath(cur.points, st.profile);
      const idx = res.options.findIndex(
        (o) =>
          o.sig !== cur.sig &&
          (o.hits.length < now2.hits.length || o.blockers < now2.blockers),
      );
      st.pending = {
        current: now2,
        alt: idx >= 0 ? res.options[idx] : null,
        name: idx >= 0 ? "Alternativa sin el nuevo obstáculo" : "",
        res,
        idx,
      };
      st.options[st.selected] = now2;
      st.note = "";
      renderRoutes();
    }
    if (e.target.closest("#acceptReroute")) {
      const p = st.pending;
      st.options = p.res.options;
      st.names = st.options.map((_, i) =>
        i === 0 ? "Ruta recomendada" : "Alternativa " + i,
      );
      st.selected = p.idx;
      st.pending = null;
      st.note = "Alternativa aceptada: ruta recalculada.";
      renderRoutes();
      toast("Ruta recalculada.");
    }
    if (e.target.closest("#rejectReroute")) {
      st.pending = null;
      st.note =
        "Mantienes la ruta original; avanza con precaución en el tramo con obstáculo.";
      renderRoutes();
    }
  });
  function renderSavedRoutes() {
    $("#savedRoutes").innerHTML = savedRoutes.length
      ? savedRoutes
          .map(
            (r, i) =>
              `<div class="saved-route"><span>⌁ ${esc(r)}</span><button class="small-action" data-delete-route="${i}">Eliminar</button></div>`,
          )
          .join("")
      : '<p class="muted">Todavía no tienes rutas guardadas.</p>';
  }
  $("#savedRoutes").addEventListener("click", (e) => {
    const b = e.target.closest("[data-delete-route]");
    if (!b) return;
    savedRoutes.splice(Number(b.dataset.deleteRoute), 1);
    persist();
    renderSavedRoutes();
  });

  /* ---------- tamaño de letra y contraste (HU-37, HU-38) ---------- */
  const SIZES = [100, 112, 125];
  function applyFontSize(value) {
    const v = SIZES.includes(Number(value)) ? Number(value) : 100;
    document.documentElement.style.fontSize = v + "%";
    ls.setRaw("ra_font", String(v));
    $("#fontPreference").value = String(v);
  }
  const stepFont = (d) => {
    const i = SIZES.indexOf(Number(ls.raw("ra_font")) || 100);
    applyFontSize(SIZES[clampN(i + d, 0, SIZES.length - 1)]);
  };
  $("#fontIncrease").onclick = () => stepFont(1);
  $("#fontDecrease").onclick = () => stepFont(-1);
  $("#fontPreference").addEventListener("change", (e) =>
    applyFontSize(e.target.value),
  );
  $("#contrastToggle").onclick = () => {
    document.body.classList.toggle("high-contrast");
    const on = document.body.classList.contains("high-contrast");
    ls.setRaw("ra_contrast", on ? "1" : "0");
    toast(on ? "Alto contraste activado" : "Alto contraste desactivado");
  };
  $("#helpButton").onclick = () => $("#helpDialog").showModal();

  /* ---------- cuenta de demostración (HU-01, 03, 04) ---------- */
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const accMsg = (t) => ($("#accountMessage").textContent = t);
  function updateSessionUI() {
    const s = ls.get("ra_session", null);
    $("#accountButton").setAttribute(
      "aria-label",
      s
        ? `Cuenta: sesión iniciada como ${s.email}`
        : "Abrir cuenta de demostración",
    );
    $("#sessionInfo").classList.toggle("hidden", !s);
    $("#sessionInfo").textContent = s ? `Sesión activa: ${s.email}` : "";
    $("#logoutButton").classList.toggle("hidden", !s);
  }
  $("#accountButton").onclick = () => {
    updateSessionUI();
    $("#accountDialog").showModal();
  };
  $("#accountForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const email = $("#accountEmail").value.trim().toLowerCase(),
      pass = $("#accountPassword").value;
    if (!EMAIL_RE.test(email)) {
      accMsg("Ingresa un correo válido, por ejemplo nombre@correo.com.");
      return;
    }
    if (!pass) {
      accMsg("Ingresa tu contraseña.");
      return;
    }
    if (!accounts[email] || accounts[email].password !== pass) {
      accMsg(
        "Correo o contraseña incorrectos. Verifica tus datos e inténtalo de nuevo.",
      );
      return;
    }
    ls.set("ra_session", { email, at: Date.now() });
    accMsg(
      `Sesión iniciada como ${email}. Se mantendrá al recargar la página.`,
    );
    updateSessionUI();
    toast("Sesión de prueba iniciada.");
  });
  $("#registerButton").onclick = () => {
    const email = $("#accountEmail").value.trim().toLowerCase(),
      pass = $("#accountPassword").value;
    if (!EMAIL_RE.test(email)) {
      accMsg("Correo no válido. Usa el formato nombre@correo.com.");
      return;
    }
    if (pass.length < 8) {
      accMsg(
        `La contraseña debe tener al menos 8 caracteres (ingresaste ${pass.length}).`,
      );
      return;
    }
    if (accounts[email]) {
      accMsg(
        "Ya existe una cuenta con ese correo. Inicia sesión o recupera tu contraseña.",
      );
      return;
    }
    accounts[email] = { password: pass };
    ls.set("ra_accounts", accounts);
    accMsg(
      `Registro exitoso: cuenta creada para ${email}. Ya puedes iniciar sesión. (Demostración: no se envía correo de confirmación.)`,
    );
    toast("Cuenta de prueba creada.");
  };
  $("#logoutButton").onclick = () => {
    ls.del("ra_session");
    updateSessionUI();
    accMsg("Sesión cerrada.");
  };
  $("#recoverButton").onclick = () => {
    const email = $("#accountEmail").value.trim().toLowerCase();
    if (!EMAIL_RE.test(email)) {
      accMsg("Primero ingresa el correo de tu cuenta.");
      return;
    }
    if (!accounts[email]) {
      accMsg("No hay una cuenta registrada con ese correo.");
      return;
    }
    ls.set("ra_reset", { email, expires: Date.now() + 30 * 60000 });
    accMsg(
      `Enlace de recuperación enviado a ${email} (simulado). Vigencia: 30 minutos.`,
    );
    $("#resetInfo").textContent =
      `Demostración: en lugar de abrir un correo real, define aquí la nueva contraseña de ${email}. El enlace vence a las ${new Date(Date.now() + 30 * 60000).toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit" })}.`;
    $("#resetMessage").textContent = "";
    $("#resetForm").classList.remove("hidden");
  };
  $("#resetForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const tok = ls.get("ra_reset", null),
      a = $("#newPassword").value,
      b = $("#confirmPassword").value,
      msg = $("#resetMessage");
    if (!tok) {
      msg.textContent = "Primero solicita el enlace de recuperación.";
      return;
    }
    if (Date.now() > tok.expires) {
      ls.del("ra_reset");
      msg.textContent =
        "El enlace venció (vigencia de 30 minutos). Solicita uno nuevo.";
      return;
    }
    if (a.length < 8) {
      msg.textContent = "La contraseña debe tener al menos 8 caracteres.";
      return;
    }
    if (a !== b) {
      msg.textContent = "Las contraseñas no coinciden.";
      return;
    }
    accounts[tok.email] = { password: a };
    ls.set("ra_accounts", accounts);
    ls.del("ra_reset");
    $("#newPassword").value = "";
    $("#confirmPassword").value = "";
    msg.textContent =
      "Contraseña actualizada. Ya puedes iniciar sesión con la nueva contraseña.";
    accMsg("Contraseña restablecida correctamente.");
    toast("Contraseña actualizada.");
  });

  /* ---------- arranque ---------- */
  (function init() {
    if (ls.raw("ra_profile_name")) {
      $("#profileName").value = ls.raw("ra_profile_name");
      $("#profileNamePreview").textContent = ls.raw("ra_profile_name");
      $("#sideName").textContent = ls.raw("ra_profile_name");
    }
    if (ls.raw("ra_profile_email"))
      $("#profileEmail").value = ls.raw("ra_profile_email");
    const mob = savedMobility();
    mobilityBoxes().forEach((b) => (b.checked = mob.includes(b.value)));
    syncRouteMobility();
    if (ls.raw("ra_proximity") === "0") $("#proximityAlerts").checked = false;
    applyFontSize(ls.raw("ra_font") || 100);
    if (ls.raw("ra_contrast") === "1")
      document.body.classList.add("high-contrast");
    updateSessionUI();
    renderReports();
    renderMyReports();
    renderSavedRoutes();
    renderNearbyNotice();
    fitMap();
  })();
})();
