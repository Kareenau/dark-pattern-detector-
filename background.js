// background.js

let datasetTerms = [];

// Load dataset once when extension is installed or updated
chrome.runtime.onInstalled.addListener(async () => {
    try {
        const url = chrome.runtime.getURL("dataset.txt");
        const res = await fetch(url);
        const text = await res.text();

        datasetTerms = text.split(/\r?\n/)
                           .map(line => line.trim())
                           .filter(Boolean)
                           .map(line => {
                               const [term, category] = line.split('@');
                               return { term: term.trim(), category: category ? category.trim() : "" };
                           });

        console.log("Dataset loaded in background:", datasetTerms.length);
    } catch (e) {
        console.error("Failed to load dataset:", e);
    }
});

// Respond to requests from content scripts
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.action === "getDataset") {
        sendResponse({ dataset: datasetTerms });
    }
});

// Execute highlighter.js on toolbar click
chrome.action.onClicked.addListener(async (tab) => {
    try {
        if (tab && tab.id) {
            await chrome.scripting.executeScript({
                target: { tabId: tab.id },
                files: ['highlighter.js']
            });

            // Show temporary badge
            chrome.action.setBadgeText({ text: 'ON' });
            chrome.action.setBadgeBackgroundColor({ color: '#FFEB3B' });

            setTimeout(() => {
                chrome.action.setBadgeText({ text: '' });
            }, 2000);

            console.log('Script executed successfully.');
        } else {
            console.error('Tab is not valid.');
        }
    } catch (error) {
        console.error('Error executing script:', error);
    }
});
