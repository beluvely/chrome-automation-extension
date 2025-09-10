chrome.runtime.onInstalled.addListener(() => {
    console.log("Chrome Automation Extension installed.");
});

// Open side panel when extension icon is clicked
chrome.action.onClicked.addListener((tab) => {
    chrome.sidePanel.open({ windowId: tab.windowId });
});

// Handle messages between sidepanel and content scripts
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    console.log("Background received message:", request);
    // Relay messages if needed
    return true;
});