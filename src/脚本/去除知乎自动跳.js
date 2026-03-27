// ==UserScript==
// @name        网页直接跳转
// @namespace   Violentmonkey Scripts
// @match       https://zhuanlan.zhihu.com/*
// @match       https://www.zhihu.com/*
// @match       https://tieba.baidu.com/*
// @grant       none
// @version     1.1
// @author      -
// @description 将知乎、百度贴吧等网站的跳转链接改为直接跳转
// ==/UserScript==

(function() {
  'use strict';

  // 处理所有外部链接
  function processLinks() {
    // 处理知乎链接
    const zhihuLinks = document.querySelectorAll('a[href*="link.zhihu.com"]');
      
    zhihuLinks.forEach(link => {
      const href = link.getAttribute('href');
        
      // 提取真实的目标 URL
      const targetMatch = href.match(/target=([^&]+)/);
      if (targetMatch) {
        const encodedTarget = targetMatch[1];
        const realUrl = decodeURIComponent(encodedTarget);
          
        // 替换 href 为真实 URL
        link.setAttribute('href', realUrl);
        link.setAttribute('target', '_blank');
        link.setAttribute('rel', 'noopener noreferrer');
      }
    });
  
    // 处理百度贴吧链接 - href 属性
    const tiebaHrefLinks = document.querySelectorAll('a[href*="tieba.baidu.com/mo/q/checkurl"]');
        
    tiebaHrefLinks.forEach(link => {
      const href = link.getAttribute('href');
          
      // 提取真实的目标 URL（url 参数）
      const urlMatch = href.match(/[?&]url=([^&]+)/);
      if (urlMatch) {
        const encodedUrl = urlMatch[1];
        const realUrl = decodeURIComponent(encodedUrl);
            
        // 替换 href 为真实 URL
        link.setAttribute('href', realUrl);
        link.setAttribute('target', '_blank');
        link.setAttribute('rel', 'noopener noreferrer');
      }
    });
    
    // 处理百度贴吧链接 - link 属性
    const tiebaLinkAttrs = document.querySelectorAll('[link*="tieba.baidu.com/mo/q/checkurl"]');
        
    tiebaLinkAttrs.forEach(el => {
      const linkAttr = el.getAttribute('link');
          
      // 提取真实的目标 URL（url 参数）
      const urlMatch = linkAttr.match(/[?&]url=([^&]+)/);
      if (urlMatch) {
        const encodedUrl = urlMatch[1];
        const realUrl = decodeURIComponent(encodedUrl);
            
        // 查找内部的 a 标签并更新
        const aTag = el.querySelector('a.pb-link');
        if (aTag) {
          aTag.setAttribute('href', realUrl);
          aTag.setAttribute('target', '_blank');
          aTag.setAttribute('rel', 'noopener noreferrer');
        }
            
        // 同时更新 link 属性本身
        el.setAttribute('link', realUrl);
      }
    });
  }

  // 页面加载时处理
  processLinks();

  // 监听DOM变化，处理动态加载的链接
  const observer = new MutationObserver(function(mutations) {
    mutations.forEach(function(mutation) {
      if (mutation.addedNodes.length) {
        processLinks();
      }
    });
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
})();
