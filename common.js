// Shared helpers + data loading, used by index.html and detail.html
(function () {
  function today() { var d = new Date(); d.setHours(0, 0, 0, 0); return d; }

  // accepts YYYY-MM-DD or DD/MM/YYYY (also - and . separators)
  function toISO(s) {
    s = String(s || "").trim();
    var m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
    if (m) return m[1] + "-" + ("0" + m[2]).slice(-2) + "-" + ("0" + m[3]).slice(-2);
    m = s.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})$/);
    if (m) return m[3] + "-" + ("0" + m[2]).slice(-2) + "-" + ("0" + m[1]).slice(-2);
    return "";
  }
  function parse(s) { var p = toISO(s).split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function daysLeft(s) { return Math.round((parse(s) - today()) / 86400000); }
  function fmt(s) {
    return parse(s).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  }
  function esc(t) {
    return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function safeUrl(u) { return /^https?:\/\//i.test(u) ? u : "#"; }
  function slugify(t) {
    return String(t || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);
  }
  function badge(v) {
    var d = daysLeft(v.lastDate);
    if (d < 0) return '<span class="badge closed">Closed</span>';
    if (d === 0) return '<span class="badge soon">Last day today</span>';
    if (d <= 7) return '<span class="badge soon">' + d + ' day' + (d > 1 ? 's' : '') + ' left</span>';
    return '<span class="badge ok">' + d + ' days left</span>';
  }
  function detailUrl(v) { return "detail.html?v=" + encodeURIComponent(v.slug); }

  // ---- CSV (Google Sheet) ----
  function parseCSV(text) {
    var rows = [], row = [], cur = "", inQ = false, i, c;
    text = text.replace(/^﻿/, "");
    for (i = 0; i < text.length; i++) {
      c = text[i];
      if (inQ) {
        if (c === '"' && text[i + 1] === '"') { cur += '"'; i++; }
        else if (c === '"') inQ = false;
        else cur += c;
      } else if (c === '"') inQ = true;
      else if (c === ",") { row.push(cur); cur = ""; }
      else if (c === "\n" || c === "\r") {
        if (c === "\r" && text[i + 1] === "\n") i++;
        row.push(cur); cur = ""; rows.push(row); row = [];
      } else cur += c;
    }
    if (cur !== "" || row.length) { row.push(cur); rows.push(row); }
    return rows;
  }

  // Give every vacancy a clean shape and a unique, stable slug
  function normalize(list) {
    var used = {};
    return list.map(function (v) {
      var base = slugify(v.id) || slugify(v.institute + " " + v.post + " " + v.lastDate);
      var slug = base, n = 2;
      while (used[slug]) slug = base + "-" + n++;
      used[slug] = 1;
      v.slug = slug;
      return v;
    });
  }

  function rowsToVacancies(rows) {
    if (!rows.length) return [];
    var head = rows[0].map(function (h) { return h.trim().toLowerCase().replace(/[^a-z]/g, ""); });
    var out = [];
    rows.slice(1).forEach(function (r) {
      var o = {};
      head.forEach(function (h, i) { o[h] = (r[i] || "").trim(); });
      var v = {
        id: o.id, institute: o.institute, type: (o.type || "").toUpperCase() || "Other",
        state: o.state, post: o.post, category: o.category || "Other",
        qualification: o.qualification,
        vacancies: o.vacancies === "" || isNaN(+o.vacancies) ? null : +o.vacancies,
        postedOn: toISO(o.postedon) || toISO(o.lastdate), lastDate: toISO(o.lastdate), link: o.link,
        ageLimit: o.agelimit, payScale: o.payscale, selection: o.selection,
        fee: o.fee, howToApply: o.howtoapply, notes: o.notes
      };
      var live = (o.show || "yes").toLowerCase() !== "no";
      if (live && v.institute && v.post && v.lastDate) out.push(v);   // skip incomplete / hidden rows
    });
    return out;
  }

  function load() {
    var url = (window.SHEET_CSV_URL || "").trim();
    if (!url) return Promise.resolve(normalize((window.VACANCIES || []).slice()));
    return fetch(url, { cache: "no-store" })
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.text(); })
      .then(function (t) { return normalize(rowsToVacancies(parseCSV(t))); });
  }

  window.JobsLib = {
    parse: parse, daysLeft: daysLeft, fmt: fmt, esc: esc, safeUrl: safeUrl,
    badge: badge, detailUrl: detailUrl, load: load
  };
})();
