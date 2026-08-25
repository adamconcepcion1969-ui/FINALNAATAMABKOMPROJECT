/* ==========================================================================
   GUNITALA — kilos at galaw
   Walang panlabas na aklatan. Vanilla lamang.
   ========================================================================== */
(function () {
  "use strict";

  var doc = document;
  var root = doc.documentElement;
  var $  = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };

  var tahimik = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var maliit = function () { return window.innerWidth < 860; };

  function madali(t) { return 1 - Math.pow(1 - t, 3); }              /* easeOutCubic  */
  function tuluyan(t) { return t < .5 ? 4*t*t*t : 1 - Math.pow(-2*t+2,3)/2; }

  /* ======================================================================
     1. IMBAKAN — small storage wrapper that never throws
     ====================================================================== */
  var Imbak = {
    kuha: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    lagay: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
    sesyon: function (k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
    lagaySesyon: function (k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }
  };

  /* ======================================================================
     3. PASIMULA — the press plates part
     ====================================================================== */
  function pasimula() {
    var p = $("#pasimula");
    if (!p) return Promise.resolve();

    /* Show the full sequence once per browsing session only. */
    var nakita = Imbak.sesyon("gunitala-pasimula") === "oo";
    if (nakita || tahimik) {
      p.classList.add("wala");
      window.setTimeout(function () { p.remove(); }, 50);
      return Promise.resolve();
    }
    Imbak.lagaySesyon("gunitala-pasimula", "oo");
    doc.body.style.overflow = "hidden";

    return new Promise(function (resolve) {
      window.setTimeout(function () {
        p.classList.add("tapos");
        window.setTimeout(function () {
          p.classList.add("wala");
          doc.body.style.overflow = "";
          window.setTimeout(function () { p.remove(); }, 700);
          resolve();
        }, 900);
      }, 1900);
    });
  }

  /* ======================================================================
     4. TABING — ink wipe between pages
     ====================================================================== */
  function tabing() {
    var t = $("#tabing");
    if (!t || tahimik) return;

    doc.addEventListener("click", function (e) {
      var a = e.target.closest("a");
      if (!a) return;
      if (a.target === "_blank" || a.hasAttribute("download")) return;
      if (a.hasAttribute("data-walang-tabing")) return;
      if (e.defaultPrevented) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;

      var href = a.getAttribute("href");
      if (!href || href.charAt(0) === "#") return;

      var url;
      try { url = new URL(a.href, location.href); } catch (err) { return; }

      if (url.protocol !== "http:" && url.protocol !== "https:" &&
          url.protocol !== "file:") return;
      if (url.origin !== location.origin && url.protocol !== "file:") return;

      /* same document, only the hash differs → let the browser scroll */
      if (url.pathname === location.pathname && url.hash) return;

      e.preventDefault();
      t.classList.add("bumaba");
      window.setTimeout(function () { location.href = a.href; }, 470);
    });

    /* lift the curtain when arriving via back/forward cache */
    window.addEventListener("pageshow", function (ev) {
      if (ev.persisted) t.classList.remove("bumaba");
    });
  }

  /* ======================================================================
     5. ULOHAN — sticky bar, progress rule, scroll spy
     ====================================================================== */
  function ulohan() {
    var bar = $(".ulohan");
    var guhit = $(".balumbon");
    var huli = 0, naka = false;

    function sukat() {
      var y = window.scrollY || 0;
      var kabuuan = doc.documentElement.scrollHeight - window.innerHeight;
      var bahagdan = kabuuan > 0 ? Math.min(1, y / kabuuan) : 0;

      if (guhit) guhit.style.width = (bahagdan * 100).toFixed(2) + "%";
      if (bar) bar.classList.toggle("lumiit", y > 90);

      var taas = $(".sa-taas");
      if (taas) taas.style.setProperty("--dami", (bahagdan * 100).toFixed(1) + "%");

      var kontrol = $(".kontrol-basa");
      if (kontrol) kontrol.classList.toggle("kita", y > 400);

      huli = y; naka = false;
    }
    window.addEventListener("scroll", function () {
      if (naka) return; naka = true; window.requestAnimationFrame(sukat);
    }, { passive: true });
    window.addEventListener("resize", sukat, { passive: true });
    sukat();
  }

  /* ======================================================================
     6. TALA-LAGUSAN — mobile navigation drawer
     ====================================================================== */
  function lagusan() {
    var pindutan = $(".hamon");
    var takip = $(".tala-lagusan");
    if (!pindutan || !takip) return;

    function itakda(bukas) {
      takip.classList.toggle("bukas", bukas);
      pindutan.setAttribute("aria-expanded", bukas ? "true" : "false");
      doc.body.style.overflow = bukas ? "hidden" : "";
      if (bukas) {
        var una = $("a", takip);
        if (una) window.setTimeout(function () { una.focus(); }, 260);
      }
    }
    pindutan.addEventListener("click", function () {
      itakda(!takip.classList.contains("bukas"));
    });
    takip.addEventListener("click", function (e) {
      if (e.target === takip || e.target.closest("a")) itakda(false);
    });
    doc.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && takip.classList.contains("bukas")) itakda(false);
    });
  }

  /* ======================================================================
     7. LANTAD — scroll reveals
     ====================================================================== */
  function lantad() {
    var mga = $$("[data-lantad]");
    if (!mga.length) return;

    if (tahimik || !("IntersectionObserver" in window)) {
      mga.forEach(function (el) { el.classList.add("lantad"); });
      return;
    }
    var io = new IntersectionObserver(function (mgaPasok) {
      mgaPasok.forEach(function (p) {
        if (!p.isIntersecting) return;
        p.target.classList.add("lantad");
        io.unobserve(p.target);
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -6% 0px" });

    mga.forEach(function (el) { io.observe(el); });

    /* number staggered groups */
    $$(".salitan").forEach(function (g) {
      Array.prototype.forEach.call(g.children, function (kid, i) {
        kid.style.setProperty("--i", i);
      });
    });
  }

  /* ======================================================================
     8. SELYO — the wax seal presses down
     ====================================================================== */
  function selyo() {
    var mga = $$(".aral");
    if (!mga.length) return;
    if (tahimik || !("IntersectionObserver" in window)) {
      mga.forEach(function (el) { el.classList.add("natatakan"); });
      return;
    }
    var io = new IntersectionObserver(function (p) {
      p.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add("natatakan");
        io.unobserve(e.target);
      });
    }, { threshold: 0.35 });
    mga.forEach(function (el) { io.observe(el); });
  }

  /* ======================================================================
     9. ULO-PAMAGAT — split the masthead into stampable letters
     ====================================================================== */
  function pamagat() {
    $$("[data-titik]").forEach(function (el) {
      var teksto = el.textContent.trim();
      el.textContent = "";
      el.setAttribute("aria-label", teksto);
      teksto.split("").forEach(function (ch, i) {
        var s = doc.createElement("span");
        s.className = "titik";
        s.setAttribute("aria-hidden", "true");
        s.style.setProperty("--i", i);
        s.textContent = ch === " " ? "\u00A0" : ch;
        el.appendChild(s);
      });
    });
  }

  /* ======================================================================
     10. LAGDA — a quill writes the tagline
     ====================================================================== */
  function lagda() {
    var lugar = $(".lagda-lugar");
    if (!lugar) return;
    var daan = $(".lagda-guhit", lugar);
    var panulat = $(".panulat", lugar);
    if (!daan) return;

    var haba = daan.getTotalLength();
    daan.style.setProperty("--haba", haba);
    daan.style.strokeDasharray = haba;

    if (tahimik) {
      daan.style.strokeDashoffset = 0;
      if (panulat) panulat.style.display = "none";
      return;
    }
    daan.style.strokeDashoffset = haba;
    if (panulat) panulat.style.opacity = 0;

    var tagal = 2600, simula = null;

    function hakbang(oras) {
      if (simula === null) simula = oras;
      var t = Math.min(1, (oras - simula) / tagal);
      var e = tuluyan(t);
      daan.style.strokeDashoffset = haba * (1 - e);

      if (panulat) {
        var punto = daan.getPointAtLength(haba * e);
        panulat.style.opacity = t < .97 ? 1 : (1 - (t - .97) / .03);
        panulat.setAttribute("transform",
          "translate(" + punto.x.toFixed(2) + "," + punto.y.toFixed(2) + ")");
      }
      if (t < 1) window.requestAnimationFrame(hakbang);
      else if (panulat) panulat.style.opacity = 0;
    }

    /* only start once the masthead has stamped in */
    window.setTimeout(function () {
      window.requestAnimationFrame(hakbang);
    }, 1050);
  }

  /* ======================================================================
     11. ALIKABOK — drifting dust in the lamplight
     ====================================================================== */
  function alikabok() {
    var c = $("#alikabok");
    if (!c || tahimik || maliit()) { if (c) c.remove(); return; }

    var ctx = c.getContext("2d");
    var w = 0, h = 0, mga = [], buhay = true;

    function laki() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = c.clientWidth; h = c.clientHeight;
      c.width = w * dpr; c.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function gawa() {
      var bilang = Math.min(70, Math.round(w * h / 26000));
      mga = [];
      for (var i = 0; i < bilang; i++) {
        mga.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: Math.random() * 1.5 + .35,
          vx: (Math.random() - .5) * .12,
          vy: -(Math.random() * .16 + .03),
          a: Math.random() * .5 + .12,
          p: Math.random() * Math.PI * 2
        });
      }
    }

    function guhit() {
      if (!buhay) return;
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < mga.length; i++) {
        var d = mga[i];
        d.p += .01;
        d.x += d.vx + Math.sin(d.p) * .16;
        d.y += d.vy;
        if (d.y < -8) { d.y = h + 8; d.x = Math.random() * w; }
        if (d.x < -8) d.x = w + 8;
        if (d.x > w + 8) d.x = -8;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(226, 196, 142," + (d.a * (.6 + .4 * Math.sin(d.p))).toFixed(3) + ")";
        ctx.fill();
      }
      window.requestAnimationFrame(guhit);
    }

    laki(); gawa(); guhit();
    window.addEventListener("resize", function () { laki(); gawa(); }, { passive: true });
    doc.addEventListener("visibilitychange", function () {
      buhay = !doc.hidden;
      if (buhay) window.requestAnimationFrame(guhit);
    });
  }

  /* ======================================================================
     13. LARAWAN — fall back to an engraved monogram if a photo is missing
     ====================================================================== */
  function larawan() {
    function palitan(img) {
      if (!img.parentNode) return;
      var pangalan = img.getAttribute("alt") || "";
      var inisyal = pangalan.split(/\s+/).filter(Boolean).slice(0, 2)
        .map(function (w) { return w.charAt(0).toUpperCase(); }).join("");
      var d = doc.createElement("div");
      d.className = "kamafeo__inisyal";
      d.setAttribute("aria-hidden", "true");
      d.textContent = inisyal || "GT";
      img.parentNode.replaceChild(d, img);
    }

    function suriin() {
      $$(".kamafeo img").forEach(function (img) {
        /* a lazy image that has not started loading yet is not a failure */
        if (img.complete && img.naturalWidth === 0) palitan(img);
      });
    }

    $$(".kamafeo img").forEach(function (img) {
      img.addEventListener("error", function () { palitan(img); });
    });

    /* the error may already have fired before this script ran */
    suriin();
    window.addEventListener("load", suriin);
    window.setTimeout(suriin, 1200);
  }

  /* ======================================================================
     15. GILID-TALAAN — build the contents rail and follow the reader
     ====================================================================== */
  function talaanGilid() {
    var rail = $(".gilid-talaan");
    if (!rail) return;
    var ol = $("ol", rail);
    var mga = $$(".sulatin[id]");
    if (!ol || !mga.length) { rail.remove(); return; }

    mga.forEach(function (art) {
      var h = $("h3", art);
      if (!h) return;
      var li = doc.createElement("li");
      var a = doc.createElement("a");
      a.href = "#" + art.id;
      a.textContent = h.textContent.trim();
      li.appendChild(a);
      ol.appendChild(li);
    });

    var mgaLink = $$("a", ol);
    if (!("IntersectionObserver" in window)) return;

    var io = new IntersectionObserver(function (pasok) {
      pasok.forEach(function (p) {
        var a = mgaLink.filter(function (l) {
          return l.getAttribute("href") === "#" + p.target.id;
        })[0];
        if (!a) return;
        if (p.isIntersecting) {
          mgaLink.forEach(function (l) { l.removeAttribute("aria-current"); });
          a.setAttribute("aria-current", "true");
        }
      });
    }, { rootMargin: "-18% 0px -68% 0px", threshold: 0 });

    mga.forEach(function (a) { io.observe(a); });
  }

  /* ======================================================================
     16. BANTAY-BAHAGI — highlight the current nav item on the home page
     ====================================================================== */
  function bantayBahagi() {
    var mga = $$("[data-bahagi]");
    if (!mga.length || !("IntersectionObserver" in window)) return;
    var mgaLink = $$('.tala a[href*="#"]');
    if (!mgaLink.length) return;

    var io = new IntersectionObserver(function (pasok) {
      pasok.forEach(function (p) {
        if (!p.isIntersecting) return;
        var id = p.target.id;
        mgaLink.forEach(function (l) {
          var tugma = (l.getAttribute("href") || "").split("#")[1] === id;
          if (tugma) l.setAttribute("aria-current", "true");
          else l.removeAttribute("aria-current");
        });
      });
    }, { rootMargin: "-30% 0px -58% 0px" });
    mga.forEach(function (s) { io.observe(s); });
  }

  /* ======================================================================
     17. KONTROL-BASA — back to top
     ====================================================================== */
  function kontrolBasa() {
    doc.addEventListener("click", function (e) {
      if (e.target.closest(".sa-taas")) {
        window.scrollTo({ top: 0, behavior: tahimik ? "auto" : "smooth" });
      }
    });
  }

  /* ======================================================================
     18. KAHON-TALAAN — the card catalogue (search)
     ====================================================================== */
  function kahonTalaan() {
    var takip = $("#kahon-talaan");
    if (!takip) return;
    var input = $("#hanap-titik");
    var listahan = $("#hanap-bunga");
    var walang = $("#hanap-wala");
    var mgaTsip = $$(".tsip", takip);
    var akda = (window.GUNITALA_AKDA || []).slice();
    var salain = "lahat";
    var nasa = -1;
    var kasalukuyan = [];

    function linisin(s) {
      return (s || "").toLowerCase()
        .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
        .replace(/['\u2019]/g, "");
    }

    akda.forEach(function (a) {
      a._h = linisin(a.pamagat + " " + a.mayAkda + " " + a.uri + " " + (a.buod || ""));
    });

    function hanapin(tanong) {
      var q = linisin(tanong).trim();
      var mga = akda.filter(function (a) {
        if (salain !== "lahat" && a.uriSlug !== salain) return false;
        if (!q) return true;
        return q.split(/\s+/).every(function (t) { return a._h.indexOf(t) !== -1; });
      });
      return mga.slice(0, 40);
    }

    function iguhit(tanong) {
      kasalukuyan = hanapin(tanong);
      nasa = kasalukuyan.length ? 0 : -1;
      listahan.innerHTML = "";

      kasalukuyan.forEach(function (a, i) {
        var li = doc.createElement("li");
        var link = doc.createElement("a");
        link.className = "bunga" + (i === 0 ? " pinili" : "");
        link.href = a.daan;
        link.innerHTML =
          '<span class="bunga__pamagat"></span>' +
          '<span class="bunga__uri"></span>' +
          '<span class="bunga__may-akda"></span>';
        $(".bunga__pamagat", link).textContent = a.pamagat;
        $(".bunga__uri", link).textContent = a.uri;
        $(".bunga__may-akda", link).textContent = "ni " + a.mayAkda;
        li.appendChild(link);
        listahan.appendChild(li);
      });

      walang.hidden = kasalukuyan.length > 0;
      var bilang = $("#hanap-bilang");
      if (bilang) {
        bilang.textContent = kasalukuyan.length +
          (kasalukuyan.length === 1 ? " akda" : " akda");
      }
    }

    function piliin(bago) {
      var mga = $$(".bunga", listahan);
      if (!mga.length) return;
      nasa = (bago + mga.length) % mga.length;
      mga.forEach(function (m, i) { m.classList.toggle("pinili", i === nasa); });
      mga[nasa].scrollIntoView({ block: "nearest" });
    }

    function buksan() {
      takip.classList.add("bukas");
      takip.setAttribute("aria-hidden", "false");
      doc.body.style.overflow = "hidden";
      window.setTimeout(function () { input.focus(); input.select(); }, 120);
      iguhit(input.value);
    }
    function isara() {
      takip.classList.remove("bukas");
      takip.setAttribute("aria-hidden", "true");
      doc.body.style.overflow = "";
    }

    doc.addEventListener("click", function (e) {
      if (e.target.closest("[data-hanap-pindutan]")) { e.preventDefault(); buksan(); }
      if (e.target === takip) isara();
      var t = e.target.closest(".tsip");
      if (t && takip.contains(t)) {
        salain = t.getAttribute("data-uri");
        mgaTsip.forEach(function (c) {
          c.setAttribute("aria-pressed", c === t ? "true" : "false");
        });
        iguhit(input.value);
        input.focus();
      }
    });

    input.addEventListener("input", function () { iguhit(input.value); });

    doc.addEventListener("keydown", function (e) {
      var bukas = takip.classList.contains("bukas");
      if ((e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey)) {
        e.preventDefault(); bukas ? isara() : buksan(); return;
      }
      if (!bukas && e.key === "/" &&
          !/^(INPUT|TEXTAREA|SELECT)$/.test(doc.activeElement.tagName)) {
        e.preventDefault(); buksan(); return;
      }
      if (!bukas) return;
      if (e.key === "Escape") { e.preventDefault(); isara(); }
      else if (e.key === "ArrowDown") { e.preventDefault(); piliin(nasa + 1); }
      else if (e.key === "ArrowUp") { e.preventDefault(); piliin(nasa - 1); }
      else if (e.key === "Enter") {
        var p = $(".bunga.pinili", listahan);
        if (p) { e.preventDefault(); p.click(); }
      }
    });
  }

  /* ======================================================================
     19. TALAAN NG AKDA — filterable index page
     ====================================================================== */
  function talaanNgAkda() {
    var lugar = $("#talaan-lahat");
    if (!lugar) return;
    var akda = (window.GUNITALA_AKDA || []);
    var mgaTsip = $$("[data-salain-uri]");
    var mgaTsipMakata = $$("[data-salain-makata]");
    var input = $("#talaan-hanap");
    var bilang = $("#talaan-bilang");
    var uri = "lahat", makata = "lahat";

    function linisin(s) {
      return (s || "").toLowerCase().normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "").replace(/['\u2019]/g, "");
    }

    function iguhit() {
      var q = linisin(input ? input.value : "").trim();
      var mga = akda.filter(function (a) {
        if (uri !== "lahat" && a.uriSlug !== uri) return false;
        if (makata !== "lahat" && a.mayAkdaSlug !== makata) return false;
        if (!q) return true;
        var h = linisin(a.pamagat + " " + a.mayAkda + " " + a.uri + " " + (a.buod || ""));
        return q.split(/\s+/).every(function (t) { return h.indexOf(t) !== -1; });
      });

      lugar.innerHTML = "";
      mga.forEach(function (a, i) {
        var el = doc.createElement("a");
        el.className = "tarheta tarheta--akda";
        el.href = a.daan;
        el.style.setProperty("--i", Math.min(i, 12));
        el.innerHTML =
          '<span class="tarheta__tab"></span>' +
          '<h3 class="tarheta__pamagat"></h3>' +
          '<p class="tarheta__kahulugan"></p>' +
          '<span class="tarheta__paa">' +
            '<span class="tarheta__bilang"></span>' +
            '<span class="tarheta__basahin">Basahin ' +
              '<svg aria-hidden="true"><use href="#i-palaso"/></svg></span>' +
          '</span>';
        $(".tarheta__tab", el).textContent = a.uri;
        $(".tarheta__pamagat", el).textContent = a.pamagat;
        $(".tarheta__kahulugan", el).textContent = a.buod || "";
        $(".tarheta__bilang", el).textContent = "ni " + a.mayAkda;
        lugar.appendChild(el);
      });

      if (bilang) {
        bilang.textContent = mga.length === 0
          ? "Hi Si Adam ito Idk ano yan sinesearch mo"
          : "Ipinapakita ang " + mga.length + " sa " + akda.length + " akda.";
      }
    }

    mgaTsip.forEach(function (t) {
      t.addEventListener("click", function () {
        uri = t.getAttribute("data-salain-uri");
        mgaTsip.forEach(function (c) {
          c.setAttribute("aria-pressed", c === t ? "true" : "false");
        });
        iguhit();
      });
    });
    mgaTsipMakata.forEach(function (t) {
      t.addEventListener("click", function () {
        makata = t.getAttribute("data-salain-makata");
        mgaTsipMakata.forEach(function (c) {
          c.setAttribute("aria-pressed", c === t ? "true" : "false");
        });
        iguhit();
      });
    });
    if (input) input.addEventListener("input", iguhit);
    iguhit();
  }

  /* ======================================================================
     SIMULA
     ====================================================================== */
  function simulan() {
    /* the text-size control is gone; drop any size a reader saved before */
    try { localStorage.removeItem("gunitala-sukat"); } catch (e) {}
    pamagat();
    larawan();
    talaanGilid();
    ulohan();
    lagusan();
    tabing();
    kontrolBasa();
    kahonTalaan();
    talaanNgAkda();
    bantayBahagi();
    alikabok();
    selyo();
    lantad();

    var nasimulan = false;
    function buhayin() {
      if (nasimulan) return;
      nasimulan = true;
      doc.body.classList.add("handa");
      lagda();
    }

    pasimula().then(buhayin);
    /* safety net: never leave the masthead hidden if a timer is dropped */
    window.setTimeout(buhayin, 4200);
  }

  if (doc.readyState === "loading") {
    doc.addEventListener("DOMContentLoaded", simulan);
  } else {
    simulan();
  }
})();
