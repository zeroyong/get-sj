// ==UserScript==
// @name        New script smartisan.com
// @namespace   Violentmonkey Scripts
// @match       https://yun.smartisan.com/*
// @grant       none
// @version     1.0
// @author      -
// @description 2026/4/12 15:30:08
// ==/UserScript==

// Remove the download banner div element
(function() {
    'use strict';

    function removeDownloadBanner() {
        // Find the bottom-menu div that contains the download banner
        const bottomMenu = document.querySelector('div.bottom-menu');

        if (bottomMenu) {
            // Check if it contains the download-banner div
            const downloadBanner = bottomMenu.querySelector('div.download-banner');

            if (downloadBanner) {
                console.log('Found download banner, removing...');
                bottomMenu.remove();
                return true;
            }
        }

        return false;
    }

    function removeEdgeElements() {
        // Find all elements with class="edge"
        const edgeElements = document.querySelectorAll('.edge');

        if (edgeElements.length > 0) {
            console.log(`Found ${edgeElements.length} elements with class="edge", removing...`);
            edgeElements.forEach(element => {
                element.remove();
            });
            return true;
        }

        return false;
    }

    // Try to remove immediately
    let bannerRemoved = removeDownloadBanner();
    let edgeRemoved = removeEdgeElements();

    if (!bannerRemoved && !edgeRemoved) {
        // If not found, wait for DOM to be ready and try again
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', function() {
                removeDownloadBanner();
                removeEdgeElements();
            });
        } else {
            // DOM already loaded, use a small delay to ensure dynamic content is loaded
            setTimeout(function() {
                removeDownloadBanner();
                removeEdgeElements();
            }, 1000);
        }
    }

    // Also observe DOM changes in case the elements are added dynamically
    const observer = new MutationObserver(function(mutations) {
        mutations.forEach(function(mutation) {
            if (mutation.type === 'childList') {
                removeDownloadBanner();
                removeEdgeElements();
            }
        });
    });

    observer.observe(document.body, {
        childList: true,
        subtree: true
    });

    // Keep checking periodically for dynamically added content
    setInterval(function() {
        removeDownloadBanner();
        removeEdgeElements();
    }, 2000);
})();
