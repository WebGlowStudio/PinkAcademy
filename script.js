(function () {
  "use strict";

  /* ---------- mobile menu ---------- */
  var burger = document.getElementById("burger");
  var nav = document.getElementById("glavni-meni");
  function setMenu(open) {
    nav.classList.toggle("is-open", open);
    burger.setAttribute("aria-expanded", open ? "true" : "false");
    burger.setAttribute("aria-label", open ? "Zatvori meni" : "Otvori meni");
  }
  burger.addEventListener("click", function () {
    setMenu(burger.getAttribute("aria-expanded") !== "true");
  });
  nav.addEventListener("click", function (e) {
    if (e.target.closest("a")) setMenu(false);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") setMenu(false);
  });
  window.addEventListener("resize", function () {
    if (window.innerWidth > 900) setMenu(false);
  });

  /* ---------- booking ---------- */
  var MONTHS = ["Januar", "Februar", "Mart", "April", "Maj", "Jun", "Jul", "Avgust", "Septembar", "Oktobar", "Novembar", "Decembar"];
  var MONTHS_GEN = ["januara", "februara", "marta", "aprila", "maja", "juna", "jula", "avgusta", "septembra", "oktobra", "novembra", "decembra"];
  var DAYS = ["nedelja", "ponedeljak", "utorak", "sreda", "četvrtak", "petak", "subota"];
  var MAX_AHEAD = 3; // current month + 3

  var today = new Date();
  today.setHours(0, 0, 0, 0);
  var view = new Date(today.getFullYear(), today.getMonth(), 1);

  var state = { service: "", date: null, time: "" };

  var grid = document.getElementById("cal-grid");
  var monthLabel = document.getElementById("cal-month");
  var prevBtn = document.getElementById("cal-prev");
  var nextBtn = document.getElementById("cal-next");
  var form = document.getElementById("book-form");
  var errorEl = document.getElementById("book-error");
  var confirmEl = document.getElementById("confirm");
  var imeEl = document.getElementById("f-ime");
  var kontaktEl = document.getElementById("f-kontakt");
  var napEl = document.getElementById("f-napomena");

  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function sameDay(a, b) { return a && b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate(); }
  function monthIndex(d) { return d.getFullYear() * 12 + d.getMonth(); }
  function longDate(d) { return DAYS[d.getDay()] + ", " + d.getDate() + ". " + MONTHS_GEN[d.getMonth()] + " " + d.getFullYear() + "."; }

  function renderCalendar() {
    var y = view.getFullYear(), m = view.getMonth();
    monthLabel.textContent = MONTHS[m] + " " + y;
    var cur = monthIndex(new Date(today.getFullYear(), today.getMonth(), 1));
    prevBtn.disabled = monthIndex(view) <= cur;
    nextBtn.disabled = monthIndex(view) >= cur + MAX_AHEAD;
    grid.innerHTML = "";
    var first = new Date(y, m, 1);
    var offset = (first.getDay() + 6) % 7; // Monday first
    var days = new Date(y, m + 1, 0).getDate();
    for (var i = 0; i < offset; i++) {
      var e = document.createElement("span");
      e.className = "cal-empty";
      e.setAttribute("aria-hidden", "true");
      grid.appendChild(e);
    }
    for (var d = 1; d <= days; d++) {
      var date = new Date(y, m, d);
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "cal-day";
      btn.textContent = String(d);
      btn.dataset.date = y + "-" + pad(m + 1) + "-" + pad(d);
      var unavailable = date < today;
      btn.disabled = unavailable;
      if (sameDay(date, today)) btn.classList.add("is-today");
      var selected = sameDay(date, state.date);
      btn.setAttribute("aria-pressed", selected ? "true" : "false");
      btn.setAttribute("aria-label", longDate(date) + (unavailable ? ", nedostupno" : ", slobodno"));
      grid.appendChild(btn);
    }
  }

  grid.addEventListener("click", function (e) {
    var btn = e.target.closest(".cal-day");
    if (!btn || btn.disabled) return;
    var p = btn.dataset.date.split("-").map(Number);
    state.date = new Date(p[0], p[1] - 1, p[2]);
    renderCalendar();
    updateSummary();
  });
  prevBtn.addEventListener("click", function () { view = new Date(view.getFullYear(), view.getMonth() - 1, 1); renderCalendar(); });
  nextBtn.addEventListener("click", function () { view = new Date(view.getFullYear(), view.getMonth() + 1, 1); renderCalendar(); });

  form.addEventListener("change", function (e) {
    if (e.target.name === "usluga") state.service = e.target.value;
    if (e.target.name === "vreme") state.time = e.target.value;
    updateSummary();
  });
  imeEl.addEventListener("input", updateSummary);

  function updateSummary() {
    document.getElementById("sum-usluga").textContent = state.service || "Nije izabrano";
    document.getElementById("sum-datum").textContent = state.date ? pad(state.date.getDate()) + "." + pad(state.date.getMonth() + 1) + "." + state.date.getFullYear() + "." : "Nije izabrano";
    document.getElementById("sum-vreme").textContent = state.time || "Nije izabrano";
    document.getElementById("sum-ime").textContent = imeEl.value.trim() || "—";
  }

  /* links that preselect a service */
  document.querySelectorAll("[data-service]").forEach(function (a) {
    a.addEventListener("click", function () {
      var val = a.getAttribute("data-service");
      var input = form.querySelector('input[name="usluga"][value="' + val.replace(/"/g, '\\"') + '"]');
      if (input) { input.checked = true; state.service = input.value; updateSummary(); }
    });
  });

  function buildMessage() {
    var lines = [];
    var isCourse = state.service.indexOf("Kurs") === 0;
    lines.push(isCourse ? "Zdravo Aleksandra, želim da se prijavim za kurs." : "Zdravo Aleksandra, želim da zakažem termin.");
    lines.push("Usluga: " + state.service);
    lines.push("Datum: " + longDate(state.date));
    lines.push("Vreme: " + state.time);
    lines.push("Ime: " + imeEl.value.trim());
    lines.push("Kontakt: " + kontaktEl.value.trim());
    if (napEl.value.trim()) lines.push("Napomena: " + napEl.value.trim());
    return lines.join("\n");
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var missing = [];
    if (!state.service) missing.push("uslugu");
    if (!state.date) missing.push("datum");
    if (!state.time) missing.push("vreme");
    if (!imeEl.value.trim()) missing.push("ime i prezime");
    if (!kontaktEl.value.trim()) missing.push("Instagram ili kontakt");
    if (missing.length) {
      errorEl.hidden = false;
      errorEl.textContent = "Molimo unesite: " + missing.join(", ") + ".";
      return;
    }
    errorEl.hidden = true;
    document.getElementById("c-usluga").textContent = state.service;
    document.getElementById("c-datum").textContent = longDate(state.date);
    document.getElementById("c-vreme").textContent = state.time;
    document.getElementById("c-ime").textContent = imeEl.value.trim();
    document.getElementById("c-kontakt").textContent = kontaktEl.value.trim();
    var nap = napEl.value.trim();
    document.getElementById("c-napomena").textContent = nap;
    document.getElementById("c-nap-row").hidden = !nap;
    var msg = buildMessage();
    document.getElementById("c-poruka").textContent = msg;
    var subject = (state.service.indexOf("Kurs") === 0 ? "Prijava za kurs" : "Zakazivanje termina") + " — " + state.service + " — " + pad(state.date.getDate()) + "." + pad(state.date.getMonth() + 1) + "." + state.date.getFullYear() + ". u " + state.time;
    document.getElementById("mail-link").href = "mailto:worldofmakeupbyalex@gmail.com?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(msg);
    document.getElementById("copy-status").textContent = "";
    form.hidden = true;
    confirmEl.hidden = false;
    confirmEl.focus({ preventScroll: true });
    confirmEl.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  document.getElementById("copy-dm").addEventListener("click", function () {
    var msg = document.getElementById("c-poruka").textContent;
    var status = document.getElementById("copy-status");
    function ok() { status.textContent = "Poruka je kopirana. Nalepite je u Instagram DM za @pink_academy__."; }
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = msg; ta.setAttribute("readonly", "");
      ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      var done = false;
      try { done = document.execCommand("copy"); } catch (err) { done = false; }
      document.body.removeChild(ta);
      if (done) ok(); else status.textContent = "Kopiranje nije uspelo. Označite poruku iznad i kopirajte je ručno.";
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(msg).then(ok, fallback);
    } else fallback();
  });

  document.getElementById("edit-booking").addEventListener("click", function () {
    confirmEl.hidden = true;
    form.hidden = false;
    document.getElementById("zakazivanje").scrollIntoView({ behavior: "smooth", block: "start" });
  });

  renderCalendar();
  updateSummary();
})();
