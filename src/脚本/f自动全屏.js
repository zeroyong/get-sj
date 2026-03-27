// ==UserScript==
// @name        自动全屏/退出全屏
// @namespace   Violentmonkey Scripts
// @match       *://*/*
// @grant       none
// @version     1.0
// @author      -
// @description 按F键自动全屏/退出全屏，支持多种视频网站
// @description 2026/2/28 21:00:00
// ==/UserScript==

(function() {
    'use strict';

    // 配置选项
    const config = {
        // 支持的视频网站选择器
        videoSelectors: [
            'video',                    // 通用video标签
            '.video-player video',      // 常见视频播放器
            '#player video',            // 常见播放器ID
            '.dplayer-video',          // DPlayer
            '.art-video-player video',  // ArtPlayer
            '.plyr__video-wrapper video', // Plyr
            'iframe[src*="youtube"]',   // YouTube
            'iframe[src*="vimeo"]',     // Vimeo
            '[class*="video"] video'    // 包含video的class
        ],
        // 全屏提示显示时间(毫秒)
        toastDuration: 2000,
        // 是否显示提示
        showToasts: true
    };

    // 全局变量
    let isFullscreen = false;
    let currentVideo = null;

    // 创建提示元素
    function createToast() {
        if (!config.showToasts) return null;
        
        const toast = document.createElement('div');
        toast.id = 'fullscreen-toast';
        toast.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: rgba(0, 0, 0, 0.8);
            color: white;
            padding: 12px 20px;
            border-radius: 6px;
            font-size: 14px;
            font-family: Arial, sans-serif;
            z-index: 10000;
            opacity: 0;
            transition: opacity 0.3s ease;
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.3);
        `;
        document.body.appendChild(toast);
        return toast;
    }

    // 显示提示
    function showToast(message) {
        if (!config.showToasts) return;
        
        const toast = document.getElementById('fullscreen-toast') || createToast();
        if (!toast) return;
        
        toast.textContent = message;
        toast.style.opacity = '1';
        
        setTimeout(() => {
            toast.style.opacity = '0';
        }, config.toastDuration);
    }

    // 查找视频元素
    function findVideoElement() {
        for (let selector of config.videoSelectors) {
            const elements = document.querySelectorAll(selector);
            if (elements.length > 0) {
                // 优先返回可见的视频元素
                for (let element of elements) {
                    if (element.offsetWidth > 0 && element.offsetHeight > 0) {
                        return element;
                    }
                }
                // 如果没有可见的，返回第一个
                return elements[0];
            }
        }
        return null;
    }

    // 进入全屏
    function enterFullscreen(element) {
        if (!element) return false;

        try {
            if (element.requestFullscreen) {
                element.requestFullscreen();
            } else if (element.webkitRequestFullscreen) {
                element.webkitRequestFullscreen();
            } else if (element.mozRequestFullScreen) {
                element.mozRequestFullScreen();
            } else if (element.msRequestFullscreen) {
                element.msRequestFullscreen();
            } else {
                // 如果浏览器不支持原生全屏API，尝试CSS全屏
                simulateFullscreen(element);
                return true;
            }
            return true;
        } catch (error) {
            console.warn('全屏请求失败:', error);
            // 失败时尝试模拟全屏
            simulateFullscreen(element);
            return true;
        }
    }

    // 退出全屏
    function exitFullscreen() {
        try {
            if (document.exitFullscreen) {
                document.exitFullscreen();
            } else if (document.webkitExitFullscreen) {
                document.webkitExitFullscreen();
            } else if (document.mozCancelFullScreen) {
                document.mozCancelFullScreen();
            } else if (document.msExitFullscreen) {
                document.msExitFullscreen();
            } else {
                // 模拟退出全屏
                restoreFromSimulatedFullscreen();
                return true;
            }
            return true;
        } catch (error) {
            console.warn('退出全屏失败:', error);
            restoreFromSimulatedFullscreen();
            return true;
        }
    }

    // 模拟全屏功能（当浏览器不支持时使用）
    function simulateFullscreen(element) {
        // 保存原始样式
        element.originalStyle = {
            position: element.style.position,
            width: element.style.width,
            height: element.style.height,
            top: element.style.top,
            left: element.style.left,
            zIndex: element.style.zIndex
        };

        // 设置全屏样式
        element.style.position = 'fixed';
        element.style.width = '100vw';
        element.style.height = '100vh';
        element.style.top = '0';
        element.style.left = '0';
        element.style.zIndex = '9999';
        
        // 隐藏滚动条
        document.body.style.overflow = 'hidden';
        
        isFullscreen = true;
        showToast('已进入模拟全屏模式');
    }

    // 恢复模拟全屏
    function restoreFromSimulatedFullscreen() {
        const video = currentVideo || findVideoElement();
        if (video && video.originalStyle) {
            // 恢复原始样式
            Object.keys(video.originalStyle).forEach(prop => {
                video.style[prop] = video.originalStyle[prop];
            });
            delete video.originalStyle;
            
            // 恢复滚动条
            document.body.style.overflow = '';
            
            isFullscreen = false;
            showToast('已退出模拟全屏模式');
        }
    }

    // 切换全屏状态
    function toggleFullscreen() {
        currentVideo = findVideoElement();
        
        if (!currentVideo) {
            showToast('未找到视频元素');
            return;
        }

        if (isFullscreen || document.fullscreenElement) {
            // 当前是全屏状态，退出全屏
            if (exitFullscreen()) {
                isFullscreen = false;
                showToast('已退出全屏');
            }
        } else {
            // 当前不是全屏状态，进入全屏
            if (enterFullscreen(currentVideo)) {
                isFullscreen = true;
                showToast('已进入全屏');
            }
        }
    }

    // 键盘事件处理
    function handleKeyDown(event) {
        // 检查是否按下了F键
        if (event.key.toLowerCase() === 'f' || event.keyCode === 70) {
            // 阻止默认行为（如浏览器的查找功能）
            event.preventDefault();
            event.stopPropagation();
            
            toggleFullscreen();
        }
    }

    // 全屏状态变化监听
    function handleFullscreenChange() {
        isFullscreen = !!document.fullscreenElement;
        if (isFullscreen) {
            showToast('已进入全屏模式');
        } else {
            showToast('已退出全屏模式');
        }
    }

    // 初始化
    function init() {
        // 添加键盘事件监听
        document.addEventListener('keydown', handleKeyDown, true);
        
        // 添加全屏状态变化监听
        document.addEventListener('fullscreenchange', handleFullscreenChange);
        document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
        document.addEventListener('mozfullscreenchange', handleFullscreenChange);
        document.addEventListener('MSFullscreenChange', handleFullscreenChange);
        
        // 创建提示元素
        createToast();
        
        console.log('自动全屏脚本已加载');
        console.log('按F键切换全屏/退出全屏');
    }

    // 页面加载完成后初始化
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    // 暴露全局函数供其他脚本调用
    window.toggleVideoFullscreen = toggleFullscreen;
    window.enterVideoFullscreen = () => {
        currentVideo = findVideoElement();
        if (currentVideo && enterFullscreen(currentVideo)) {
            isFullscreen = true;
            showToast('已进入全屏');
        }
    };
    window.exitVideoFullscreen = () => {
        if (exitFullscreen()) {
            isFullscreen = false;
            showToast('已退出全屏');
        }
    };

})();