// ===== BACKGROUND SERVICE WORKER v8.0 =====
// Ye frames ke beech communication handle karta hai
// Aur scripts ko force inject karta hai all frames mein

console.log("[AutoAdvance] Background service worker started");

// Content scripts se messages receive karo
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    console.log("[AutoAdvance] Background received:", message, "from tab:", sender.tab?.id);

    if (message.type === 'VIDEO_ENDED') {
        console.log("[AutoAdvance] Video end signal aaya, forwarding to main page...");

        // Main page ko message bhejo
        if (sender.tab?.id) {
            chrome.tabs.sendMessage(sender.tab.id, { type: 'CLICK_NEXT' })
                .catch(err => console.log("[AutoAdvance] Tab message error:", err));
        }
    }

    return true;
});

// Jab tab update ho, script inject karo
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
    if (changeInfo.status === 'complete' && tab.url) {
        if (tab.url.includes('onwingspan.com') || tab.url.includes('techademy.com')) {
            console.log("[AutoAdvance] Injecting into tab:", tab.url);

            // All frames mein inject karo
            chrome.scripting.executeScript({
                target: { tabId: tabId, allFrames: true },
                files: ['content.js']
            }).catch(err => console.log("[AutoAdvance] Injection error:", err));
        }
    }
});
