// The Growth Door v3 — header shadow, year, hero entrance, scroll reveals,
// progress bar, magnetic CTAs. Vanilla JS only; page content is fully
// visible when JS is disabled (the inline head script adds a `js` class
// and only then does CSS hide pre-reveal states).
(function () {
  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Sticky header shadow once the page scrolls.
  var header = document.querySelector('.site-header');
  if (header) {
    var onHeaderScroll = function () {
      header.style.boxShadow = window.scrollY > 8 ? '0 4px 18px rgba(22,40,63,0.10)' : 'none';
    };
    window.addEventListener('scroll', onHeaderScroll, { passive: true });
    onHeaderScroll();
  }

  // Footer year auto-update.
  var year = document.querySelector('.copyright');
  if (year) {
    year.textContent = year.textContent.replace('2026', String(new Date().getFullYear()));
  }

  // Scroll progress bar (rAF-throttled, transform-only).
  var progress = document.getElementById('scrollProgress');
  if (progress) {
    var ticking = false;
    var updateProgress = function () {
      var max = root.scrollHeight - window.innerHeight;
      var ratio = max > 0 ? window.scrollY / max : 0;
      progress.style.transform = 'scaleX(' + Math.min(ratio, 1) + ')';
      ticking = false;
    };
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(updateProgress); }
    }, { passive: true });
    updateProgress();
  }

  // Hero entrance: staggered fade-up once the DOM is ready.
  var heroItems = document.querySelectorAll('.hero-anim');
  heroItems.forEach(function (el, i) { el.style.setProperty('--d', i * 110); });
  window.requestAnimationFrame(function () {
    window.requestAnimationFrame(function () {
      heroItems.forEach(function (el) { el.classList.add('in'); });
    });
  });
  // Safety net: if rAF is throttled (background tab), show the hero anyway.
  window.setTimeout(function () {
    heroItems.forEach(function (el) { el.classList.add('in'); });
  }, 600);

  // Scroll reveals with per-group stagger. Elements are revealed as soon as
  // they approach the viewport; a fallback reveals anything missed.
  var revealEls = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  if (revealEls.length) {
    if (reduceMotion || !('IntersectionObserver' in window)) {
      revealEls.forEach(function (el) { el.classList.add('in'); });
    } else {
      var staggerGroups = {};
      var dirs = ['from-left', 'from-up', 'from-right', 'from-zoom'];
      revealEls.forEach(function (el) {
        var parent = el.parentElement;
        var key = parent ? Array.prototype.indexOf.call(document.querySelectorAll('*'), parent) : 0;
        staggerGroups[key] = (staggerGroups[key] || 0) + 1;
        el.style.setProperty('--d', Math.min(staggerGroups[key] - 1, 5) * 90);
        if (!el.classList.contains('from-left') && !el.classList.contains('from-right') && !el.classList.contains('from-zoom')) {
          el.classList.add(dirs[(staggerGroups[key] - 1) % 4]);
        }
      });
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
      revealEls.forEach(function (el) { observer.observe(el); });
      // Safety net: never leave content hidden if the observer misfires.
      window.setTimeout(function () {
        revealEls.forEach(function (el) {
          if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add('in');
        });
      }, 2500);
    }
  }

  // Magnetic effect on primary CTAs — desktop fine pointers only.
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (finePointer && !reduceMotion) {
    document.querySelectorAll('.magnetic').forEach(function (btn) {
      btn.addEventListener('pointermove', function (e) {
        var r = btn.getBoundingClientRect();
        var x = (e.clientX - r.left - r.width / 2) / r.width;
        var y = (e.clientY - r.top - r.height / 2) / r.height;
        btn.style.transform = 'translate(' + (x * 8).toFixed(1) + 'px,' + (y * 6).toFixed(1) + 'px)';
      });
      btn.addEventListener('pointerleave', function () { btn.style.transform = ''; });
    });
  }
})();

