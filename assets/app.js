(function () {
  "use strict";

  var PRODUCTS = {
    teja: {
      id: "teja",
      name: "Teja española PVC",
      title: "Teja española PVC",
      kicker: "Acabado elegante para tu casa",
      specs: "1,05 m de ancho · 2,5 mm · naranja fondo blanco o fondo naranja",
      waName: "teja española",
      defaultMeasure: "6,14 m",
      hasColor: true,
      measures: [
        { id: "2,40 m", price: 16.5, label: "$16,50" },
        { id: "3 m", price: 20.8, label: "$20,80" },
        { id: "3,70 m", price: 22, label: "$22" },
        { id: "4,16 m", price: 24, label: "$24" },
        { id: "5,04 m", price: 35.8, label: "$35,80" },
        { id: "6,14 m", price: 41.8, label: "$41,80" },
        { id: "7 m", price: 53, label: "$53" }
      ],
      extra: "Cumbrero principal $12. Cumbrero lateral $9"
    },
    trap: {
      id: "trap",
      name: "Techo trapezoidal PVC",
      title: "Techo trapezoidal PVC",
      kicker: "Liviano, flexible y fácil de instalar",
      specs: "1,10 m de ancho · 2,5 mm",
      waName: "techo trapezoidal PVC",
      defaultMeasure: "6 m",
      hasColor: false,
      measures: [
        { id: "3 m", price: 21, label: "$21" },
        { id: "3,50 m", price: 25, label: "$25" },
        { id: "4 m", price: 28, label: "$28" },
        { id: "5 m", price: 35, label: "$35" },
        { id: "6 m", price: 42, label: "$42" },
        { id: "7 m", price: 50, label: "$50" }
      ],
      extra: ""
    }
  };

  var COLORS = {
    "fondo blanco": "naranja fondo blanco",
    "fondo naranja": "naranja fondo naranja"
  };

  var state = {
    product: "teja",
    measure: "6,14 m",
    color: "fondo blanco"
  };

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  function formatPrice(n) {
    if (Math.round(n * 100) % 100 === 0) return "$" + n.toFixed(0);
    return "$" + n.toFixed(2).replace(".", ",");
  }

  function currentMeasure() {
    var p = PRODUCTS[state.product];
    for (var i = 0; i < p.measures.length; i++) {
      if (p.measures[i].id === state.measure) return p.measures[i];
    }
    return p.measures[0];
  }

  function waMessage() {
    var p = PRODUCTS[state.product];
    var msg = "Hola UP CONS, quiero cotizar " + p.waName + " " + state.measure;
    if (p.hasColor && state.color) {
      msg += ", " + COLORS[state.color];
    }
    return msg;
  }

  function waUrl() {
    return "https://wa.me/593995986366?text=" + encodeURIComponent(waMessage());
  }

  function updatePrice() {
    var p = PRODUCTS[state.product];
    var m = currentMeasure();
    $("#js-price").innerHTML = formatPrice(m.price).replace(",", "<small>,") + (formatPrice(m.price).indexOf(",") > -1 ? "</small>" : "");
    // Fix: format $41,80 as $41<small>,80</small>
    var raw = formatPrice(m.price);
    if (raw.indexOf(",") > -1) {
      var parts = raw.split(",");
      $("#js-price").innerHTML = parts[0] + "<small>," + parts[1] + "</small>";
    } else {
      $("#js-price").textContent = raw;
    }
    $("#js-measure-meta").textContent = m.id + " · IVA incluido";
    var extra = p.extra ? " · " + p.extra : "";
    $("#js-extra").textContent = extra ? p.extra + ". Tornillos con capuchón, 10 por hoja, disponibles." : "Tornillos con capuchón, 10 por hoja, disponibles.";

    $$(".chip").forEach(function (el) {
      el.classList.toggle("is-on", el.getAttribute("data-measure") === state.measure);
    });
    $$("table.prices tbody tr").forEach(function (el) {
      el.classList.toggle("is-on", el.getAttribute("data-measure") === state.measure);
    });

    var links = $$("[data-wa]");
    var href = waUrl();
    links.forEach(function (a) { a.setAttribute("href", href); });
    $("#js-cta-label").textContent = "Cotizar " + state.measure + " por WhatsApp";
  }

  function renderMeasures() {
    var p = PRODUCTS[state.product];
    var wrap = $("#js-chips");
    wrap.innerHTML = p.measures.map(function (m) {
      return '<button type="button" class="chip" data-measure="' + m.id + '">' +
        m.id + ' <span class="amt">' + m.label + "</span></button>";
    }).join("");
    wrap.onclick = function (e) {
      var btn = e.target.closest("[data-measure]");
      if (!btn) return;
      state.measure = btn.getAttribute("data-measure");
      updatePrice();
    };

    var tb = $("#js-price-rows");
    tb.innerHTML = p.measures.map(function (m) {
      return '<tr data-measure="' + m.id + '"><td>' + m.id + '</td><td class="unit">' + m.label + "</td></tr>";
    }).join("");
    $("#js-table-title").textContent = "Precios · " + p.name;
    tb.onclick = function (e) {
      var tr = e.target.closest("[data-measure]");
      if (!tr) return;
      state.measure = tr.getAttribute("data-measure");
      updatePrice();
    };
  }

  function showProduct(id) {
    state.product = id;
    var p = PRODUCTS[id];
    if (!p.measures.some(function (m) { return m.id === state.measure; })) {
      state.measure = p.defaultMeasure;
    }
    $("#js-kicker").textContent = p.kicker;
    $("#js-title").textContent = p.title;
    $("#js-specs").textContent = p.specs;
    $("#js-colors").classList.toggle("hidden", !p.hasColor);
    $("#js-color-label").classList.toggle("hidden", !p.hasColor);
    $$(".tab").forEach(function (t) {
      var on = t.getAttribute("data-product") === id;
      t.classList.toggle("is-on", on);
      t.setAttribute("aria-selected", on ? "true" : "false");
    });
    $$(".pack").forEach(function (c) {
      c.classList.toggle("is-on", c.getAttribute("data-pick") === id);
    });
    $$("[data-gallery]").forEach(function (g) {
      var on = g.getAttribute("data-gallery") === id;
      g.classList.toggle("hidden", !on);
    });
    var visible = $("[data-gallery]:not(.hidden) .gallery__track");
    if (visible) visible.scrollLeft = 0;
    bindGallery($("[data-gallery]:not(.hidden)"));
    renderMeasures();
    updatePrice();
  }

  function bindGallery(root) {
    if (!root) return;
    var track = $(".gallery__track", root);
    var slides = $$(".slide", track);
    var dots = $$(".dot", root);
    var count = $(".gallery__count", root);
    function sync() {
      var i = 0;
      if (track.clientWidth) {
        i = Math.round(track.scrollLeft / track.clientWidth);
      }
      i = Math.max(0, Math.min(slides.length - 1, i));
      dots.forEach(function (d, n) { d.classList.toggle("is-on", n === i); });
      if (count) count.textContent = (i + 1) + " / " + slides.length;
    }
    track.removeEventListener("scroll", track._sync || function () {});
    track._sync = sync;
    track.addEventListener("scroll", sync, { passive: true });
    sync();
  }

  function init() {
    if (/[?&]preview=1(?:&|$)/.test(location.search)) {
      document.documentElement.classList.add("preview");
    }
    $$(".tab").forEach(function (tab) {
      tab.addEventListener("click", function () {
        showProduct(tab.getAttribute("data-product"));
      });
    });

    $$(".pack").forEach(function (card) {
      card.addEventListener("click", function () {
        showProduct(card.getAttribute("data-pick"));
        var precios = document.getElementById("precios");
        if (precios) precios.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });

    $$(".color").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.color = btn.getAttribute("data-color");
        $$(".color").forEach(function (b) {
          b.classList.toggle("is-on", b === btn);
        });
        updatePrice();
      });
    });

    $$(".faq-item button").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var item = btn.parentElement;
        var open = !item.classList.contains("is-open");
        $$(".faq-item").forEach(function (it) { it.classList.remove("is-open"); });
        if (open) item.classList.add("is-open");
        btn.setAttribute("aria-expanded", open ? "true" : "false");
      });
    });

    $$("[data-gallery]").forEach(bindGallery);
    showProduct(state.product);
    if (location.hash) {
      var target = document.querySelector(location.hash);
      if (target) setTimeout(function () { target.scrollIntoView({ block: "start" }); }, 50);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
