// Shared helpers + data loading, used by index.html and detail.html
(function () {
  function today() { var d = new Date(); d.setHours(0, 0, 0, 0); return d; }

  // Accept YYYY-MM-DD or DD/MM/YYYY (also - and . separators), and reject impossible dates.
  function toISO(s) {
    s = String(s || "").trim();
    var m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
    var y, mo, day;
    if (m) { y = +m[1]; mo = +m[2]; day = +m[3]; }
    else {
      m = s.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})$/);
      if (!m) return "";
      day = +m[1]; mo = +m[2]; y = +m[3];
    }
    var d = new Date(y, mo - 1, day);
    if (y < 1900 || d.getFullYear() !== y || d.getMonth() !== mo - 1 || d.getDate() !== day) return "";
    return y + "-" + ("0" + mo).slice(-2) + "-" + ("0" + day).slice(-2);
  }
  function parse(s) {
    var iso = toISO(s);
    if (!iso) return new Date(NaN);
    var p = iso.split("-");
    return new Date(+p[0], +p[1] - 1, +p[2]);
  }
  function daysLeft(s) {
    var d = parse(s);
    return isNaN(d.getTime()) ? NaN : Math.round((d - today()) / 86400000);
  }
  function fmt(s) {
    var d = parse(s);
    return isNaN(d.getTime()) ? "Not specified" : d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  }
  function esc(t) {
    return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function safeUrl(u) { return /^https?:\/\//i.test(String(u || "").trim()) ? String(u).trim() : "#"; }
  function slugify(t) {
    return String(t || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);
  }
  function badge(v) {
    var d = daysLeft(v.lastDate);
    if (isNaN(d)) return '<span class="badge closed">Date unavailable</span>';
    if (d < 0) return '<span class="badge closed">Closed</span>';
    if (d === 0) return '<span class="badge soon">Last day today</span>';
    if (d <= 7) return '<span class="badge soon">' + d + ' day' + (d > 1 ? 's' : '') + ' left</span>';
    return '<span class="badge ok">' + d + ' days left</span>';
  }
  function detailUrl(v) { return "detail.html?v=" + encodeURIComponent(v.slug); }

  function parseCSV(text) {
    var rows = [], row = [], cur = "", inQ = false, i, c;
    text = String(text || "").replace(/^\uFEFF/, "");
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
    if (inQ) throw new Error("The published vacancy sheet contains an unclosed quotation mark.");
    if (cur !== "" || row.length) { row.push(cur); rows.push(row); }
    return rows.filter(function (r) { return r.some(function (cell) { return String(cell || "").trim() !== ""; }); });
  }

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
    if (!rows.length) throw new Error("The published vacancy sheet is empty.");
    var head = rows[0].map(function (h) { return h.trim().toLowerCase().replace(/[^a-z]/g, ""); });
    ["institute", "post", "lastdate"].forEach(function (required) {
      if (head.indexOf(required) === -1) throw new Error('Missing required column "' + required + '" in the vacancy sheet.');
    });
    var out = [];
    rows.slice(1).forEach(function (r, index) {
      var o = {};
      head.forEach(function (h, i) { o[h] = (r[i] || "").trim(); });
      var lastDate = toISO(o.lastdate);
      var v = {
        id: o.id, institute: o.institute, type: (o.type || "").toUpperCase() || "Other",
        state: o.state, post: o.post, category: o.category || "Other",
        qualification: o.qualification,
        vacancies: o.vacancies === "" || isNaN(+o.vacancies) ? null : +o.vacancies,
        postedOn: toISO(o.postedon), lastDate: lastDate, link: o.link,
        ageLimit: o.agelimit, payScale: o.payscale, selection: o.selection,
        fee: o.fee, howToApply: o.howtoapply, notes: o.notes
      };
      var live = (o.show || "yes").toLowerCase() !== "no";
      if (!live) return;
      if (!v.institute || !v.post || !lastDate) {
        console.warn("Skipping incomplete vacancy row " + (index + 2) + ": institute, post and a valid lastDate are required.");
        return;
      }
      out.push(v);
    });
    return out;
  }

  function load() {
    var url = (window.SHEET_CSV_URL || "").trim();
    var fallback = normalize((window.VACANCIES || []).slice());
    if (!url) return Promise.resolve(fallback);
    return fetch(url, { cache: "no-store" })
      .then(function (r) {
        if (!r.ok) throw new Error("The vacancy sheet could not be reached (HTTP " + r.status + ").");
        return r.text();
      })
      .then(function (t) {
        if (/^\\s*<!doctype html|^\\s*<html/i.test(t)) throw new Error("Google returned a web page instead of CSV. Check that the sheet is published as CSV.");
        return normalize(rowsToVacancies(parseCSV(t)));
      })
      .catch(function (error) {
        if (fallback.length) {
          console.warn("The Google Sheet could not be loaded. Showing local fallback vacancies.", error);
          return fallback;
        }
        throw error;
      });
  }

  window.JobsLib = {
    parse: parse, daysLeft: daysLeft, fmt: fmt, esc: esc, safeUrl: safeUrl,
    badge: badge, detailUrl: detailUrl, load: load
  };
})();
