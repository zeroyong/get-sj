// ==UserScript==
// @name        简化版全屏切换
// @namespace   Violentmonkey Scripts
// @match       *://*/*
// @grant       none
// @version     1.0
// @author      -
// @description 按F键切换视频全屏，简洁实用
// @description 2026/2/28 21:10:00
// ==/UserScript==

(function() {
    'use strict';

    // 查找页面中的视频元素
    function findVideo() {
        // 常见的视频选择器
        const selectors = [
            'video',
            '.video-player video',
            '#player video',
            'iframe[src*="youtube"]',
            'iframe[src*="vimeo"]'
        ];
        
        for (let selector of selectors) {
            const video = document.querySelector(selector);
            if (video) return video;
        }
        return null;
    }

    // 切换全屏状态
    function toggleFullscreen() {
        const video = findVideo();
        if (!video) {
            alert('未找到视频元素');
            return;
        }

        if (document.fullscreenElement) {
            // 退出全屏
            if (document.exitFullscreen) {
                document.exitFullscreen();
            }
            alert('已退出全屏');
        } else {
            // 进入全屏
            if (video.requestFullscreen) {
                video.requestFullscreen();
            }
            alert('已进入全屏');
        }
    }

    // 监听键盘事件
    document.addEventListener('keydown', function(event) {
        // 按F键触发
        if (event.key.toLowerCase() === 'f' || event.keyCode === 70) {
            event.preventDefault();
            toggleFullscreen();
        }
    });

    console.log('简化版全屏脚本已加载，按F键切换全屏');
})();