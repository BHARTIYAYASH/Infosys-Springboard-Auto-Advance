// ===== BACKGROUND SERVICE WORKER v1.0 =====
// Ye frames ke beech communication handle karta hai
// Aur scripts ko force inject karta hai all frames mein

console.log("[AutoAdvance] Background service worker started");

// CONTENT SCRIPTS SE MESSAGES RECEIVE KARO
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

// JAB TAB UPDATE HO, SCRIPT INJECT KARO
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
    if (changeInfo.status === 'complete' && tab.url) {
        if (tab.url.includes('onwingspan.com') || tab.url.includes('techademy.com')) {
            console.log("[AutoAdvance] Injecting into tab:", tab.url);

            // INJECT IN ALL FRAMES
            chrome.scripting.executeScript({
                target: { tabId: tabId, allFrames: true },
                files: ['content.js']
            }).catch(err => console.log("[AutoAdvance] Injection error:", err));
        }
    }
});
