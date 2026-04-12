// ==UserScript==
// @name         自动删除B站导航栏
// @namespace    http://tampermonkey.net/
// @version      1.1
// @description  自动删除B站的header-channel导航栏并添加复制评论按钮
// @author       You
// @match        https://www.bilibili.com/*
// @match        https://bilibili.com/*
// @grant        none
// ==/UserScript==

(function() {
    'use strict';

    console.log('【自动删除脚本】开始执行');

    // 等待页面加载完成
    function removeHeaderChannel() {
        console.log('【自动删除脚本】尝试删除导航栏');

        // 查找要删除的元素
        const headerChannel = document.querySelector('.header-channel');

        if (headerChannel) {
            console.log('【自动删除脚本】找到导航栏元素，开始删除');
            headerChannel.remove();
            console.log('【自动删除脚本】导航栏删除成功');
        } else {
            console.log('【自动删除脚本】未找到导航栏元素');
        }
    }

    // 添加复制按钮功能
    function addCopyButton() {
        console.log('【复制按钮】开始添加复制按钮');

        // 尝试多种选择器来找到评论内容和操作区域
        const contents = document.getElementById('contents') || document.querySelector('.comment-content, .comment-text, [id*="comment"], p > span');
        const footer = document.getElementById('footer') || document.querySelector('.comment-actions, .action-buttons, [class*="button"], bili-comment-action-buttons-renderer');

        console.log('【复制按钮】查找元素 - contents:', !!contents, 'footer:', !!footer);

        if (footer && contents) {
            // 创建复制按钮
            const copyButton = document.createElement('button');
            copyButton.className = 'copy-comment-btn';
            copyButton.textContent = '复制评论';
            copyButton.style.cssText = `
                margin-left: 10px;
                padding: 5px 10px;
                background-color: #00a1d6;
                color: white;
                border: none;
                border-radius: 4px;
                cursor: pointer;
                font-size: 12px;
            `;

            // 添加点击事件
            copyButton.addEventListener('click', function() {
                const commentText = contents.textContent || contents.innerText;

                // 使用现代API复制文本
                if (navigator.clipboard) {
                    navigator.clipboard.writeText(commentText).then(function() {
                        console.log('【复制按钮】评论复制成功');
                        copyButton.textContent = '已复制!';
                        setTimeout(() => {
                            copyButton.textContent = '复制评论';
                        }, 2000);
                    }).catch(function(err) {
                        console.error('【复制按钮】复制失败:', err);
                        copyButton.textContent = '复制失败';
                        setTimeout(() => {
                            copyButton.textContent = '复制评论';
                        }, 2000);
                    });
                } else {
                    // 降级方案：创建临时文本区域
                    const textarea = document.createElement('textarea');
                    textarea.value = commentText;
                    textarea.style.position = 'fixed';
                    textarea.style.opacity = '0';
                    document.body.appendChild(textarea);
                    textarea.select();

                    try {
                        const successful = document.execCommand('copy');
                        if (successful) {
                            console.log('【复制按钮】评论复制成功（降级方案）');
                            copyButton.textContent = '已复制!';
                        } else {
                            throw new Error('复制命令执行失败');
                        }
                        setTimeout(() => {
                            copyButton.textContent = '复制评论';
                        }, 2000);
                    } catch (err) {
                        console.error('【复制按钮】复制失败:', err);
                        copyButton.textContent = '复制失败';
                        setTimeout(() => {
                            copyButton.textContent = '复制评论';
                        }, 2000);
                    }

                    document.body.removeChild(textarea);
                }
            });

            // 将复制按钮添加到footer中
            footer.appendChild(copyButton);
            console.log('【复制按钮】复制按钮添加成功');
        } else {
            console.log('【复制按钮】未找到footer或contents元素');

            // 如果标准选择器失败，尝试更宽松的选择方法
            if (!contents) {
                const anyParagraph = document.querySelector('p');
                if (anyParagraph) {
                    console.log('【复制按钮】使用备选方案：找到段落元素');
                    // 创建包含复制按钮的容器
                    const buttonContainer = document.createElement('div');
                    buttonContainer.style.cssText = 'margin-top: 10px; text-align: right;';

                    const copyButton = document.createElement('button');
                    copyButton.className = 'copy-comment-btn';
                    copyButton.textContent = '复制评论';
                    copyButton.style.cssText = `
                        padding: 5px 10px;
                        background-color: #00a1d6;
                        color: white;
                        border: none;
                        border-radius: 4px;
                        cursor: pointer;
                        font-size: 12px;
                    `;

                    // 添加点击事件
                    copyButton.addEventListener('click', function() {
                        const commentText = anyParagraph.textContent || anyParagraph.innerText;

                        if (navigator.clipboard) {
                            navigator.clipboard.writeText(commentText).then(function() {
                                console.log('【复制按钮】评论复制成功');
                                copyButton.textContent = '已复制!';
                                setTimeout(() => {
                                    copyButton.textContent = '复制评论';
                                }, 2000);
                            }).catch(function(err) {
                                console.error('【复制按钮】复制失败:', err);
                                copyButton.textContent = '复制失败';
                                setTimeout(() => {
                                    copyButton.textContent = '复制评论';
                                }, 2000);
                            });
                        }
                    });

                    buttonContainer.appendChild(copyButton);

                    // 将按钮容器添加到页面
                    if (anyParagraph.parentNode) {
                        anyParagraph.parentNode.appendChild(buttonContainer);
                        console.log('【复制按钮】使用备选方案添加复制按钮成功');
                    }
                }
            }
        }
    }

    // 页面加载完成后执行
    function initScript() {
        removeHeaderChannel();
        addCopyButton();

        // 如果没有找到复制按钮，设置定时器重试
        if (!document.querySelector('.copy-comment-btn')) {
            setTimeout(addCopyButton, 1000);
            setTimeout(addCopyButton, 3000);
            setTimeout(addCopyButton, 5000);
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initScript);
    } else {
        // 如果页面已经加载完成，直接执行
        initScript();
    }

    // 使用MutationObserver来监听DOM变化，确保元素被删除和复制按钮被添加
    const observer = new MutationObserver(function(mutations) {
        let shouldCheckCopyButton = false;

        mutations.forEach(function(mutation) {
            if (document.querySelector('.header-channel')) {
                removeHeaderChannel();
            }

            // 检查是否有相关的DOM变化
            if (mutation.type === 'childList' && mutation.addedNodes.length > 0) {
                shouldCheckCopyButton = true;
            }
        });

        // 如果没有复制按钮，尝试添加
        if (shouldCheckCopyButton && !document.querySelector('.copy-comment-btn')) {
            console.log('【MutationObserver】检测到DOM变化，尝试添加复制按钮');
            addCopyButton();
        }
    });

    // 开始观察整个文档的变化
    observer.observe(document.body, {
        childList: true,
        subtree: true
    });

    console.log('【自动删除脚本】脚本初始化完成');
})();