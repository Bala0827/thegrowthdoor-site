window.addEventListener("DOMContentLoaded", function(){
  // Hero Canvas Neural Particle Field
  var canvas = document.getElementById("heroCanvas");
  var heroEl = document.querySelector(".v4-hero");
  if (canvas && heroEl) {
    var ctx = canvas.getContext("2d");
    var w, h, pts = [], mouse = { x: -999, y: -999 };
    function resize() {
      w = canvas.width = canvas.offsetWidth;
      h = canvas.height = canvas.offsetHeight;
      pts = [];
      for (var i = 0; i < 42; i++) {
        pts.push({ x: Math.random()*w, y: Math.random()*h, vx: (Math.random()-0.5)*0.45, vy: (Math.random()-0.5)*0.45, orange: Math.random()<0.25 });
      }
    }
    window.addEventListener("resize", resize);
    resize();
    heroEl.addEventListener("mousemove", function(e){
      var r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    });
    (function draw(){
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i];
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.orange ? 2.6 : 2, 0, Math.PI*2);
        ctx.fillStyle = p.orange ? "rgba(243,108,42,0.45)" : "rgba(26,25,77,0.22)";
        ctx.fill();
        for (var j = i + 1; j < pts.length; j++) {
          var q = pts[j], d = Math.hypot(p.x-q.x, p.y-q.y);
          if (d < 135) {
            ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = "rgba(26,25,77," + (0.09*(1-d/135)) + ")"; ctx.stroke();
          }
        }
        var dm = Math.hypot(p.x-mouse.x, p.y-mouse.y);
        if (dm < 160) {
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y);
          ctx.strokeStyle = "rgba(243,108,42," + (0.28*(1-dm/160)) + ")"; ctx.stroke();
        }
      }
      requestAnimationFrame(draw);
    })();
  }

  // Interactive Hero Scenario Simulator
  var scenarios = {
    whatsapp: {
      trace: "<strong>[0.8s]</strong> WhatsApp enquiry -> AI qualified -> Synced to Growmo CRM",
      nodes: [
        { k: "01", t: "WhatsApp / Instagram Lead", s: "\"Sir, birthday cake or website quote?\"", b: "0.2s Ingest" },
        { k: "02", t: "AI Agent Qualification", s: "Detects intent, city & budget automatically", b: "0.8s AI" },
        { k: "03", t: "Growmo CRM + Follow-up", s: "Lead assigned + instant WhatsApp reply sent", b: "100% Synced" }
      ]
    },
    seo: {
      trace: "<strong>[Auto]</strong> Topic scored 82/100 -> Blog live -> Schema + IndexNow verified",
      nodes: [
        { k: "01", t: "GSC + Trending Research", s: "Finds high-intent Chennai & India queries", b: "Daily 06:30" },
        { k: "02", t: "100-Pt On-Page + AEO Gate", s: "Checks focus KW, FAQPage schema & images", b: "100/100 Pass" },
        { k: "03", t: "Website + Medium + Pinterest", s: "Published live & syndicated cleanly", b: "Verified Live" }
      ]
    },
    booking: {
      trace: "<strong>[1.4s]</strong> Form submitted -> WhatsApp confirmation -> Calendar slot booked",
      nodes: [
        { k: "01", t: "Website / Ad Landing Page", s: "Prospect fills scope or pricing calculator", b: "Captured" },
        { k: "02", t: "n8n Automation Router", s: "Routes to sales rep + logs UTM source", b: "0.4s Route" },
        { k: "03", t: "Calendar & Reminder Flow", s: "Auto-confirms Monday-Saturday call slot", b: "Zero Leakage" }
      ]
    }
  };
  var currentScen = "whatsapp", activeNodeIdx = 0;
  function renderScenario(key) {
    currentScen = key;
    var sc = scenarios[key], container = document.getElementById("heroNodes"), trace = document.getElementById("heroTrace");
    if (!container || !sc) return;
    container.innerHTML = sc.nodes.map(function(n, i){
      return '<div class="v4-node ' + (i === activeNodeIdx ? 'active' : '') + '">' +
        '<div class="v4-node-left"><div class="v4-node-icon">' + n.k + '</div>' +
        '<div><h4>' + n.t + '</h4><p>' + n.s + '</p></div></div>' +
        '<span class="v4-node-badge">' + n.b + '</span></div>';
    }).join("");
    if (trace) trace.innerHTML = sc.trace;
  }
  if (document.getElementById("heroNodes")) {
    document.querySelectorAll(".v4-scen-btn").forEach(function(btn){
      btn.addEventListener("click", function(){
        document.querySelectorAll(".v4-scen-btn").forEach(function(b){ b.classList.remove("active"); });
        btn.classList.add("active"); activeNodeIdx = 0; renderScenario(btn.dataset.scen);
      });
    });
    renderScenario("whatsapp");
    setInterval(function(){ activeNodeIdx = (activeNodeIdx + 1) % 3; renderScenario(currentScen); }, 2200);
  }
});

