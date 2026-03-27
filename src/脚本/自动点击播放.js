// ==UserScript==
// @name        自动点击视频
// @namespace   Violentmonkey Scripts
// @match       https://18av.mm-cg.com/*
// @match       https://www.javxxx.me/*
// @grant       none
// @version     1.1
// @author      -
// @description 2026/2/1 14:09:07
// ==/UserScript==

(function() {
  'use strict';

  // 自动点击按钮逻辑
  function autoClick() {
    // 18av.mm-cg.com 的 "Agree TOS"
    const agreeButton = document.getElementById('mvspan_2_s_k_i_p_bottom');
    if (agreeButton) {
      console.log('找到"Agree TOS"按钮，正在点击...');
      agreeButton.click();
      return true;
    }

    // javxxx.me 的 "play-button"
    const playButton = document.querySelector('.play-button');
    if (playButton) {
      console.log('找到"播放"按钮，正在点击...');
      playButton.click();
      return true;
    }
    
    return false;
  }

  // 页面加载完成时立刻执行一次
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', autoClick);
  } else {
    autoClick();
  }

  // 如果元素是动态加载的，使用 MutationObserver 监听
  const observer = new MutationObserver(function() {
    if (autoClick()) {
      observer.disconnect(); // 点击成功后停止监听
    }
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
})();
