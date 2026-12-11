/* LookSeeGo · couleur d'accent au choix (version ordinateur)
   Comme nos t-shirts : noir, avec le logo d'une couleur différente pour chacun.
   La couleur choisie remplace var(--jaune) sur tout le site et reste en mémoire
   dans le navigateur (localStorage, clé "lsg-accent"). Rien n'est envoyé ailleurs.
   Le script court dans le <head> de chaque page applique la couleur avant l'affichage. */
(function () {
  var COLORS = [
    ["jaune", "Jaune", "#FFCC00"],
    ["wasabi", "Wasabi", "#C5E63A"],
    ["persimmon", "Persimmon", "#FF7A45"],
    ["glacier", "Bleu glacier", "#6EC1FF"],
    ["jade", "Jade", "#2FD39A"],
    ["lilas", "Lilas", "#C4A5FF"]
  ];
  var KEY = "lsg-accent";
  var root = document.documentElement;
  var known = COLORS.map(function (c) { return c[0]; });

  function current() {
    var a = root.getAttribute("data-accent");
    return known.indexOf(a) > -1 ? a : "jaune";
  }
  function nameOf(k) { for (var i = 0; i < COLORS.length; i++) if (COLORS[i][0] === k) return COLORS[i][1]; return "Jaune"; }

  function apply(k, save) {
    if (known.indexOf(k) < 0) k = "jaune";
    if (k === "jaune") root.removeAttribute("data-accent"); else root.setAttribute("data-accent", k);
    if (save) { try { if (k === "jaune") localStorage.removeItem(KEY); else localStorage.setItem(KEY, k); } catch (e) {} }
    sync();
    var ev; try { ev = new CustomEvent("lsg:accent", { detail: k }); } catch (e) { ev = document.createEvent("CustomEvent"); ev.initCustomEvent("lsg:accent", false, false, k); }
    document.dispatchEvent(ev);
  }
  function stored() { try { return localStorage.getItem(KEY) || "jaune"; } catch (e) { return "jaune"; } }

  var ul = document.querySelector(".nav-desktop ul");
  var btn, panel, label, swatches = [];

  function sync() {
    if (!btn) return;
    var k = current();
    btn.setAttribute("aria-label", "Couleur du site : " + nameOf(k));
    label.textContent = nameOf(k);
    swatches.forEach(function (s) { s.setAttribute("aria-pressed", s.getAttribute("data-k") === k ? "true" : "false"); });
  }
  function open() { panel.hidden = false; btn.setAttribute("aria-expanded", "true"); var on = panel.querySelector('[aria-pressed="true"]'); if (on) on.focus(); }
  function close(focusBtn) { panel.hidden = true; btn.setAttribute("aria-expanded", "false"); if (focusBtn) btn.focus(); }

  if (ul) {
    var li = document.createElement("li");
    li.className = "accent-li";
    btn = document.createElement("button");
    btn.type = "button";
    btn.className = "accent-btn";
    btn.title = "Change la couleur du site";
    btn.setAttribute("aria-expanded", "false");
    btn.setAttribute("aria-controls", "accent-panel");
    panel = document.createElement("div");
    panel.className = "accent-panel";
    panel.id = "accent-panel";
    panel.hidden = true;
    panel.innerHTML = '<p class="accent-t" id="accent-t">Ta couleur</p>' +
      '<p class="accent-s">Comme nos t-shirts : du noir, et un logo de la couleur de ton choix.</p>' +
      '<div class="accent-row" role="group" aria-labelledby="accent-t"></div>' +
      '<p class="accent-n" aria-live="polite"></p>';
    var row = panel.querySelector(".accent-row");
    label = panel.querySelector(".accent-n");
    COLORS.forEach(function (c) {
      var s = document.createElement("button");
      s.type = "button";
      s.className = "accent-sw";
      s.setAttribute("data-k", c[0]);
      s.setAttribute("aria-label", c[1]);
      s.title = c[1];
      s.style.setProperty("--c", c[2]);
      s.addEventListener("click", function () { apply(c[0], true); });
      row.appendChild(s);
      swatches.push(s);
    });
    btn.addEventListener("click", function () { if (panel.hidden) open(); else close(false); });
    panel.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { close(true); return; }
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        var i = swatches.indexOf(document.activeElement); if (i < 0) return;
        i = (i + (e.key === "ArrowRight" ? 1 : swatches.length - 1)) % swatches.length;
        swatches[i].focus(); e.preventDefault();
      }
    });
    btn.addEventListener("keydown", function (e) { if (e.key === "Escape" && !panel.hidden) close(true); });
    document.addEventListener("click", function (e) { if (!panel.hidden && !li.contains(e.target)) close(false); });
    li.appendChild(btn);
    li.appendChild(panel);
    ul.appendChild(li);
  }

  // Autre onglet ou retour arrière : on resynchronise
  window.addEventListener("storage", function (e) { if (e.key === KEY) apply(e.newValue || "jaune", false); });
  window.addEventListener("pageshow", function (e) { if (e.persisted) apply(stored(), false); });
  sync();
})();
