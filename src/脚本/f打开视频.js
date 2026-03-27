// ==UserScript==
// @name        CCTV视频播放器增强
// @namespace   Violentmonkey Scripts
// @match       https://tv.cctv.com/*
// @grant       none
// @version     1.1
// @author      -
// @description CCTV视频播放器增强功能，支持F键全屏切换
// @description 2026/2/28 21:05:00
// ==/UserScript==

(function() {
    'use strict';

    // 等待页面加载完成
    function waitForVideo() {
        const video = document.querySelector('video');
        if (video) {
            initVideoFeatures(video);
        } else {
            setTimeout(waitForVideo, 1000);
        }
    }

    // 初始化视频功能
    function initVideoFeatures(video) {
        console.log('CCTV视频播放器增强已加载');
        
        // 添加键盘事件监听
        document.addEventListener('keydown', function(event) {
            if (event.key.toLowerCase() === 'f' || event.keyCode === 70) {
                event.preventDefault();
                toggleFullscreen(video);
            }
        });

        // 添加全屏按钮到页面
        addFullscreenButton(video);
    }

    // 切换全屏
    function toggleFullscreen(video) {
        if (!document.fullscreenElement) {
            if (video.requestFullscreen) {
                video.requestFullscreen();
            } else if (video.webkitRequestFullscreen) {
                video.webkitRequestFullscreen();
            }
            showNotification('已进入全屏模式');
        } else {
            if (document.exitFullscreen) {
                document.exitFullscreen();
            } else if (document.webkitExitFullscreen) {
                document.webkitExitFullscreen();
            }
            showNotification('已退出全屏模式');
        }
    }

    // 添加全屏按钮
    function addFullscreenButton(video) {
        const button = document.createElement('button');
        button.textContent = '全屏';
        button.style.cssText = `
            position: absolute;
            top: 10px;
            right: 10px;
            z-index: 1000;
            background: rgba(0,0,0,0.7);
            color: white;
            border: none;
            padding: 8px 12px;
            border-radius: 4px;
            cursor: pointer;
            font-size: 12px;
        `;
        
        button.addEventListener('click', function() {
            toggleFullscreen(video);
        });
        
        // 找到视频容器并添加按钮
        const container = video.parentElement;
        if (container) {
            container.style.position = 'relative';
            container.appendChild(button);
        }
    }

    // 显示通知
    function showNotification(message) {
        const notification = document.createElement('div');
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: rgba(0,0,0,0.8);
            color: white;
            padding: 10px 15px;
            border-radius: 4px;
            z-index: 10000;
            font-size: 14px;
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 2000);
    }

    // 启动脚本
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', waitForVideo);
    } else {
        waitForVideo();
    }

})();