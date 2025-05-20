// ==UserScript==
// @name         古诗文网优化
// @namespace    https://github.com/isPoto
// @version      0.5
// @description  屏蔽登录弹窗，自动展开译文
// @author       xhg
// @match        https://so.gushiwen.cn/*
// @icon        https://www.book123.info/web_images/logo.png
// @grant        none
// ==/UserScript==

(function () {
  ("use strict");
  //移除弹出层
  // 如果是多个 使用 query selector all 其实就是查询-选择器-所有
  var object = document.getElementById("hide-center2");
    var ele = document.querySelectorAll("#main3wx, .blankmask");
  if (ele) {
    ele.forEach((item) => {
      // 父节点- 移除孩子(对应的东西)
      item.parentNode.removeChild(item);
    });
  }
  if (object != null) {
    object.parentNode.removeChild(object);
  }

  //Automatic expansion of the translation
  document.querySelector("a[id]");
  $("a:contains(原文)")[0].click();
})();
