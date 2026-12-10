(function () {
  var L = window.JobsLib, esc = L.esc;
  var main = document.getElementById("main");
  document.getElementById("year").textContent = new Date().getFullYear();

  function fact(label, value) {
    if (value === "" || value == null) return "";
    return '<div class="fact"><span>' + esc(label) + '</span><b>' + esc(value) + '</b></div>';
  }
  function block(title, text) {
    if (!text) return "";
    // keep line breaks the user typed in the sheet
    var html = esc(text).replace(/\r?\n/g, "<br>");
    return '<section class="dsec"><h2>' + esc(title) + '</h2><p>' + html + '</p></section>';
  }

  function render(v, all) {
    var d = L.daysLeft(v.lastDate);
    document.title = v.post + " at " + v.institute + " | NIT IIT Jobs";
    var pageUrl = location.href;
    var shareText = v.post + " at " + v.institute + ". Last date " + L.fmt(v.lastDate) + ". " + pageUrl;

    var others = all.filter(function (x) {
      return x.institute === v.institute && x.slug !== v.slug && L.daysLeft(x.lastDate) >= 0;
    }).slice(0, 5);

    main.innerHTML =
      '<p class="crumbs"><a href="index.html">All vacancies</a> / ' + esc(v.institute) + '</p>' +
      '<h1>' + esc(v.post) + '</h1>' +
      '<p class="lead">' + esc(v.institute) +
        ' <span class="tag ' + esc(v.type) + '">' + esc(v.type) + '</span>' +
        (v.sample ? ' <span class="tag sample">sample</span>' : '') +
        (v.state ? ' &middot; ' + esc(v.state) : '') + ' &nbsp; ' + L.badge(v) + '</p>' +

      (d < 0 ? '<div class="sample-banner">This recruitment has closed. Kept here for reference.</div>' : '') +

      '<div class="facts">' +
        fact("Last date", L.fmt(v.lastDate)) +
        fact("Total posts", v.vacancies == null ? "" : v.vacancies) +
        fact("Category", v.category) +
        fact("Qualification", v.qualification) +
        fact("Age limit", v.ageLimit) +
        fact("Pay / salary", v.payScale) +
        fact("Application fee", v.fee) +
        fact("Posted on", L.fmt(v.postedOn)) +
      '</div>' +

      '<div class="actions">' +
        '<a class="btn big" href="' + esc(L.safeUrl(v.link)) + '" target="_blank" rel="noopener noreferrer">Open official notification</a>' +
        '<a class="btn alt" target="_blank" rel="noopener noreferrer" href="https://wa.me/?text=' + encodeURIComponent(shareText) + '">Share on WhatsApp</a>' +
        '<a class="btn alt" target="_blank" rel="noopener noreferrer" href="https://t.me/share/url?url=' + encodeURIComponent(pageUrl) + '&text=' + encodeURIComponent(v.post + " at " + v.institute) + '">Share on Telegram</a>' +
      '</div>' +

      block("Selection process", v.selection) +
      block("How to apply", v.howToApply) +
      block("Important notes", v.notes) +

      '<div class="sample-banner">Always confirm every detail in the official notification before applying. ' +
      'No genuine institute asks for money to give a job.</div>' +

      (others.length
        ? '<section class="dsec"><h2>More from ' + esc(v.institute) + '</h2><ul class="more">' +
          others.map(function (x) {
            return '<li><a href="' + esc(L.detailUrl(x)) + '">' + esc(x.post) + '</a> <span class="sub">last date ' + esc(L.fmt(x.lastDate)) + '</span></li>';
          }).join("") + '</ul></section>'
        : '');
  }

  var slug = new URLSearchParams(location.search).get("v");
  L.load().then(function (all) {
    var v = all.filter(function (x) { return x.slug === slug; })[0];
    if (!v) {
      main.innerHTML = '<h1>Vacancy not found</h1><p>It may have been removed. <a href="index.html">See all vacancies</a>.</p>';
      return;
    }
    render(v, all);
  }).catch(function (e) {
    console.error(e);
    main.innerHTML = '<p>Could not load this vacancy right now. Please try again later.</p>';
  });
})();
