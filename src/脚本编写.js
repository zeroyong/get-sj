// ==UserScript==
// @name            Iitang Button Script
// @namespace       binjie09
// @description     在iitang.com网站上显示一个按钮，点击按钮即可跳转到class为btn-gg的链接地址
// @version         1.0
// @license         MIT
// @author          xhg
// @match           *://iitang.com/*
// @grant           none
// ==/UserScript==

(function () {
  "use strict";

  // 创建按钮
  function createButton() {
    var btn = document.createElement("button");
    btn.innerHTML = "跳转";
    btn.style.position = "fixed";
    btn.style.top = "219px";
    btn.style.right = "371px";
    btn.style.fontSize = "14px";
    btn.style.lineHeight = "20px";
    btn.style.background = "#0173fe";
    btn.style.borderRadius = "20px";
    btn.style.color = "#fff";
    btn.style.zIndex = "9999";
    btn.style.padding = "4px 12px";

    // 获取class为btn-gg的链接地址，并在按钮点击时进行跳转
    btn.addEventListener("click", function () {
      var link = document.querySelector(".btn-gg").getAttribute("href");
      window.location.href = link;
    });

    // 将按钮添加到页面中
    document.body.appendChild(btn);
  }

  // 判断当前网站是否为iitang.com
  if (window.location.hostname === "iitang.com") {
    // 创建按钮
    createButton();
  }
})();