window.addEventListener("DOMContentLoaded", function(){
  if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);

    var words = document.querySelectorAll(".v4-scrub-word");
    if (words.length) {
      ScrollTrigger.create({
        trigger: ".v4-statement",
        start: "top 75%",
        end: "bottom 55%",
        scrub: true,
        onUpdate: function(self) {
          var litCount = Math.floor(self.progress * words.length);
          words.forEach(function(w, idx){
            if (idx <= litCount) w.classList.add(w.dataset.accent ? "lit-orange" : "lit");
            else w.classList.remove("lit", "lit-orange");
          });
        }
      });
    }
    if (document.querySelector(".v4-atmos-grid")) {
      gsap.from(".v4-atmos-card", {
        scrollTrigger: { trigger: ".v4-atmos-grid", start: "top 82%" },
        y: 26, duration: 0.65, stagger: 0.12, ease: "power2.out", clearProps: "transform"
      });
    }
  } else {
    document.querySelectorAll(".v4-scrub-word").forEach(function(w){
      w.classList.add(w.dataset.accent ? "lit-orange" : "lit");
    });
  }
});

/* Smooth scroll like preview, safe init: no clash with passive scroll handlers */
(function(){
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var s=document.createElement('script');
  s.src='https://cdn.jsdelivr.net/npm/lenis@1.1.14/dist/lenis.min.js';
  s.onload=function(){
    try{
      var lenis=new Lenis({duration:1.15,smoothWheel:true});
      function raf(t){lenis.raf(t);requestAnimationFrame(raf);}
      requestAnimationFrame(raf);
      if(window.ScrollTrigger){lenis.on('scroll',ScrollTrigger.update);}
    }catch(e){}
  };
  document.head.appendChild(s);
})();

/* SaaS showcase tabs */
(function(){
  var sec=document.querySelector('.frame-products'); if(!sec) return;
  var cards=sec.querySelectorAll('.prod-card'); if(cards.length<2) return;
  var names=['WhatsApp CRM','Growmo CRM'];
  var tabs=document.createElement('div'); tabs.className='saas-tabs';
  var timer;
  function show(i){
    cards.forEach(function(c,j){c.classList.toggle('saas-active',i===j);});
    tabs.querySelectorAll('.saas-tab').forEach(function(t,j){t.classList.toggle('active',i===j);});
  }
  names.forEach(function(n,i){
    var b=document.createElement('button'); b.className='saas-tab'; b.textContent=n;
    b.onclick=function(){clearInterval(timer);show(i);};
    tabs.appendChild(b);
  });
  sec.querySelector('.prod-grid').before(tabs);
  show(0);
  var cur=0;
  timer=setInterval(function(){cur=(cur+1)%cards.length;show(cur);},6000);
})();
