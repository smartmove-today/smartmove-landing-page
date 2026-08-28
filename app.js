/*
 * Smart Move Today — GitHub Releases & Direct APK Download Manager
 */
const GITHUB_REPO = "smartmove-today/smartmove-landing-page";
const FALLBACK_DOWNLOAD_URL = "https://github.com/smartmove-today/smartmove-landing-page/releases/download/v1.0.0/smartmove-today-download.apk";

document.addEventListener("DOMContentLoaded", () => {
  // Set copyright year dynamically
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Status indicator
  const statusEl = document.getElementById("download-status");
  if (statusEl) statusEl.textContent = "Android app · Free to download";

  const downloadLinks = document.querySelectorAll("[data-download-link]");
  let activeDownloadUrl = FALLBACK_DOWNLOAD_URL;

  // Background download executor without tab redirection
  const triggerDirectDownload = (url) => {
    const hiddenAnchor = document.createElement("a");
    hiddenAnchor.href = url;
    hiddenAnchor.setAttribute("download", "smartmove-today-download.apk");
    hiddenAnchor.rel = "noopener noreferrer";
    hiddenAnchor.style.display = "none";

    document.body.appendChild(hiddenAnchor);
    hiddenAnchor.click();
    document.body.removeChild(hiddenAnchor);
  };

  // Bind click handlers to all download anchors
  downloadLinks.forEach((link) => {
    link.href = activeDownloadUrl;
    link.setAttribute("download", "smartmove-today-download.apk");

    link.addEventListener("click", (e) => {
      e.preventDefault();
      triggerDirectDownload(activeDownloadUrl);
    });
  });

  // Fetch the latest APK asset directly from GitHub Releases API
  async function syncLatestRelease() {
    try {
      const response = await fetch(`https://api.github.com/repos/${GITHUB_REPO}/releases/latest`);
      if (!response.ok) return;

      const releaseData = await response.json();
      const apkAsset = releaseData.assets?.find((asset) =>
        asset.name.endsWith(".apk") || asset.browser_download_url.endsWith(".apk")
      );

      if (apkAsset && apkAsset.browser_download_url) {
        activeDownloadUrl = apkAsset.browser_download_url;
        downloadLinks.forEach((link) => {
          link.href = activeDownloadUrl;
        });
      }

      if (statusEl && releaseData.tag_name) {
        statusEl.textContent = `Android app (${releaseData.tag_name}) · Free to download`;
      }
    } catch {
      // Retains default FALLBACK_DOWNLOAD_URL on rate limit or offline mode
    }
  }

  syncLatestRelease();
});