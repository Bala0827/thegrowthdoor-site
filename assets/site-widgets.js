/* The Growth Door common site widgets loader. Edit widget config here only. */
(function () {
  if (window.__TGD_SITE_WIDGETS_LOADED__) return;
  window.__TGD_SITE_WIDGETS_LOADED__ = true;

  var style = document.createElement("style");
  style.textContent = "@media (max-width: 760px) { #gc-launcher { bottom: calc(76px + env(safe-area-inset-bottom)) !important; } }";
  document.head.appendChild(style);

  var script = document.createElement("script");
  script.src = "https://wacrm.thegrowthdoor.in/growchat-widget.js";
  script.async = true;
  script.setAttribute("data-tenant", "tenant-1");
  script.setAttribute("data-title", "GrowChat");
  script.setAttribute("data-color", "#059669");
  document.body.appendChild(script);
})();
