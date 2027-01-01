(() => {
  const buttons = Array.from(document.querySelectorAll('a.download[data-os="mac"]'), link => ({
    link, label: link.querySelector('[data-version="mac"]'),
  }));
  const valid = /^(0|[1-9]\d{0,8})\.(0|[1-9]\d{0,8})\.(0|[1-9]\d{0,8})$/;

  async function refresh() {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4000);
    try {
      // Bypass both the browser cache and the shared Pages cache for this tiny file.
      const response = await fetch('mac-version.json?t=' + Date.now(), {
        cache: 'no-store', signal: controller.signal,
      });
      if (!response.ok) return;
      const { version } = await response.json();
      if (typeof version !== 'string' || !valid.test(version)) return;
      const href = 'https://github.com/jiku100/ydhagada-legal/releases/download/' +
        `mac-v${version}/Hagada-${version}-macOS-arm64.dmg`;
      for (const { link, label } of buttons) {
        if (!label) continue;
        const current = label.textContent.slice(1);
        // An older response must not replace a newer download already on screen.
        if (valid.test(current) && current.localeCompare(version, 'en', { numeric: true }) >= 0) continue;
        link.href = href;
        label.textContent = 'v' + version;
      }
    } catch {
      // Keep the working links embedded in the page when offline or timed out.
    } finally {
      clearTimeout(timeout);
    }
  }

  refresh();
  window.addEventListener('pageshow', event => {
    if (event.persisted) refresh();
  });
})();
