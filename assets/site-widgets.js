/* The Growth Door common site widgets loader. Edit widget config here only. */
(function () {
  if (window.__TGD_SITE_WIDGETS_LOADED__) return;
  window.__TGD_SITE_WIDGETS_LOADED__ = true;

  var style = document.createElement("style");
  style.textContent = "#gc-launcher { bottom: 92px !important; } #gc-panel { bottom: 158px !important; max-height: calc(100vh - 178px); overflow-y: auto; } @media (max-width: 760px) { #gc-launcher { bottom: calc(152px + env(safe-area-inset-bottom)) !important; } #gc-panel { bottom: calc(218px + env(safe-area-inset-bottom)) !important; max-height: calc(100vh - 238px); } }";
  document.head.appendChild(style);

  var script = document.createElement("script");
  script.src = "https://wacrm.thegrowthdoor.in/growchat-widget.js";
  script.async = true;
  script.setAttribute("data-tenant", "tenant-1");
  script.setAttribute("data-title", "GrowChat");
  script.setAttribute("data-color", "#059669");
  document.body.appendChild(script);
})();
