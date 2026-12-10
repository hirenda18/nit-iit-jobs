(function () {
  var L = window.JobsLib, DATA = [], INSTITUTES = window.INSTITUTES || [];
  var $ = function (id) { return document.getElementById(id); };
  function norm(s) { return String(s || "").toLowerCase().replace(/[^a-z0-9]/g, ""); }
  function belongs(v, inst) {
    var value = norm(v.institute);
    var names = [inst.name, inst.shortName].concat(inst.aliases || []);
    return names.some(function (name) {
      var n = norm(name);
      return value === n || (n.length >= 7 && value.indexOf(n) !== -1) || (value.length >= 7 && n.indexOf(value) !== -1);
    });
  }
  function openCount(inst) {
    return DATA.filter(function (v) { return belongs(v, inst) && L.daysLeft(v.lastDate) >= 0; }).length;
  }
  function renderDirectory(type) {
    var list = INSTITUTES.filter(function (x) { return x.type === type; });
    $("instituteCards").innerHTML = list.map(function (inst) {
      var count = openCount(inst);
      return '<a class="institute-card" href="institute.html?i=' + encodeURIComponent(inst.code) + '">' +
        '<span class="institute-mark ' + inst.type.toLowerCase() + '">' + L.esc(inst.type) + '</span>' +
        '<span class="institute-info"><strong>' + L.esc(inst.shortName) + '</strong>' +
        '<small>' + L.esc(inst.state) + '</small>' +
        '<span class="institute-count ' + (count ? 'has-jobs' : '') + '">' +
        (count ? count + ' open notice' + (count === 1 ? '' : 's') : 'No current vacancies') +
        '</span></span><span class="institute-arrow">›</span></a>';
    }).join("");
    $("nitTab").classList.toggle("active", type === "NIT");
    $("iitTab").classList.toggle("active", type === "IIT");
    $("nitTab").setAttribute("aria-selected", type === "NIT" ? "true" : "false");
    $("iitTab").setAttribute("aria-selected", type === "IIT" ? "true" : "false");
  }
  function init() {
    $("nitTab").addEventListener("click", function () { renderDirectory("NIT"); });
    $("iitTab").addEventListener("click", function () { renderDirectory("IIT"); });
    $("nitTab").textContent = "NITs (" + INSTITUTES.filter(function (x) { return x.type === "NIT"; }).length + ")";
    $("iitTab").textContent = "IITs (" + INSTITUTES.filter(function (x) { return x.type === "IIT"; }).length + ")";
    renderDirectory("NIT");
  }
  L.load().then(function (d) { DATA = d; init(); })
    .catch(function (e) { console.error(e); $("instituteCards").textContent = "Institute directory is temporarily unavailable."; });
})();