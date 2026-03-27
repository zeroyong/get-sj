// ==UserScript==
// @name        Open Links in New Tab
// @namespace   Violentmonkey Scripts
// @match       https://www.sudugu.org/paihang*
// @match       https://www.yckceo.com/yuedu/*
// @match       https://aliso.cc/s/*
// @match       https://avple.tv/*
// @match       https://missav123.to/cn*
// @grant       none
// @version     1.1
// @author      -
// @description 让网站上的链接在新标签页中打开，但排除上一页和下一页
// ==/UserScript==

(function() {
    'use strict';

    // 为所有链接添加target="_blank"属性，但排除特定元素
    function addTargetBlank() {
        const links = document.querySelectorAll('a');
        links.forEach(link => {
            // 排除特殊情况（如空链接或JavaScript链接）
            if (link.href && !link.href.startsWith('javascript:')) {
                // 检查是否在prenext元素内，如果是则排除
                const prenextElement = link.closest('.prenext');
                if (!prenextElement) {
                    link.target = '_blank';
                } else {
                    // 确保prenext内的链接在当前页面打开
                    link.target = '_self';
                }
            }
        });

        // 处理video标签 - 如果video在a标签内，处理a标签
        const videos = document.querySelectorAll('video');
        videos.forEach(video => {
            const parentLink = video.closest('a');
            if (parentLink && parentLink.href && !parentLink.href.startsWith('javascript:')) {
                const prenextElement = parentLink.closest('.adnext');
                if (!prenextElement) {
                    parentLink.target = '_blank';
                    
                    // 点击video时在新标签页打开链接
                    video.style.cursor = 'pointer';
                    video.addEventListener('click', function(e) {
                        if (parentLink.href) {
                            window.open(parentLink.href, '_blank');
                            e.preventDefault();
                        }
                    });
                }
            }
        });
    }

    // 初始运行
    addTargetBlank();

    // 监听DOM变化，确保动态加载的内容也能被处理
    const observer = new MutationObserver(addTargetBlank);
    observer.observe(document.body, {
        childList: true,
        subtree: true
    });
})();