// Mobile menu toggle (header hamburger) — no-op on pages without one.
(function () {
  var btn = document.getElementById('menuToggle');
  var nav = document.getElementById('mobileNav');
  if (!btn || !nav) return;
  btn.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });
  nav.addEventListener('click', function (e) {
    if (e.target.tagName === 'A') { nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }
  });
})();

// Hero sliders: any .gd-slider box rotates its .gd-stack children together.
(function () {
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('.gd-slider').forEach(function (box) {
    var stacks = box.querySelectorAll('.gd-stack');
    if (!stacks.length || !stacks[0].children.length) return;
    var n = stacks[0].children.length;
    if (n < 2) return;
    var dots = box.querySelector('.slider-dots');
    var idx = 0, timer = null;
    function show(i) {
      idx = ((i % n) + n) % n;
      stacks.forEach(function (st) {
        for (var k = 0; k < st.children.length; k++) st.children[k].classList.toggle('active', k === idx);
      });
      if (dots) for (var d = 0; d < dots.children.length; d++) dots.children[d].classList.toggle('active', d === idx);
    }
    if (dots) {
      for (var d = 0; d < n; d++) {
        var b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('aria-label', 'Show slide ' + (d + 1));
        (function (dd) { b.addEventListener('click', function () { show(dd); restart(); }); })(d);
        dots.appendChild(b);
      }
    }
    function restart() {
      if (timer) clearInterval(timer);
      if (!reduceMotion) timer = setInterval(function () { show(idx + 1); }, 5200);
    }
    box.addEventListener('pointerenter', function () { if (timer) clearInterval(timer); });
    box.addEventListener('pointerleave', restart);
    show(0); restart();
  });
})();
/* The Growth Door enquiry attribution + enquiry form, 2026-12-14 v8.
   Clicks are not enquiries. No name/phone/email/message is sent to GA4 or
   to the click endpoint. Form PII goes only to the enquiry endpoint, which
   creates the CRM lead server-side. WhatsApp text gains "Ref: TGD-XXXXXX".
   v6 fix: every WhatsApp link is decorated with its ref at page load (not
   only on click), so floating buttons and SVG-icon clicks always carry it. */
