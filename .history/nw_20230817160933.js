// ==UserScript==
// @name         古诗文网优化
// @namespace    https://github.com/isPoto
// @version      0.5
// @description  屏蔽登录弹窗，自动展开译文
// @author       xhg
// @match        https://so.gushiwen.cn/*
// @icon         https://cn.bing.com/images/search?view=detailV2&ccid=cW9guRVW&id=B9BB13FCFBF925EDF9BC6887FCDBAF4F582354F3&thid=OIP.cW9guRVWl5LMSAxBuDFzIgAAAA&mediaurl=https%3a%2f%2ftupian.qqw21.com%2farticle%2fUploadPic%2f2020-6%2f20206123351118863.jpg&exph=420&expw=420&q=%e5%a4%b4%e5%83%8f&simid=607988930983918140&FORM=IRPRST&ck=6F2BC0084ED5A83AC60AA7E2DA7204AF&selectedIndex=25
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
