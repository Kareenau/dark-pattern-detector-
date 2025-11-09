document.addEventListener('DOMContentLoaded', () => {
    // ------------------ Toggle Button ------------------
    const b1 = document.getElementById("b1");
    const bImage = document.getElementById("b_image");
    if (b1 && bImage) {
        let clickCount = 0;
        b1.addEventListener('click', () => {
            if (clickCount % 2 === 0) {
                bImage.src = "button_on.svg";
                // chrome.scripting.executeScript can be added here if needed
            } else {
                bImage.src = "button_off.svg";
                if (chrome.tabs) chrome.tabs.reload(); // reload current tab
            }
            clickCount++;
        });
    }

    // ------------------ Listen for messages ------------------
    const countEl = document.getElementById('count');
    const catList = document.getElementById("categoryList");

    if (chrome.runtime && chrome.runtime.onMessage) {
        chrome.runtime.onMessage.addListener((message) => {
            if (message.action === 'sendMatchData') {
                if (countEl) countEl.textContent = message.matchData.Total;

                if (catList) {
                    catList.innerHTML = ""; // clear old items
                    const Categories = message.matchData.Categories;
                    for (const category in Categories) {
                        const value = Categories[category];
                        if (value !== 0) {
                            const li = document.createElement("li");
                            li.textContent = `${category}: ${value}`;
                            catList.appendChild(li);
                        }
                    }
                }
            }
        });
    }

    // ------------------ Dark mode toggle ------------------
    const darkBtn = document.getElementById("dark-mode");
    if (darkBtn) {
        darkBtn.addEventListener('click', () => {
            document.body.classList.toggle("light");
            ["extension_name", "b1", "dark-mode"].forEach(id => {
                const el = document.getElementById(id);
                if (el) el.classList.toggle("light");
            });
            document.querySelectorAll(".github-link").forEach(l => l.classList.toggle("light"));
        });
    }

    // ------------------ Category collapsible ------------------
    const categoryShow = document.getElementById("categoryShow");
    if (categoryShow) {
        categoryShow.addEventListener('click', () => {
            const content = document.getElementById("collapsibleCategory");
            const mainContainer = document.querySelector(".counter-container");
            if (!content || !mainContainer) return;

            if (content.style.display === "flex") {
                content.style.display = "none";
                document.body.style.height = "400px";
                mainContainer.style.flex = "0 1 auto";
            } else {
                content.style.display = "flex";
                mainContainer.style.display = "flex";
                mainContainer.style.flex = "1";
                document.body.style.minHeight = "400px";
                document.body.style.height = "auto";
                mainContainer.style.marginBottom = "10px";
                mainContainer.style.marginTop = "5px";
            }
        });
    }

    // ------------------ Optional: debug fetch dataset ------------------
    if (chrome.runtime && chrome.runtime.getURL) {
        fetch(chrome.runtime.getURL('dataset.txt'))
            .then(r => r.text())
            .then(txt => {
                console.log('dataset length (chars):', txt.length);
                console.log('sample:', txt.slice(0,200));
            })
            .catch(e => console.log('fetch dataset error', e));
    }
});