(function () {
  var ENDPOINT = "https://growth.201.18.205.13.sslip.io/api/attribution/event";
  var FORM_ENDPOINT = "https://growth.201.18.205.13.sslip.io/api/enquiry/form";
  function rnd(n){var s="",c="ABCDEFGHJKLMNPQRSTUVWXYZ23456789";for(var i=0;i<n;i++)s+=c[Math.floor(Math.random()*c.length)];return s;}
  function store(k,v){try{if(v!==undefined)sessionStorage.setItem(k,JSON.stringify(v));var x=sessionStorage.getItem(k);return x?JSON.parse(x):null;}catch(e){return v||null;}}
  var qs = new URLSearchParams(location.search);
  var utm = {};
  ["utm_source","utm_medium","utm_campaign","utm_term","utm_content"].forEach(function(k){if(qs.get(k))utm[k]=qs.get(k).slice(0,120);});
  var refHost = "";
  try { refHost = document.referrer ? new URL(document.referrer).hostname : ""; } catch(e) {}
  var first = store("tgd_attr_first");
  if (!first) {
    var source = utm.utm_source || (/(^|\.)google\./.test(refHost) ? "google" :
      /(^|\.)bing\./.test(refHost) ? "bing" : refHost ? refHost : "direct");
    var medium = utm.utm_medium || (source==="google"||source==="bing" ? "organic" : refHost ? "referral" : "none");
    first = { landing_page: location.pathname, referrer_host: refHost, source: source,
      medium: medium, campaign: utm.utm_campaign || "", utm: utm,
      session_ref: "s-" + rnd(10).toLowerCase() };
    store("tgd_attr_first", first);
  }
  function serviceKey(path){
    var map=[["whatsapp-crm","whatsapp_crm"],["growmo-crm","growmo_crm"],["crm-bundle","crm_bundle"],
      ["ai-automation","ai_automation"],["business-website","website_development"],
      ["ecommerce","ecommerce_website"],["seo","seo_aeo_geo"],["social-media","social_media_marketing"],
      ["performance-marketing","performance_marketing"],["saas","saas_development"],
      ["app-development","app_development"],["landing-page","landing_page"],["poster","poster_creative"],
      ["video-editing","video_editing"],["linkedin","linkedin_branding"],["growmo-academy","growmo_academy"],
      ["google-business","google_business_profile"],["growth-bundle","growth_bundle"]];
    for (var i=0;i<map.length;i++) if (path.indexOf(map[i][0])>-1) return map[i][1];
    return path==="/" ? "homepage" : "";
  }
  var lastSent = {};
  function send(type, label, refCode, svc){
    var key = type + "|" + location.pathname + "|" + (refCode || label || "");
    var now = Date.now();
    if (lastSent[key] && now - lastSent[key] < 3000) return;
    lastSent[key] = now;
    var payload = { event_type: type,
      dedupe_key: first.session_ref + ":" + type + ":" + now + ":" + rnd(4),
      ref_code: refCode || "", session_ref: first.session_ref,
      service_key: svc || serviceKey(location.pathname),
      page_path: location.pathname, landing_page: first.landing_page,
      referrer_host: first.referrer_host, source: first.source, medium: first.medium,
      campaign: first.campaign || "", term: (first.utm||{}).utm_term || "",
      content: (first.utm||{}).utm_content || "", utm: first.utm || {},
      cta_label: (label||"").replace(/\s+/g," ").trim().slice(0,80) };
    /* v8: GA4 first, explicit beacon transport. Two real WhatsApp clicks
       (TGD-XAK95S, TGD-URP3YN) never reached GA4 Realtime while
       form_submit in the same session did. Difference: the click opens
       WhatsApp in a new tab and backgrounds this page, so gtag's default
       batched transport can sit unflushed in the hidden tab; the form
       stays on-page and flushes. transport_type "beacon" makes gtag use
       navigator.sendBeacon immediately, and send_to pins the property. */
    try {
      if (window.gtag) gtag("event", type, { send_to: "G-VDMYXVLXEF",
        transport_type: "beacon",
        source: payload.source, medium: payload.medium,
        campaign: payload.campaign || "(none)", landing_page: payload.landing_page,
        page_path: payload.page_path, service_key: payload.service_key,
        cta_label: payload.cta_label, ref_code: payload.ref_code || "(none)" });
    } catch(e) {}
    try {
      var body = JSON.stringify(payload);
      /* v7: dual transport. One real click (TGD-XAK95S) reached WhatsApp
         with its ref but its single sendBeacon never landed, while the
         endpoint itself was healthy. Send beacon AND keepalive fetch with
         the SAME dedupe_key; server inserts on-conflict-do-nothing, so
         exactly one row results whichever transport arrives. One delayed
         retry if the fetch fails. */
      if (navigator.sendBeacon) {
        try { navigator.sendBeacon(ENDPOINT, new Blob([body],{type:"text/plain"})); } catch(e) {}
      }
      var post = function(){
        return fetch(ENDPOINT,{method:"POST",body:body,
          headers:{"Content-Type":"text/plain"},keepalive:true})
          .then(function(r){ if (!r.ok) throw new Error("beacon " + r.status); });
      };
      post().catch(function(){
        setTimeout(function(){ post().catch(function(){}); }, 1200);
      });
    } catch(e) {}
  }
  function isWhatsApp(href){ return href && (href.indexOf("wa.me/") > -1 || href.indexOf("api.whatsapp.com") > -1); }
  function decorate(a){
    if (!a || !isWhatsApp(a.href)) return "";
    if (a.dataset && a.dataset.tgdRef) return a.dataset.tgdRef;
    var ref = "TGD-" + rnd(6);
    try {
      var u = new URL(a.href);
      var text = u.searchParams.get("text") || "Hi The Growth Door";
      var existing = text.match(/Ref: (TGD-[A-Z0-9]{6})/);
      if (existing) ref = existing[1];
      else u.searchParams.set("text", text + "\nRef: " + ref);
      a.href = u.toString();
      if (a.dataset) a.dataset.tgdRef = ref;
    } catch(err) {}
    return ref;
  }
  function decorateAll(root){
    var links = (root || document).querySelectorAll ?
      (root || document).querySelectorAll('a[href*="wa.me/"], a[href*="api.whatsapp.com"]') : [];
    for (var i=0;i<links.length;i++) decorate(links[i]);
  }
  decorateAll(document);
  if (window.MutationObserver && document.body) {
    new MutationObserver(function(muts){
      muts.forEach(function(m){ m.addedNodes.forEach(function(n){
        if (n.nodeType === 1) { if (n.tagName === "A") decorate(n); decorateAll(n); }
      }); });
    }).observe(document.body, {childList:true, subtree:true});
  }
  /* Form-driven WhatsApp opens (window.open) also gain a ref + click beacon. */
  var nativeOpen = window.open;
  window.open = function(url, target, features){
    try {
      if (typeof url === "string" && isWhatsApp(url) && url.indexOf("Ref%3A%20TGD-") === -1 && url.indexOf("Ref: TGD-") === -1) {
        var ref = "TGD-" + rnd(6);
        var u = new URL(url);
        var text = u.searchParams.get("text") || "Hi The Growth Door";
        u.searchParams.set("text", text + "\nRef: " + ref);
        url = u.toString();
        send("whatsapp_click", "form whatsapp open", ref);
      }
    } catch(e) {}
    return nativeOpen.call(window, url, target, features);
  };
  /* v7: pointerdown fires before navigation/new-tab handling can race the
     click; lastSent suppression makes the following click a no-op. */
  document.addEventListener("pointerdown", function (e) {
    var a = e.target && e.target.closest ? e.target.closest("a") : null;
    if (!a || !a.href) return;
    var label = (a.textContent || "").trim() || a.getAttribute("aria-label") || "";
    if (isWhatsApp(a.href)) send("whatsapp_click", label || "whatsapp button", decorate(a));
    else if (a.href.indexOf("tel:") === 0) send("call_click", label, "");
  }, true);
  document.addEventListener("click", function (e) {
    var a = e.target && e.target.closest ? e.target.closest("a") : null;
    if (!a || !a.href) return;
    var href = a.href;
    var label = (a.textContent || "").trim() || a.getAttribute("aria-label") || "";
    if (isWhatsApp(href)) {
      var ref = decorate(a);
      send("whatsapp_click", label || "whatsapp button", ref);
    } else if (href.indexOf("tel:") === 0) {
      send("call_click", label, "");
    } else if (/book|demo|schedule|consult/i.test(label + " " + href)) {
      send("booking_click", label, "");
    }
  }, true);
  document.addEventListener("submit", function (e) {
    var form = e.target;
    if (form.classList && form.classList.contains("tgd-enquiry-form")) return;
    var svc = "";
    try { var sel = form.querySelector("select[name=service]"); if (sel) svc = serviceKey(sel.value.toLowerCase().replace(/\s+/g,"-")); } catch(err) {}
    send("form_submit", form.id || "form", "", svc);
  }, true);

  /* ---- Enquiry form: CRM lead with attribution, WhatsApp stays available ---- */
  function formRef(){ return "TGD-" + rnd(6); }
  document.querySelectorAll(".tgd-enquiry-form").forEach(function(form){
    var status = form.querySelector(".tgd-form-status");
    var button = form.querySelector('button[type="submit"]');
    var submissionId = first.session_ref + ":" + Date.now() + ":" + rnd(6);
    form.addEventListener("submit", function(e){
      e.preventDefault(); e.stopPropagation();
      if (button && button.disabled) return;
      var fd = new FormData(form);
      var payload = {
        name: (fd.get("name")||"").toString().trim(),
        email: (fd.get("email")||"").toString().trim(),
        phone: (fd.get("phone")||"").toString().trim(),
        location: (fd.get("location")||"").toString().trim(),
        service: (fd.get("service")||"").toString().trim(),
        message: (fd.get("message")||"").toString().trim(),
        company_website: (fd.get("company_website")||"").toString().trim(),
        submission_id: submissionId, ref_code: formRef(),
        session_ref: first.session_ref, source: first.source, medium: first.medium,
        campaign: first.campaign || "", landing_page: first.landing_page,
        page_path: location.pathname, referrer_host: first.referrer_host,
        utm: first.utm || {}
      };
      if (status) { status.textContent = "Sending your enquiry..."; status.className = "tgd-form-status"; }
      if (button) { button.disabled = true; button.textContent = "Sending..."; }
      fetch(FORM_ENDPOINT, {method:"POST", body: JSON.stringify(payload),
        headers:{"Content-Type":"text/plain"}})
        .then(function(r){ return r.json().then(function(j){ return {ok:r.ok, j:j}; }); })
        .then(function(res){
          if (res.ok && res.j.ok) {
            send("form_submit", "enquiry form", res.j.ref_code || payload.ref_code);
            if (status) {
              status.textContent = "Thank you. Your enquiry is saved" +
                (res.j.ref_code ? " (Ref: " + res.j.ref_code + ")" : "") +
                ". We reply during working hours, Monday to Saturday. Prefer faster? Use the WhatsApp button.";
              status.className = "tgd-form-status ok";
            }
            form.reset();
            submissionId = first.session_ref + ":" + Date.now() + ":" + rnd(6);
          } else {
            var fields = res.j.fields || {};
            var firstError = Object.keys(fields).map(function(k){ return fields[k]; })[0];
            if (status) {
              status.textContent = firstError || res.j.error ||
                "We could not save your enquiry. Please WhatsApp us instead.";
              status.className = "tgd-form-status err";
            }
          }
        })
        .catch(function(){
          if (status) {
            status.textContent = "We could not save your enquiry just now. Please WhatsApp us and we will help right away.";
            status.className = "tgd-form-status err";
          }
        })
        .finally(function(){
          if (button) { button.disabled = false; button.textContent = "Send Enquiry"; }
        });
    }, true);
  });
})();

