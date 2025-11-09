// content.js - Detect & highlight all dark pattern terms
const HIGHLIGHT_STYLE = "background-color:#ffeb3b;color:black;border-radius:3px;border:1px solid red;padding:1px 2px;font-weight:600;";

// Escape regex special characters
function escapeForRegex(s) { 
    return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); 
}

// Collect all text nodes in the document
function getAllTextNodes() {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const nodes = [];
    let node;
    while ((node = walker.nextNode())) {
        if (node.nodeValue && node.parentElement && !["SCRIPT","STYLE","NOSCRIPT","IFRAME","OBJECT","TEXTAREA","INPUT"].includes(node.parentElement.tagName)) {
            nodes.push(node);
        }
    }
    return nodes;
}

// Scan text nodes and highlight terms
function scanDOM(terms) {
    const nodes = getAllTextNodes();
    let total = 0;
    const categoryCount = {}; // for popup categories

    nodes.forEach(node => {
        const originalText = node.nodeValue;
        let newHTML = originalText;

        terms.forEach(item => {
            const regex = new RegExp(escapeForRegex(item.term), "gi"); // global & case-insensitive
            const matches = newHTML.match(regex);
            if (matches) {
                total += matches.length;
                categoryCount[item.category || "Other"] = (categoryCount[item.category || "Other"] || 0) + matches.length;
                newHTML = newHTML.replace(regex, `<mark style="${HIGHLIGHT_STYLE}" title="${item.category || 'Detected'}">$&</mark>`);
            }
        });

        if (newHTML !== originalText) {
            const span = document.createElement("span");
            span.innerHTML = newHTML;
            node.parentNode.replaceChild(span, node);
        }
    });

    return { total, categoryCount };
}

// Get dataset from background
async function getDatasetFromBackground() {
    return new Promise(resolve => {
        chrome.runtime.sendMessage({ action: "getDataset" }, response => {
            resolve(response.dataset || []);
        });
    });
}

// Main detection function
async function runDetection() {
    const datasetTerms = await getDatasetFromBackground();
    if (!datasetTerms.length) {
        console.log("No dataset terms received");
        return;
    }

    console.log("Dataset received:", datasetTerms.length);

    const result = scanDOM(datasetTerms);

    console.log("Total dark patterns found:", result.total);

    // Save total count in storage
    chrome.storage.local.set({ darkPatternCount: result.total });

    // Send to popup
    chrome.runtime.sendMessage({
        action: 'sendMatchData',
        matchData: { Total: result.total, Categories: result.categoryCount }
    });
}

// Run detection after page load
if (document.readyState === "complete" || document.readyState === "interactive") {
    runDetection();
} else {
    window.addEventListener("DOMContentLoaded", runDetection);
}
