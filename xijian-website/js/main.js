(function () {
  "use strict";

  // 移动端导航展开/收起
  var toggle = document.getElementById("navToggle");
  var links = document.getElementById("navLinks");
  if (toggle && links) {
    toggle.addEventListener("click", function () {
      links.classList.toggle("open");
    });
    links.addEventListener("click", function (e) {
      if (e.target.tagName === "A") links.classList.remove("open");
    });
  }

  // 当前页面导航高亮
  var path = (location.pathname.split("/").pop() || "index.html").toLowerCase();
  document.querySelectorAll(".nav-links a").forEach(function (a) {
    var href = (a.getAttribute("href") || "").toLowerCase();
    if (href === path || (path === "" && href === "index.html")) {
      a.classList.add("active");
    }
  });

  // 滚动出现动画
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealEls.length) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { observer.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }

  // 把 config.js 中的版本 / 下载链接 / SHA-256 填入带 data 属性的元素
  var cfg = window.XIJIAN_CONFIG || {};
  document.querySelectorAll("[data-download-link]").forEach(function (el) {
    if (cfg.downloadUrl) el.setAttribute("href", cfg.downloadUrl);
  });
  document.querySelectorAll("[data-cfg]").forEach(function (el) {
    var key = el.getAttribute("data-cfg");
    if (key && cfg[key]) el.textContent = cfg[key];
  });

  // 页脚年份
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });

  // 匿名访问统计：页面访问 / 点击下载（只上报浏览器随机生成的匿名编号，不含手机号等个人信息）
  var XJ_API_BASE = "https://azika-api-wqadhilsqu.cn-hangzhou.fcapp.run";
  function xjVisitorId() {
    try {
      var key = "xj_visitor_id";
      var id = localStorage.getItem(key);
      if (!id || !/^[a-zA-Z0-9_-]{8,64}$/.test(id)) {
        id = "v" + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
        localStorage.setItem(key, id);
      }
      return id;
    } catch (e) {
      return "v" + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
    }
  }
  function xjTrack(event) {
    try {
      var body = JSON.stringify({ event: event, visitor: xjVisitorId(), page: path || "index.html" });
      var url = XJ_API_BASE + "/api/stats/track";
      if (navigator.sendBeacon) {
        try {
          var blob = new Blob([body], { type: "text/plain;charset=UTF-8" });
          if (navigator.sendBeacon(url, blob)) return;
        } catch (e1) {}
      }
      fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: body,
        mode: "cors",
        keepalive: true
      }).catch(function () {});
    } catch (e) {}
  }
  if (location.protocol === "http:" || location.protocol === "https:") {
    xjTrack("page");
    document.addEventListener("click", function (e) {
      var target = e.target;
      var link = target && target.closest
        ? target.closest("[data-download-link], a[href$='.bin'], a[href*='/update/']")
        : null;
      if (link) xjTrack("download");
    }, true);
  }
})();
