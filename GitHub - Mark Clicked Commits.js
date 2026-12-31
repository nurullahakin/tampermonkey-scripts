// ==UserScript==
// @name         GitHub - Mark Clicked Commits
// @namespace    https://github.com/buluterol
// @version      2026-12-31
// @description  Marks clicked commits in GitHub PR
// @author       buluterol
// @match        https://github.com/*/*/pull/*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=github.com
// @grant        none
// ==/UserScript==

(function () {
    const LINK_SELECTOR = "a[href*='/commits/']";

    // GitHub re-renders the commit rows (hydration, navigation), which removes the marks.
    // Re-mark on every DOM change.
    let isMarkScheduled = false;
    new MutationObserver(() => {
        if (isMarkScheduled) {
            return;
        }
        isMarkScheduled = true;
        requestAnimationFrame(() => {
            isMarkScheduled = false;
            markLinks();
        });
    }).observe(document.documentElement, { childList: true, subtree: true });
    markLinks();

    document.addEventListener("click", (e) => handleClick(e, 0), true);
    document.addEventListener("auxclick", (e) => handleClick(e, 1), true);

    function handleClick(e, button) {
        let link = e.target.closest(LINK_SELECTOR);
        if (!link || e.button !== button) {
            return;
        }
        markLink(link);
        markCommit(getCommitHashFromLink(link));
    }

    function markLinks() {
        let markedCommits = getMarkedCommitHashes();
        document.querySelectorAll(LINK_SELECTOR).forEach((link) => {
            if (markedCommits.includes(getCommitHashFromLink(link))) {
                markLink(link);
            }
        });
    }

    function getCommitHashFromLink(link) {
        let href = link.getAttribute("href");
        let parts = href.split("/");
        return parts[parts.length - 1];
    }

    function markLink(link) {
        link.style.opacity = "0.5";
    }

    function getMarkedCommitHashes() {
        let stored = localStorage.getItem("markedCommits");
        return stored ? JSON.parse(stored) : [];
    }

    function markCommit(commitHash) {
        let markedCommits = getMarkedCommitHashes();
        if (!markedCommits.includes(commitHash)) {
            markedCommits.push(commitHash);
            localStorage.setItem("markedCommits", JSON.stringify(markedCommits));
        }
    }
})();
