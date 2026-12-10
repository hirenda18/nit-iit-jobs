(function () {
  var L = window.JobsLib, esc = L.esc, parse = L.parse, daysLeft = L.daysLeft, fmt = L.fmt;
  var DATA = [];
  var $ = function (id) { return document.getElementById(id); };

  function unique(key) {
    var seen = {};
    DATA.forEach(function (v) { if (v[key]) seen[v[key]] = 1; });
    return Object.keys(seen).sort();
  }
  function fillSelect(id, values) {
    var el = $(id);
    values.forEach(function (v) {
      var o = document.createElement("option");
      o.value = v; o.textContent = v; el.appendChild(o);
    });
  }

  function renderStats() {
    var open = DATA.filter(function (v) { return daysLeft(v.lastDate) >= 0; });
    var soon = open.filter(function (v) { return daysLeft(v.lastDate) <= 7; });
    var posts = open.reduce(function (n, v) { return n + (v.vacancies || 0); }, 0);
    var inst = {}; open.forEach(function (v) { inst[v.institute] = 1; });
    $("stats").innerHTML =
      '<div class="stat"><b>' + open.length + '</b><span>Open notices</span></div>' +
      '<div class="stat"><b>' + posts + '</b><span>Total posts</span></div>' +
      '<div class="stat"><b>' + Object.keys(inst).length + '</b><span>Institutes</span></div>' +
      '<div class="stat"><b>' + soon.length + '</b><span>Closing in 7 days</span></div>';
  }

  function renderClosing() {
    var list = DATA.filter(function (v) { var d = daysLeft(v.lastDate); return d >= 0 && d <= 7; })
      .sort(function (a, b) { return parse(a.lastDate) - parse(b.lastDate); });
    if (!list.length) { $("closingCards").innerHTML = '<p class="none">Nothing is closing in the next 7 days.</p>'; return; }
    $("closingCards").innerHTML = list.map(function (v) {
      return '<div class="card">' +
        '<div class="inst">' + esc(v.institute) + '</div>' +
        '<div class="post"><a href="' + esc(L.detailUrl(v)) + '">' + esc(v.post) + '</a></div>' +
        '<div class="qual">' + esc(v.qualification) + '</div>' +
        '<div class="foot">' + L.badge(v) +
        '<a class="btn" href="' + esc(L.detailUrl(v)) + '">View details</a></div>' +
        '</div>';
    }).join("");
  }

  function renderTable() {
    var q = $("q").value.trim().toLowerCase();
    var t = $("fType").value, c = $("fCategory").value, s = $("fState").value;
    var hide = $("fHideClosed").checked, sort = $("fSort").value;

    var list = DATA.filter(function (v) {
      if (hide && daysLeft(v.lastDate) < 0) return false;
      if (t && v.type !== t) return false;
      if (c && v.category !== c) return false;
      if (s && v.state !== s) return false;
      if (q && (v.post + " " + v.institute + " " + v.qualification).toLowerCase().indexOf(q) === -1) return false;
      return true;
    });
    list.sort(function (a, b) {
      return sort === "new" ? parse(b.postedOn) - parse(a.postedOn) : parse(a.lastDate) - parse(b.lastDate);
    });

    $("count").textContent = list.length + " vacanc" + (list.length === 1 ? "y" : "ies") + " found";
    $("empty").hidden = list.length > 0;
    $("rows").innerHTML = list.map(function (v) {
      return '<tr class="' + (daysLeft(v.lastDate) < 0 ? "closed" : "") + '">' +
        '<td><strong>' + esc(v.institute) + '</strong>' +
          '<span class="tag ' + esc(v.type) + '">' + esc(v.type) + '</span>' +
          (v.sample ? '<span class="tag sample">sample</span>' : '') +
          '<div class="sub">' + esc(v.state) + '</div></td>' +
        '<td><a href="' + esc(L.detailUrl(v)) + '">' + esc(v.post) + '</a><div class="sub">' + esc(v.category) + '</div></td>' +
        '<td>' + esc(v.qualification) + '</td>' +
        '<td>' + (v.vacancies == null ? "-" : esc(v.vacancies)) + '</td>' +
        '<td>' + esc(fmt(v.lastDate)) + '<div>' + L.badge(v) + '</div></td>' +
        '<td><a class="btn" href="' + esc(L.detailUrl(v)) + '">View details</a></td>' +
        '</tr>';
    }).join("");
  }

  function init() {
    $("year").textContent = new Date().getFullYear();
    $("sampleBanner").hidden = !DATA.some(function (v) { return v.sample; });
    fillSelect("fType", unique("type"));
    fillSelect("fCategory", unique("category"));
    fillSelect("fState", unique("state"));
    ["q", "fType", "fCategory", "fState", "fSort", "fHideClosed"].forEach(function (id) {
      $(id).addEventListener(id === "q" ? "input" : "change", renderTable);
    });
    renderStats(); renderClosing(); renderTable();
  }

  L.load().then(function (d) { DATA = d; init(); })
    .catch(function (e) {
      console.error(e);
      $("rows").innerHTML = '<tr><td colspan="6">Could not load vacancies right now. Please try again later.</td></tr>';
    });
})();
