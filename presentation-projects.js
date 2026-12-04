// Presentation, slide 4: Projects.
// Step 0: the "Projects" title blurs and fades in.
// Step 1 (right arrow / Space): the title blurs out; the "Project 01" pill, "One Structure, Every
//   Account" and its line blur in on the left, and the page enters from the right with the overview
//   and project details, each blurring in after the other.
// Step 2: the pill, title and line blur out and the three new account screens (Credit, Chequing,
//   Savings) blur in on the left in iPhones, one after another; the page swaps for the Context page.
// Steps 3–9 (feedback, competitive analysis, information architecture, design exploration, the
//   redesign, scalability, outcome & reflection): the
//   page swaps on the left; the right side changes to that step's visual (swapSide).
// Step 14 starts Project 02 (Today's Home, Tomorrow's App) with its own overview; 13 is its
//   introduction. Overviews: toOverview / toSide.
// Left arrow plays each step backwards.
// The deck calls enter / leave / replay / key / exit.
(function () {
  var slide = document.querySelector(".slide-projects");
  if (!slide) return;

  var title = slide.querySelector(".pj-title");
  var page = slide.querySelector(".ph-page");
  var pageShadow = slide.querySelector(".ph-page-shadow");
  var phones = Array.prototype.slice.call(slide.querySelectorAll(".pj-phone"));
  var mock = slide.querySelector(".pj-mock .phone-mock");
  var comp = slide.querySelector(".pj-comp:not(.pj-explore)");
  var cols = Array.prototype.slice.call(slide.querySelectorAll(".pj-comp:not(.pj-explore) .pj-col"));
  function list(sel) { return Array.prototype.slice.call(slide.querySelectorAll(sel)); }
  function bodyParts(n) { return list('.ph-page-body[data-step="' + n + '"] > *:not(dl), .ph-page-body[data-step="' + n + '"] .pj-detail'); }
  function setBody(n) { list(".ph-page-body").forEach(function (el) { el.classList.toggle("is-current", +el.dataset.step === n); }); }
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  var SMOOTH = "cubic-bezier(0.2, 0.8, 0.2, 1)";
  var OUT = "cubic-bezier(0.5, 0, 0.75, 0)";
  var running = [];
  var timers = [];
  var step = 0;
  var resetTimer = null;

  // Pressing on mid-animation: anything still blurring in keeps where it got to (its styles are
  // committed inline), so the blur-outs that follow start from there instead of popping to full first.
  // What isn't animated again straight away snaps to its end as before; the inline styles clear at the next stop.
  var committed = [];
  // State changes a transition makes partway through (the page moving sides, the body swapping, the
  // fan's classes): if the next press comes first, they're applied at once rather than dropped
  var pending = [];
  function later(fn, ms) {
    var t = { fn: fn };
    t.id = setTimeout(function () { t.done = true; fn(); }, ms);
    pending.push(t);
  }
  function stop() {
    if (!running.length && !pending.length && !timers.length) return;   // already stopped (key() stops first)
    committed.forEach(function (el) { el.style.opacity = ""; el.style.transform = ""; el.style.filter = ""; });
    committed = [];
    var held = [];
    running.forEach(function (a) {
      var el = a.effect && a.effect.target;
      if (el && a.playState === "running" && a.commitStyles) {
        try { a.commitStyles(); held.push(el); } catch (e) {}
      }
      a.cancel();
    });
    running = [];
    committed = held;
    Promise.resolve().then(function () {
      held.forEach(function (el) {
        // kept as it is while it, or what it sits in (the page, a visual), animates; cleared once those finish
        var anims = [];
        for (var n = el; n && n !== slide; n = n.parentElement) anims = anims.concat(n.getAnimations().filter(function (a) { return running.indexOf(a) >= 0; }));   // the slide's own, not CSS loops
        function clear() { if (committed !== held) return;   // (a later stop has taken over)
          el.style.opacity = ""; el.style.transform = ""; el.style.filter = ""; }
        if (!anims.length) clear();
        else Promise.all(anims.map(function (a) { return a.finished.catch(function () {}); })).then(clear);
      });
    });
    pending.forEach(function (t) { clearTimeout(t.id); if (!t.done) t.fn(); });
    pending = [];
    timers.forEach(clearTimeout);
    timers = [];
  }
  function anim(el, frames, delay, duration, easing, fill) {
    var a = el.animate(frames, { delay: delay, duration: reduced.matches ? 1 : duration, easing: easing, fill: fill || "both" });
    running.push(a);
    return a;
  }
  // A blur-out's start: where an interrupted blur-in left it (committed inline by stop()), else fully in
  function from(el, k) {
    if (committed.indexOf(el) < 0) return k;
    var f = {};
    for (var p in k) f[p] = el.style[p] || k[p];
    return f;
  }
  // Blur-ins end on filter "none" (not blur(0)): any filter on a parent stops the glass frosting
  function blurIn(el, delay, duration, from) {
    return anim(el, [
      { opacity: 0, transform: from, filter: "blur(16px)" },
      { opacity: 1, transform: "none", filter: "none" }
    ], delay, duration, SMOOTH, "backwards");
  }
  function blurOut(el, delay, duration, to) {
    return anim(el, [
      from(el, { opacity: 1, transform: "none", filter: "blur(0)" }),
      { opacity: 0, transform: to, filter: "blur(14px)" }
    ], delay, duration, OUT, "both");   // "both": it holds where it is through its delay (CSS may already hide it)
  }
  // The page blurs as it moves; its shadow copy keeps its drop-shadow filter, so it only fades and slides
  // dx: which side it slides in from / out to (60 = the right, -60 = the left)
  function pageIn(delay, fill, dx) {
    var from = "translateX(" + (dx || 60) + "px)";
    anim(page, [
      { opacity: 0, transform: from, filter: "blur(14px)" },
      { opacity: 1, transform: "none", filter: "none" }
    ], delay, 950, SMOOTH, fill || "both");
    anim(pageShadow, [
      { opacity: 0, transform: from },
      { opacity: 1, transform: "none" }
    ], delay, 950, SMOOTH, fill || "both");
  }
  function pageOut(delay, dx) {
    var to = "translateX(" + (dx || 60) + "px)";
    anim(page, [
      from(page, { opacity: 1, transform: "none", filter: "blur(0)" }),
      { opacity: 0, transform: to, filter: "blur(14px)" }
    ], delay, 650, OUT, "forwards");
    anim(pageShadow, [
      from(pageShadow, { opacity: 1, transform: "none" }),
      { opacity: 0, transform: to }
    ], delay, 650, OUT, "forwards");
  }

  function badge(show) { if (window.presentationBadge) window.presentationBadge(show); }

  // Each project starts with an overview step (its pill, title and line on the left, its page on
  // the right); the steps after it put the page on the left with a visual on the right
  var OVERVIEW = { 1: 1, 14: 2 };                      // step: project
  function projectOf(n) { return n >= 14 ? 2 : 1; }
  // The overviews open on their project's fanned phones (.is-fan hides the page, .is-fan-in shows the
  // phones of the project in data-fanp); the next press brings in the page
  function fanOn(p) { slide.dataset.fanp = p; slide.classList.add("is-fan", "is-fan-in"); }
  function headOf(p) { return list('.pj-head-set[data-project="' + p + '"] > *'); }
  function setHead(p) { list(".pj-head-set").forEach(function (el) { el.classList.toggle("is-current", +el.dataset.project === p); }); }

  function play() {
    stop();
    setIa(0); setScale(0); setBa(0);
    step = 0;
    badge(false);
    slide.classList.remove("is-detail", "is-context", "is-page-left", "is-pageless", "is-fan", "is-fan-in"); ovFocus = 0; setVisual(null);
    setHead(1);
    setBody(1);
    if (reduced.matches) return;
    blurIn(title, 150, 1100, "translateY(14px)");
  }

  function showProject() {
    step = 1;
    stop();
    badge(true);
    setHead(1);
    slide.classList.add("is-detail");
    blurOut(title, 0, 600, "translateY(-12px)");
    headOf(1).forEach(function (el, i) { blurIn(el, 480 + i * 160, 950, "translateY(14px)"); });
    ovFocus = 0;
    slide.dataset.fanp = 1;
    slide.classList.add("is-fan");
    later(function () { fanOn(1); }, 520);
  }

  function hideProject() {
    step = 0;
    stop();
    badge(false);
    slide.classList.remove("is-fan-in");
    headOf(1).reverse().forEach(function (el, i) { blurOut(el, i * 80, 550, "translateY(-10px)"); });
    blurIn(title, 520, 950, "translateY(14px)");
    later(function () { slide.classList.remove("is-detail", "is-fan"); }, 750);
  }

  // Overview → its neighbouring step (1 → 2, 12 → 13, or back 12 → 11): the heading out, that
  // step's visual in; the page leaves to the right and comes back on the left with its contents
  function toSide(from, to) {
    step = to;
    stop();
    var dir = to > from ? 1 : -1;
    slide.classList.add("is-context");
    setVisual(VISUAL[to]);
    setPageless(PAGELESS[to]);
    headOf(projectOf(from)).forEach(function (el, i) { blurOut(el, i * 60, 500, "translateY(-10px)"); });
    visualIn(VISUAL[to]).forEach(function (el, i) { blurIn(el, 380 + i * 140, 1000, "translateY(" + (28 * dir) + "px) scale(0.96)"); });
    if (slide.classList.contains("is-fan")) {                     // the phones leave; the page stays hidden until it comes in on the left
      slide.classList.remove("is-fan-in");
      later(function () { slide.classList.remove("is-fan"); }, 800);   // once the page's entrance (at 700ms) holds it
    }
    else pageOut(0);
    later(function () { setBody(bodyOf(to)); slide.classList.add("is-page-left"); }, 660);
    pageIn(700, "forwards", -60);
    bodyParts(bodyOf(to)).forEach(function (el, i) { blurIn(el, 1000 + i * 120, 800, "translateY(10px)"); });
  }

  // A step on the left → an overview (2 → 1, 11 → 12, or back 13 → 12): the visual out, the
  // project's heading in; the page leaves to the left and comes back on the right
  function toOverview(from, to, fan) {
    step = to;
    stop();
    var dir = to > from ? 1 : -1;
    var p = projectOf(to);
    slide.classList.remove("is-context");
    setPageless(false);
    setHead(p);
    var a = VISUAL[from];
    setVisual(null);
    visualOut(a).forEach(function (el, i) { blurOut(el, i * 70, 500, "translateY(" + (-20 * dir) + "px) scale(0.96)"); });
    headOf(p).forEach(function (el, i) { blurIn(el, 420 + i * 160, 950, "translateY(" + (14 * dir) + "px)"); });
    if (!PAGELESS[from]) pageOut(0, -60);
    later(function () { setBody(to); slide.classList.remove("is-page-left"); if (fan) fanOn(p); }, 660);
    if (fan) return;
    pageIn(700, PAGELESS[from] ? "both" : "forwards");
    bodyParts(to).forEach(function (el, i) { blurIn(el, 1000 + i * 90, 800, "translateY(10px)"); });
  }

  // Steps 2 and on: the page stays on the left and swaps; the right side shows a visual per step
  // (the three phones, one placeholder phone, or the competitors' grid). When the visual changes,
  // the old one blurs out and the new one blurs in.
    // 4 is the challenge and 5 the opportunity (both with the old account screens, which stay put); 7 and 8 are the competitive
  // analysis's sub-slides: the Big 6's tabs (pageless, keeps 6's page), then the old tabs
  var VISUAL = { 2: "phones", 3: "feedback", 4: "oldaccts", 5: "oldaccts", 6: "comp", 7: "big6", 8: "oldtabs", 9: "iacmp", 10: "explore", 11: "credcmp", 12: "scale", 13: "before-after", 15: "home", 16: "challenge", 17: "ia", 18: "compare", 19: "qa", 20: "fw", 21: "refresh", 22: "future", 23: "outcome" };
  var BODY = { 7: 6 };
  var PAGELESS = { 7: true };                         // the Big 6 mocks take the whole screen
  function setPageless(on) { slide.classList.toggle("is-pageless", !!on); }
  var LAST = 23;
  function bodyOf(n) { return BODY[n] || n; }
  var oldtabs = slide.querySelector(".pj-oldtabs");
  var big6 = slide.querySelector(".pj-big6");
  var home = slide.querySelector(".pj-home");
  var VIS_IN = {
    phones: phones,
    mock: [mock],
    comp: cols,
    oldtabs: list(".pj-oldtabs .ob-phone, .pj-oldtabs .pt-outline"),
    big6: list(".pj-b6-phone, .pj-caption"),
    home: list(".pj-home-phone")
  };
  var VIS_OUT = { phones: phones, mock: [mock], comp: [comp], oldtabs: [oldtabs], big6: [big6], home: [home] };
  // Project 02's later visuals: a .pj-vis[data-vis] each, its .pj-in pieces blurring in in order
  function visualIn(v) { return VIS_IN[v] || list('.pj-vis[data-vis="' + v + '"] .pj-in'); }
  function visualOut(v) { return VIS_OUT[v] || list('.pj-vis[data-vis="' + v + '"]'); }
  function setVisual(v) { if (v) slide.dataset.visual = v; else delete slide.dataset.visual; }

  function swapSide(from, to) {
    step = to;
    stop();
    credClose();
    var dir = to > from ? 1 : -1;
    var a = VISUAL[from], b = VISUAL[to];
    if (a !== b) {
      setVisual(b);
      visualOut(a).forEach(function (el, i) { blurOut(el, i * 60, 500, "translateY(" + (-16 * dir) + "px) scale(0.96)"); });
      visualIn(b).forEach(function (el, i) { blurIn(el, 380 + i * 140, 1050, "translateY(" + (36 * dir) + "px) scale(0.96)"); });
    }
    setPageless(PAGELESS[to]);
    if (PAGELESS[to]) { if (!PAGELESS[from]) pageOut(0, -60); return; }   // the page steps aside
    if (PAGELESS[from]) {                              // the page comes back
      setBody(bodyOf(to));
      pageIn(300, "both", -60);
      bodyParts(bodyOf(to)).forEach(function (el, i) { blurIn(el, 600 + i * 110, 800, "translateY(10px)"); });
      return;
    }
    if (bodyOf(from) === bodyOf(to)) return;          // same page: only the visual changes
    pageOut(0, -60);
    later(function () { setBody(bodyOf(to)); }, 660);
    pageIn(700, "forwards", -60);
    bodyParts(bodyOf(to)).forEach(function (el, i) { blurIn(el, 1000 + i * 110, 800, "translateY(10px)"); });
  }


  // The two grids (competitive analysis, design exploration): click a phone to open its whole screen
  // in a lightbox; Escape, the close button or a click outside closes it (and the arrows wait)
  var lb = document.createElement("div");
  lb.className = "pj-lb";
  lb.setAttribute("role", "dialog");
  lb.setAttribute("aria-modal", "true");
  lb.setAttribute("aria-label", "Screen preview");
  lb.innerHTML = '<div class="pj-lb-frame"><img alt=""></div><button class="pj-lb-close" type="button" aria-label="Close">\u00d7</button>';
  document.body.appendChild(lb);
  var lbFrame = lb.querySelector(".pj-lb-frame"), lbImg = lbFrame.querySelector("img"), lbFrom = null;
  function lbOpen(src, from) {
    lbFrom = from;
    lbImg.src = src;
    lb.classList.remove("is-long");
    function size() { lb.classList.toggle("is-long", lbImg.naturalHeight > lbImg.naturalWidth * 2.4); }
    if (lbImg.complete) size(); else lbImg.onload = size;
    lbFrame.scrollTop = 0;
    lb.classList.add("is-open");
    lb.querySelector(".pj-lb-close").focus({ preventScroll: true });
  }
  function lbClose() {
    if (!lb.classList.contains("is-open")) return;
    lb.classList.remove("is-open");
    if (lbFrom && lbFrom.focus) lbFrom.focus({ preventScroll: true });
  }
  list(".pj-comp .phone-mock").forEach(function (ph) {
    var img = ph.querySelector("img");
    if (!img) return;
    ph.tabIndex = -1;
    ph.addEventListener("click", function (e) { e.stopPropagation(); lbOpen(img.dataset.full || img.getAttribute("src"), ph); });
  });
  lb.addEventListener("click", function (e) { if (!lbFrame.contains(e.target)) lbClose(); });
  window.addEventListener("keydown", function (e) {
    if (!lb.classList.contains("is-open")) return;
    if (e.key === "Escape") lbClose();
    if (e.key === "Escape" || /^Arrow|^Page| /.test(e.key) && e.key !== "ArrowUp" && e.key !== "ArrowDown") { e.preventDefault(); }
    e.stopPropagation();
  }, true);

  // The Redesign's scrollable phones: the header's line shows once the screen is scrolled
  list(".pj-scrl").forEach(function (scr) {
    var body = scr.querySelector(":scope > .pj-scrl-body");
    body.addEventListener("scroll", function () { scr.classList.toggle("is-scrolled", body.scrollTop > 2); }, { passive: true });
  });
  // ...and the new one is tappable: [data-open] shows that screen or sheet, [data-close] hides it
  var credNew = slide.querySelector(".pj-cred-new");
  var credOld = slide.querySelector(".pj-cred-old");
  function oldTab(k) {
    list(".pj-cred-old [data-otab]").forEach(function (t) { t.classList.toggle("is-on", t.dataset.otab === k); });
    list(".pj-cred-old [data-opanel]").forEach(function (p) { p.classList.toggle("is-on", p.dataset.opanel === k); });
  }
  function oldAcc(open) {
    var b = slide.querySelector(".pj-cred-old [data-acc]");
    if (!b) return;
    b.classList.toggle("is-open", open);
    b.setAttribute("aria-expanded", open ? "true" : "false");
    slide.querySelector(".pj-cred-old .pj-acc").classList.toggle("is-open", open);
  }
  function credClose() {
    list(".pj-cred-new .pj-cs.is-open").forEach(function (el) { el.classList.remove("is-open"); });
    oldAcc(false);
    oldTab("t");
  }
  // The old one: "View details" opens and closes its rows, and the tabs switch
  if (credOld) credOld.addEventListener("click", function (e) {
    var acc = e.target.closest("[data-acc]"), tab = e.target.closest("[data-otab]");
    if (acc) oldAcc(!acc.classList.contains("is-open"));
    else if (tab) oldTab(tab.dataset.otab);
  });
  if (credNew) credNew.addEventListener("click", function (e) {
    var open = e.target.closest("[data-open]"), close = e.target.closest("[data-close]");
    if (open) {
      var sub = credNew.querySelector('.pj-cs[data-sub="' + open.dataset.open + '"]');
      var body = sub.querySelector(".pj-scrl-body");
      if (body) body.scrollTop = 0;
      sub.classList.remove("is-scrolled");
      sub.classList.add("is-open");
    } else if (close) close.closest(".pj-cs").classList.remove("is-open");
  });

  // Information Architecture (step 9): the arrows first step through its four categories, lighting
  // each one's outlines on the phones and its row on the page (data-ia, CSS does the rest)
  var IA_STEP = 9, iaFocus = 0;
  function setIa(n) { iaFocus = n; if (n) slide.dataset.ia = n; else delete slide.dataset.ia; }

  // Scalability (step 12): the four accounts open in one row; the next press moves them into the grid
  // beside the shared hierarchy (data-scale). The row is worked out from the grid: each phone's offset
  // and scale from its grid place to its place in a centred row
  var SCALE_STEP = 12, scaleFocus = 0;
  var scaleVis = slide.querySelector(".pj-scale");
  function setScale(n) { scaleFocus = n; if (n) slide.dataset.scale = n; else delete slide.dataset.scale; }
  function layoutScale() {
    if (!scaleVis) return;
    var figs = list(".pj-sc-fig");
    figs.forEach(function (f) { f.style.transition = "none"; f.style.transform = "none"; });
    var v = scaleVis.getBoundingClientRect();
    var rects = figs.map(function (f) { return f.getBoundingClientRect(); });
    var gap = Math.max(24, v.width * 0.035);
    var w = Math.min((v.width - 96 - gap * 3) / 4, (v.height * 0.62) / 2.3);
    var s = w / rects[0].width;
    var start = v.left + v.width / 2 - (w * 4 + gap * 3) / 2;
    // The row's phones sit on the middle of the page (top 112px, bottom 104px on the slide)
    var sr = slide.getBoundingClientRect();
    var cy = sr.top + (112 + sr.height - 104) / 2;
    figs.forEach(function (f, i) {
      var r = rects[i];
      var ph = f.querySelector(".phone-mock").getBoundingClientRect();
      var off = (ph.top + ph.height / 2) - (r.top + r.height / 2);   // the phone's centre from the figure's, scaled with it
      f.style.setProperty("--tx", (start + w / 2 + i * (w + gap) - (r.left + r.width / 2)) + "px");
      f.style.setProperty("--ty", (cy - (r.top + r.height / 2) - off * s) + "px");
      f.style.setProperty("--s", s);
    });
    void scaleVis.offsetWidth;
    figs.forEach(function (f) { f.style.transition = ""; f.style.transform = ""; });
  }
  layoutScale();
  window.addEventListener("resize", layoutScale);

  // Outcome (step 13): it opens on the old accounts; the next press slides in the new ones (data-ba)
  var BA_STEP = 13, baFocus = 0;
  function setBa(n) { baFocus = n; if (n) slide.dataset.ba = n; else delete slide.dataset.ba; }

  // An overview's two views: the fanned phones (0), then the page (1)
  var ovFocus = 0;
  function setOv(n) {
    ovFocus = n;
    stop();
    if (n) {
      slide.classList.remove("is-fan", "is-fan-in");
      pageIn(250);
      bodyParts(step).forEach(function (el, i) { blurIn(el, 500 + i * 90, 800, "translateY(10px)"); });
    } else {
      pageOut(0);
      var p = projectOf(step);
      later(function () { fanOn(p); }, 300);
    }
  }

  // Returns true when the slide used the key (otherwise the deck can use it)
  function key(e) {
    var fwd = e.key === "ArrowRight" || e.key === " ";
    var back = e.key === "ArrowLeft";
    if (fwd || back) stop();                             // settle the last transition before reading its state
    if (step === IA_STEP) {
      if (fwd && iaFocus < 4) { setIa(iaFocus + 1); return true; }
      if (back && iaFocus > 0) { setIa(iaFocus - 1); return true; }
    }
    if (step === SCALE_STEP) {
      if (fwd && scaleFocus < 1) { setScale(1); return true; }
      if (back && scaleFocus > 0) { setScale(0); return true; }
    }
    if (step === BA_STEP) {
      if (fwd && baFocus < 1) { setBa(1); return true; }
      if (back && baFocus > 0) { setBa(0); return true; }
    }
    if (OVERVIEW[step]) {
      if (fwd && ovFocus < 1) { setOv(1); return true; }
      if (back && ovFocus > 0) { setOv(0); return true; }
    }
    if (fwd && step === 0) { showProject(); return true; }
    if (back && step === 1) { hideProject(); return true; }
    var to = fwd ? step + 1 : back ? step - 1 : -1;
    if (to < 1 || to > LAST) return false;
    // A step with sub-steps keeps its last state while it blurs out; it resets once it's gone
    var from = step;
    setIa(to === IA_STEP && from > IA_STEP ? 4 : 0);   // back onto it lands on the last category (reset at once: it also dims the page's list)
    if (to === SCALE_STEP) { setScale(from > SCALE_STEP ? 1 : 0); layoutScale(); }
    if (to === BA_STEP) setBa(from > BA_STEP ? 1 : 0);
    if (OVERVIEW[to]) ovFocus = from > to ? 1 : 0;      // back onto an overview lands on its page; forward, on its phones
    if (OVERVIEW[to]) toOverview(step, to, !ovFocus);
    else if (OVERVIEW[step]) toSide(step, to);
    else swapSide(step, to);
    if (from === SCALE_STEP || from === BA_STEP) {
      later(function () {
        if (from === SCALE_STEP) setScale(0);
        if (from === BA_STEP) setBa(0);
      }, 900);
    }
    return true;
  }

  // Leaving for a next slide: whatever is showing blurs and fades out, then done() switches
  function exit(done) {
    stop();
    if (reduced.matches) { done(); return; }
    if (step === 0) blurOut(title, 0, 600, "translateY(-12px)");
    else if (OVERVIEW[step]) {
      headOf(OVERVIEW[step]).forEach(function (el, i) { blurOut(el, i * 70, 550, "translateY(-10px)"); });
      if (!ovFocus) slide.classList.remove("is-fan-in"); else pageOut(80);
    } else {
      visualOut(VISUAL[step]).forEach(function (el, i) { blurOut(el, i * 70, 550, "translateY(-10px)"); });
      if (!PAGELESS[step]) pageOut(80, -60);
    }
    timers.push(setTimeout(done, 780));
  }

  function reset() { stop(); lbClose(); credClose(); setIa(0); setScale(0); setBa(0); step = 0; slide.classList.remove("is-detail", "is-context", "is-page-left", "is-pageless", "is-fan", "is-fan-in"); ovFocus = 0; setVisual(null); setHead(1); setBody(1); }

  // Straight to a step (the menu's shortcuts): set that step's state, then its pieces blur in
  function jumpTo(n) {
    if (n === 0) { play(); return; }
    stop();
    setIa(0); setScale(0); setBa(0); credClose();
    if (n === SCALE_STEP) layoutScale();
    step = n;
    badge(true);
    var side = !OVERVIEW[n];
    slide.classList.add("is-detail");
    slide.classList.toggle("is-context", side);
    slide.classList.toggle("is-page-left", side);
    setHead(projectOf(n));
    setVisual(side ? VISUAL[n] : null);
    setBody(bodyOf(n));
    setPageless(PAGELESS[n]);
    ovFocus = 0;
    if (OVERVIEW[n]) fanOn(projectOf(n)); else slide.classList.remove("is-fan", "is-fan-in");
    if (OVERVIEW[n] && !reduced.matches) headOf(projectOf(n)).forEach(function (el, i) { blurIn(el, 150 + i * 140, 950, "translateY(14px)"); });
    if (OVERVIEW[n]) return;
    if (reduced.matches) return;
    if (!side) headOf(projectOf(n)).forEach(function (el, i) { blurIn(el, 150 + i * 140, 950, "translateY(14px)"); });
    else visualIn(VISUAL[n]).forEach(function (el, i) { blurIn(el, 250 + i * 140, 1050, "translateY(36px) scale(0.96)"); });
    if (PAGELESS[n]) return;
    pageIn(100, "both", side ? -60 : 60);
    bodyParts(bodyOf(n)).forEach(function (el, i) { blurIn(el, 400 + i * 110, 800, "translateY(10px)"); });
  }


  window.slideControllers = window.slideControllers || {};
  window.slideControllers.projects = {
    exit: exit,
    jumpTo: jumpTo,
    getStep: function () { return step; },
    enter: function (opts) {
      clearTimeout(resetTimer);
      if (opts && opts.step != null) jumpTo(opts.step); else play();
    },
    leave: function () { resetTimer = setTimeout(reset, 600); },
    replay: play,
    key: key
  };
})();
