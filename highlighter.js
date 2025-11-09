var fileUrl = chrome.runtime.getURL('dataset.txt');
console.log("Fetching dataset from:", fileUrl);

fetch(fileUrl)
  .then(response => response.text())
  .then(content => {
    const arr = content.split('\n').filter(Boolean);
    const words = arr.map(element => element.replace('\r', ''));
    let matchCounter = 0;
    const categoryCounts = {};

    // Get all text nodes using TreeWalker
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);

    let currentNode;
    while ((currentNode = walker.nextNode())) {
      let text = currentNode.nodeValue;
      let newText = text;

      for (let i = 0; i < words.length; i++) {
        const wordData = words[i].split('@');
        const word = wordData[0].trim();
        const category = wordData[1]?.trim();

        // More flexible matching (case-insensitive + partial)
        const regex = new RegExp(word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');

        if (regex.test(text)) {
          matchCounter++;
          if (category) categoryCounts[category] = (categoryCounts[category] || 0) + 1;

          newText = newText.replace(regex, match => {
            return `<mark style="background-color:#ffeb3b; color:black; border-radius:3px; border:1px solid red; font-weight:bold;" title="${category || 'Dark Pattern'}">${match}</mark>`;
          });
        }
      }

      if (newText !== text) {
        const span = document.createElement('span');
        span.innerHTML = newText;
        currentNode.replaceWith(span);
      }
    }

    console.log("Dark patterns found:", matchCounter);
    console.log("Category breakdown:", categoryCounts);
    chrome.storage.local.set({ darkPatternCount: matchCounter });
  })
  .catch(error => console.error("Error fetching dataset:", error));
// Get dataset
const fileUrl = chrome.runtime.getURL('dataset.txt');

fetch(fileUrl)
    .then(r => r.text())
    .then(content => {
        const arr = content.split('\n').filter(Boolean);
        const words = arr.map(e => e.replace('\r',''));
        let matchCounter = 0;
        const categoryCounts = {};

        arr.forEach(line => {
            const parts = line.split('@');
            if (parts[1]) categoryCounts[parts[1]] = 0;
        });

        // Walk all text nodes
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
        let node;
        while(node = walker.nextNode()) {
            let originalText = node.nodeValue;
            let updatedText = originalText;

            words.forEach(wordData => {
                const [word, category] = wordData.split('@');
                const regex = new RegExp(`\\b${escapeRegExp(word)}\\b`, 'gi');
                if(regex.test(originalText)){
                    matchCounter++;
                    if(category) categoryCounts[category] = (categoryCounts[category] || 0) + 1;
                    updatedText = updatedText.replace(regex, match => `<mark style="background-color: yellow; border: 2px solid red;">${match}</mark>`);
                }
            });

            if(updatedText !== originalText){
                const span = document.createElement('span');
                span.innerHTML = updatedText;
                node.replaceWith(span);
            }
        }

        // Send results to popup
        chrome.runtime.sendMessage({ action:'sendMatchData', matchData: { Total: matchCounter, Categories: categoryCounts }});
    })
    .catch(err => console.error('Error fetching dataset:', err));

function escapeRegExp(str){
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
