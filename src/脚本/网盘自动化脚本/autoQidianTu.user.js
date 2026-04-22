// ==UserScript==
// @name         起点读书跳转书单
// @namespace    http://tampermonkey.net/
// @version      1.2
// @description  在起点读书页面添加跳转书单按钮
// @match        https://m.qidian.com/book/*
// @match        https://m.qidian.com/chapter/*
// @grant        none
// ==/UserScript==

(function() {
    'use strict';

    var btnId = 'qidiantu-shudan-btn';

    function addButton() {
        var existingBtn = document.getElementById(btnId);
        if (existingBtn) return;

        var authorTag = document.querySelector('em.author-tag');
        if (!authorTag) return;

        var btn = document.createElement('button');
        btn.id = btnId;
        btn.textContent = '书单';
        btn.style.cssText = 'margin-left:8px;padding:2px 10px;font-size:12px;cursor:pointer;background:transparent;color:#999;border:1px solid #ddd;border-radius:4px;vertical-align:middle;transition:all 0.2s;';
        btn.onmouseover = function() {
            this.style.cssText = 'margin-left:8px;padding:2px 10px;font-size:12px;cursor:pointer;background:#f5f5f5;color:#666;border:1px solid #ccc;border-radius:4px;vertical-align:middle;transition:all 0.2s;';
        };
        btn.onmouseout = function() {
            this.style.cssText = 'margin-left:8px;padding:2px 10px;font-size:12px;cursor:pointer;background:transparent;color:#999;border:1px solid #ddd;border-radius:4px;vertical-align:middle;transition:all 0.2s;';
        };
        btn.onclick = function(e) {
            e.stopPropagation();
            var bookId = window.location.pathname.match(/\d+/)[0];
            var targetUrl = 'https://www.qidiantu.com/info/' + bookId;
            window.open(targetUrl, '_blank');
        };

        authorTag.parentNode.insertBefore(btn, authorTag.nextSibling);
    }

    function handleChapterPage() {
        var navElement = document.querySelector('._abNavApp_147sf_779 ._b_147sf_796[data-v-11ea0eeb]');
        if (!navElement) return;

        if (navElement.classList.contains('qidiantu-changed')) return;

        navElement.classList.add('qidiantu-changed');

        var style = document.createElement('style');
        style.textContent = '._abNavApp_147sf_779 ._b_147sf_796[data-v-11ea0eeb]:before { content: "跳转书单" !important; }';
        document.head.appendChild(style);

        navElement.onclick = function(e) {
            e.stopPropagation();
            var bookId = window.location.pathname.match(/\d+/)[0];
            var targetUrl = 'https://www.qidiantu.com/info/' + bookId;
            window.open(targetUrl, '_blank');
        };
    }

    function observeAndAdd() {
        var authorTag = document.querySelector('em.author-tag');
        if (authorTag) {
            addButton();
        }

        handleChapterPage();

        var observer = new MutationObserver(function(mutations) {
            var btn = document.getElementById(btnId);
            var authorTag = document.querySelector('em.author-tag');
            
            if (!btn && authorTag) {
                addButton();
            }

            handleChapterPage();
        });

        observer.observe(document.body, { childList: true, subtree: true });

        var currentUrl = window.location.href;
        setInterval(function() {
            if (window.location.href !== currentUrl) {
                currentUrl = window.location.href;
                var btn = document.getElementById(btnId);
                if (btn) {
                    btn.remove();
                }
                addButton();
                handleChapterPage();
            }
        }, 1000);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', observeAndAdd);
    } else {
        observeAndAdd();
    }
})();