/* Audit fix 2026-12-14: reveal failsafe + newsletter signup.
   Newsletter signups go to the same enquiry backend as the website form,
   tagged service="Newsletter Signup", so they land as CRM leads for list
   building until Listmonk is installed. No existing clients are added. */
(function(){
  setTimeout(function(){document.querySelectorAll('.reveal:not(.in),.hero-anim:not(.in)').forEach(function(el){var r=el.getBoundingClientRect();if(r.top<window.innerHeight*1.2)el.classList.add('in');});},2500);
  document.querySelectorAll('.tgd-newsletter-form').forEach(function(form){
    form.addEventListener('submit',function(e){
      e.preventDefault();
      var email=(form.querySelector('input[name=email]').value||'').trim();
      var status=form.querySelector('.tgd-newsletter-status');
      if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){status.textContent='Please enter a valid email address.';return;}
      status.textContent='Subscribing...';
      fetch('https://growth.201.18.205.13.sslip.io/api/enquiry/form',{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify({name:'Newsletter subscriber',email:email,phone:'',location:'',service:'Newsletter Signup',message:'Newsletter signup from website footer. Consent given via subscribe form.',company_website:'',submission_id:'nl-'+Date.now(),ref_code:'',session_ref:'',source:'website',medium:'newsletter',campaign:'',landing_page:location.pathname,page_path:location.pathname,referrer_host:'',utm:{}})})
      .then(function(r){return r.json().then(function(j){return{ok:r.ok,j:j};});})
      .then(function(res){ if(res.ok&&res.j.ok){status.textContent='Thank you, you are subscribed.';form.reset();if(window.gtag)gtag('event','newsletter_signup',{send_to:'G-VDMYXVLXEF',transport_type:'beacon',page_path:location.pathname});} else {status.textContent=(res.j&&res.j.error)||'Could not subscribe just now. Please email contact@thegrowthdoor.in.';} })
      .catch(function(){status.textContent='Could not subscribe just now. Please email contact@thegrowthdoor.in.';});
    });
  });
})();
