/* Lecteur audio LookSeeGo : remplit chaque <div data-sons="groupe" data-base="chemin/vers/sons/">
   avec les morceaux de window.LSG_SONS[groupe]. Un seul son à la fois sur la page. */
(function () {
  var SONS = window.LSG_SONS || {};
  var audio = new Audio(), cur = null, rows = [], items = [];
  audio.preload = "none";
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function fmt(s) { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ":" + ("0" + s % 60).slice(-2); }

  document.querySelectorAll("[data-sons]").forEach(function (box) {
    var list = SONS[box.getAttribute("data-sons")] || [], base = box.getAttribute("data-base") || "";
    var html = list.map(function (t) {
      var n = items.length; items.push({ t: t, src: base + t.fichier, group: list.length > 1 ? box : null });
      var bars = (t.onde || []).map(function (v) { return '<i style="height:' + Math.max(6, Math.round(6 + v * 94)) + '%"></i>'; }).join("");
      return '<div class="track" data-n="' + n + '"><button class="play" type="button" aria-label="Écouter ' + esc(t.titre) + '"><i></i></button>' +
        '<p class="tt">' + esc(t.titre) + "</p>" +
        '<div class="wave" role="slider" tabindex="0" aria-label="Position dans ' + esc(t.titre) + '" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">' + bars + "</div>" +
        '<p class="time"><span class="c">0:00</span> / ' + esc(t.duree) + "</p></div>";
    }).join("");
    box.innerHTML = '<div class="tracks">' + html + "</div>";
    box.querySelectorAll(".track").forEach(function (r) { rows[+r.getAttribute("data-n")] = r; });
  });

  function paint(row, frac) {
    var bars = row.querySelectorAll(".wave i"), k = Math.round(frac * bars.length);
    for (var b = 0; b < bars.length; b++) bars[b].classList.toggle("p", b < k);
    row.querySelector(".wave").setAttribute("aria-valuenow", Math.round(frac * 100));
  }
  function setRow(n, on) {
    rows[n].classList.toggle("on", on);
    rows[n].querySelector(".play").setAttribute("aria-label", (on ? "Pause " : "Écouter ") + items[n].t.titre);
  }
  function load(n) {
    if (cur === n) return;
    if (cur !== null) { setRow(cur, false); paint(rows[cur], 0); rows[cur].querySelector(".c").textContent = "0:00"; }
    cur = n; audio.src = items[n].src;
  }
  rows.forEach(function (row, n) {
    row.querySelector(".play").addEventListener("click", function () {
      if (cur !== n) { load(n); audio.play(); } else if (audio.paused) audio.play(); else audio.pause();
    });
    var w = row.querySelector(".wave");
    function seekTo(frac) {
      load(n);
      var go = function () { audio.currentTime = frac * audio.duration; audio.play(); };
      if (audio.readyState >= 1 && isFinite(audio.duration)) go();
      else { audio.addEventListener("loadedmetadata", go, { once: true }); audio.load(); }
      paint(row, frac);
    }
    w.addEventListener("click", function (e) { var r = w.getBoundingClientRect(); seekTo((e.clientX - r.left) / r.width); });
    w.addEventListener("keydown", function (e) {
      if (cur !== n || !isFinite(audio.duration)) return;
      if (e.key === "ArrowRight") { audio.currentTime = Math.min(audio.duration, audio.currentTime + 10); e.preventDefault(); }
      if (e.key === "ArrowLeft") { audio.currentTime = Math.max(0, audio.currentTime - 10); e.preventDefault(); }
    });
  });
  audio.addEventListener("play", function () { if (cur !== null) setRow(cur, true); });
  audio.addEventListener("pause", function () { if (cur !== null) setRow(cur, false); });
  audio.addEventListener("timeupdate", function () {
    if (cur === null || !audio.duration) return;
    paint(rows[cur], audio.currentTime / audio.duration);
    rows[cur].querySelector(".c").textContent = fmt(audio.currentTime);
  });
  audio.addEventListener("ended", function () {   // enchaîne sur le suivant du même groupe
    var nx = cur + 1;
    if (items[nx] && items[nx].group && items[nx].group === items[cur].group) { load(nx); audio.play(); }
    else setRow(cur, false);
  });
  window.LSG_PLAYER = { pause: function () { audio.pause(); } };
})();
