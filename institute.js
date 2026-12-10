(function () {
  var L = window.JobsLib, esc = L.esc, $ = function (id) { return document.getElementById(id); };
  var institutes = window.INSTITUTES || [];
  function norm(s) { return String(s || "").toLowerCase().replace(/[^a-z0-9]/g, ""); }
  function belongs(v, inst) {
    var value = norm(v.institute), names = [inst.name, inst.shortName].concat(inst.aliases || []);
    return names.some(function (name) {
      var n = norm(name);
      return value === n || (n.length >= 7 && value.indexOf(n) !== -1) || (value.length >= 7 && n.indexOf(value) !== -1);
    });
  }
  function render(inst, data) {
    var all = data.filter(function (v) { return belongs(v, inst); });
    var open = all.filter(function (v) { return L.daysLeft(v.lastDate) >= 0; })
      .sort(function (a, b) { return L.parse(a.lastDate) - L.parse(b.lastDate); });
    $("instType").textContent = inst.type;
    $("instMark").textContent = inst.type;
    $("instMark").className = "institute-mark large " + inst.type.toLowerCase();
    $("instName").textContent = inst.shortName;
    $("instState").textContent = inst.name + " · " + inst.state;
    $("instCount").textContent = open.length + " open notice" + (open.length === 1 ? "" : "s");
    $("instEmpty").hidden = open.length > 0;
    $("instRows").innerHTML = open.map(function (v) {
      return '<tr><td><strong>' + esc(v.institute) + '</strong><div class="sub">' + esc(v.state) + '</div></td>' +
        '<td><a href="' + esc(L.detailUrl(v)) + '">' + esc(v.post) + '</a><div class="sub">' + esc(v.category) + '</div></td>' +
        '<td>' + esc(v.qualification) + '</td><td>' + (v.vacancies == null ? "-" : esc(v.vacancies)) + '</td>' +
        '<td>' + esc(L.fmt(v.lastDate)) + '<div>' + L.badge(v) + '</div></td>' +
        '<td><a class="btn" href="' + esc(L.detailUrl(v)) + '">View details</a></td></tr>';
    }).join("");
  }
  $("year").textContent = new Date().getFullYear();
  var code = new URLSearchParams(location.search).get("i");
  var inst = institutes.filter(function (x) { return x.code === code; })[0];
  if (!inst) {
    $("instName").textContent = "Institute not found";
    $("instRows").innerHTML = '<tr><td colspan="6">Please return to the institute directory and select an institute.</td></tr>';
    return;
  }
  L.load().then(function (data) { render(inst, data); })
    .catch(function (e) { console.error(e); $("instRows").innerHTML = '<tr><td colspan="6">Could not load vacancies right now. Please try again later.</td></tr>'; });
})();