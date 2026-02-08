// ===== INFOSYS AUTO-ADVANCE v8.0 =====
// Automatic next video advancement for Infosys Springboard
// Jab video khatam ho jaye, ye extension automatically agla video start kar deta hai

(function () {
    // Double injection se bachne ke liye check karo
    if (window.__autoAdvanceLoaded) return;
    window.__autoAdvanceLoaded = true;

    const isTopFrame = window.self === window.top;
    console.log("[AutoAdvance] v8.0 loaded |", isTopFrame ? "MAIN PAGE" : "IFRAME");

    // ============================================
    // CONFIGURATION - Yahan se timing adjust kar sakte ho
    // ============================================
    const MIN_WATCH_TIME = 10;          // Video kam se kam 10 second play hona chahiye
    const WAIT_AFTER_NEXT = 10000;      // Next click karne ke baad 10 second wait karo
    const PLAY_RETRY_DELAY = 3000;      // Play button dhundne mein 3 second ka gap
    const MAX_PLAY_ATTEMPTS = 3;        // Maximum 3 baar try karo play button click karna

    let videoEndSent = false;           // Track if we already signaled video end
    let isNavigating = false;           // Prevents multiple navigation attempts
    let lastVideoSrc = '';              // Last video source URL
    let playAttempts = 0;               // Counter for play button attempts

    // ============================================
    // MAIN PAGE LOGIC - Yahan signals receive hote hain
    // ============================================
    if (isTopFrame) {
        console.log("[AutoAdvance] Main page mode - listening for signals...");

        // Chrome extension message listener
        chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
            if (message.type === 'CLICK_NEXT' && !isNavigating) {
                goToNextAndPlay();
            }
        });

        // PostMessage listener for iframe communication
        window.addEventListener('message', (event) => {
            if ((event.data === 'VIDEO_ENDED' || event.data?.type === 'VIDEO_ENDED') && !isNavigating) {
                console.log("[AutoAdvance] VIDEO_ENDED signal received");
                goToNextAndPlay();
            }
        });
    }

    // ============================================
    // GO TO NEXT VIDEO - Next pe click karo aur play karo
    // ============================================
    function goToNextAndPlay() {
        // Agar pehle se navigate ho raha hai toh ignore karo
        if (isNavigating) {
            console.log("[AutoAdvance] Already navigating, ignoring duplicate request...");
            return;
        }
        isNavigating = true;
        playAttempts = 0;

        console.log("[AutoAdvance] Going to next video...");

        // Step 1: Next button dhundo aur click karo
        const clicked = clickNext();

        if (!clicked) {
            console.log("[AutoAdvance] Next button nahi mila. Shayad course khatam ho gaya?");
            isNavigating = false;
            return;
        }

        // Step 2: Page load hone ke liye 10 second wait karo
        console.log("[AutoAdvance] Waiting 10 seconds for page to load...");

        setTimeout(() => {
            console.log("[AutoAdvance] Page load ho gaya, ab play button dhundenge...");
            tryClickPlay();
        }, WAIT_AFTER_NEXT);
    }

    // ============================================
    // TRY CLICK PLAY - Limited retries ke saath play button click karo
    // ============================================
    function tryClickPlay() {
        playAttempts++;

        // Maximum attempts exceed ho gaye
        if (playAttempts > MAX_PLAY_ATTEMPTS) {
            console.log("[AutoAdvance] Max attempts done. Video khud start hone ka wait karo...");
            isNavigating = false;
            return;
        }

        console.log("[AutoAdvance] Play attempt " + playAttempts + "/" + MAX_PLAY_ATTEMPTS + "...");

        const played = clickPlay();

        if (played) {
            console.log("[AutoAdvance] Play ho gaya! State reset kar rahe hain...");
            setTimeout(() => {
                isNavigating = false;
                videoEndSent = false;
                console.log("[AutoAdvance] Ready for next video cycle");
            }, 5000);
        } else {
            // Dobara try karo after delay
            console.log("[AutoAdvance] Play nahi mila, " + (PLAY_RETRY_DELAY / 1000) + " second baad retry...");
            setTimeout(tryClickPlay, PLAY_RETRY_DELAY);
        }
    }

    // ============================================
    // VIDEO DETECTION - Videos dhundho aur watch karo
    // ============================================
    function startWatching() {
        // Har 2 second mein check karo videos ke liye
        setInterval(() => {
            findAndWatchVideos();
        }, 2000);

        // DOM changes observe karo for dynamically loaded videos
        const observer = new MutationObserver(findAndWatchVideos);
        if (document.body) {
            observer.observe(document.body, { childList: true, subtree: true });
        }
    }

    function findAndWatchVideos() {
        const videos = document.querySelectorAll('video');
        videos.forEach(attachToVideo);
    }

    // Video element pe listeners lagao
    function attachToVideo(video) {
        if (video.__autoAdvance) return;
        video.__autoAdvance = true;

        // Naya video detect hua, state reset karo
        const currentSrc = video.src || video.currentSrc || '';
        if (currentSrc && currentSrc !== lastVideoSrc) {
            lastVideoSrc = currentSrc;
            videoEndSent = false;
            isNavigating = false;
            console.log("[AutoAdvance] New video detected, state reset");
        }

        console.log("[AutoAdvance] Watching video. Duration:", video.duration || "loading...");
        video.style.boxShadow = "inset 0 0 5px cyan";

        // Video end event listener
        video.addEventListener('ended', () => {
            if (!videoEndSent && !isNavigating) {
                console.log("[AutoAdvance] VIDEO ENDED EVENT!");
                signalVideoEnd();
            }
        });

        // Time update watcher - progress track karo
        let lastLoggedPercent = -1;
        video.addEventListener('timeupdate', () => {
            if (videoEndSent || isNavigating) return;

            const duration = video.duration;
            const currentTime = video.currentTime;

            if (duration > 0 && !isNaN(duration)) {
                const remaining = duration - currentTime;
                const percent = Math.floor((currentTime / duration) * 100);

                // Sirf important milestones pe log karo
                if ([25, 50, 75, 90, 99].includes(percent) && percent !== lastLoggedPercent) {
                    lastLoggedPercent = percent;
                    console.log("[AutoAdvance] Progress: " + percent + "% | Remaining: " + remaining.toFixed(1) + "s");
                }

                // Video khatam ho gaya
                if (remaining <= 0.5 && currentTime >= MIN_WATCH_TIME) {
                    console.log("[AutoAdvance] VIDEO REACHED END!");
                    signalVideoEnd();
                }
            }
        });
    }

    // Video end signal bhejo parent window ko
    function signalVideoEnd() {
        if (videoEndSent || isNavigating) {
            console.log("[AutoAdvance] Already signaled, ignoring...");
            return;
        }
        videoEndSent = true;

        console.log("[AutoAdvance] Sending VIDEO END signal...");

        // Chrome extension messaging
        try {
            chrome.runtime.sendMessage({ type: 'VIDEO_ENDED' });
        } catch (e) { }

        // PostMessage for iframe communication
        try {
            window.parent.postMessage('VIDEO_ENDED', '*');
            window.top.postMessage({ type: 'VIDEO_ENDED' }, '*');
        } catch (e) { }

        // Agar main page hai toh directly handle karo
        if (isTopFrame) {
            console.log("[AutoAdvance] Main page - next pe jaa rahe hain 2 second mein...");
            setTimeout(goToNextAndPlay, 2000);
        }
    }

    // ============================================
    // CLICK NEXT BUTTON - Next button dhundo aur click karo
    // ============================================
    function clickNext() {
        console.log("[AutoAdvance] Next button dhund rahe hain...");

        // Possible selectors for Next button
        const selectors = [
            'mat-icon[fonticon="keyboard_arrow_right"]',
            'mat-icon[fonticon="arrow_forward"]',
            '[aria-label="Next Content"]',
            '[aria-label="Next"]',
            'button[aria-label*="next" i]',
            '.lex-icon-arrow-right',
            '.next-content-btn',
            'button[title*="Next" i]'
        ];

        for (const sel of selectors) {
            try {
                const el = document.querySelector(sel);
                if (el && isVisible(el)) {
                    const btn = el.closest('button') || el;
                    console.log("[AutoAdvance] Next button mila:", sel);
                    btn.style.outline = "4px solid lime";
                    btn.click();
                    return true;
                }
            } catch (e) { }
        }

        // Fallback: mat-icon text se dhundo
        const matIcons = document.querySelectorAll('mat-icon');
        for (const icon of matIcons) {
            const text = (icon.textContent || '').trim();
            if (['keyboard_arrow_right', 'arrow_forward', 'chevron_right'].includes(text)) {
                const btn = icon.closest('button') || icon;
                if (isVisible(btn)) {
                    console.log("[AutoAdvance] Next via mat-icon:", text);
                    btn.style.outline = "4px solid lime";
                    btn.click();
                    return true;
                }
            }
        }

        console.log("[AutoAdvance] Next button nahi mila");
        return false;
    }

    // ============================================
    // CLICK PLAY BUTTON - Play button dhundo aur click karo
    // ============================================
    function clickPlay() {
        console.log("[AutoAdvance] Play button dhund rahe hain...");

        // Pehle directly video play karne ki koshish karo
        const videos = document.querySelectorAll('video');
        for (const video of videos) {
            if (video.paused && video.readyState >= 2) {
                console.log("[AutoAdvance] Video directly play kar rahe hain...");
                video.play().then(() => {
                    console.log("[AutoAdvance] Video playing!");
                }).catch(e => {
                    console.log("[AutoAdvance] Direct play fail:", e.message);
                });
                return true;
            }
        }

        // Play button selectors
        const playSelectors = [
            '.vjs-big-play-button',
            '.vjs-play-control',
            '[aria-label*="play" i]',
            '[aria-label*="Play" i]',
            'button[title*="play" i]',
            'mat-icon[fonticon="play_arrow"]',
            '.play-button',
            '.btn-play'
        ];

        for (const sel of playSelectors) {
            try {
                const btn = document.querySelector(sel);
                if (btn && isVisible(btn)) {
                    console.log("[AutoAdvance] Play button mila:", sel);
                    btn.style.outline = "4px solid cyan";
                    btn.click();
                    return true;
                }
            } catch (e) { }
        }

        // mat-icon se play dhundo
        const matIcons = document.querySelectorAll('mat-icon');
        for (const icon of matIcons) {
            const text = (icon.textContent || '').trim();
            if (['play_arrow', 'play_circle', 'play_circle_filled'].includes(text)) {
                const btn = icon.closest('button') || icon;
                if (isVisible(btn)) {
                    console.log("[AutoAdvance] Play via mat-icon:", text);
                    btn.style.outline = "4px solid cyan";
                    btn.click();
                    return true;
                }
            }
        }

        console.log("[AutoAdvance] Play button abhi nahi mila");
        return false;
    }

    // ============================================
    // UTILITY FUNCTIONS
    // ============================================

    // Check if element visible hai screen pe
    function isVisible(el) {
        if (!el) return false;
        const rect = el.getBoundingClientRect();
        const style = getComputedStyle(el);
        return rect.width > 0 && rect.height > 0 &&
            style.display !== 'none' &&
            style.visibility !== 'hidden';
    }

    // ============================================
    // START - Extension shuru karo
    // ============================================
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', startWatching);
    } else {
        startWatching();
    }

    console.log("[AutoAdvance] v8.0 initialized - Ready to auto-advance!");
})();