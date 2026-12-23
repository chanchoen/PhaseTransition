(() => {
  "use strict";

  const body = document.body;
  const repo = body.dataset.repo;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Clips wait for a tap when the reader asked for less motion or less data.
  const startsPaused = reducedMotion || Boolean(navigator.connection && navigator.connection.saveData);

  function repoUrl(path) {
    return `https://github.com/${repo}/${path}`;
  }

  // Download buttons open the release pages until showNewestInstallers finds each platform's installer.
  function linkDownloads(selector, url) {
    document.querySelectorAll(selector).forEach((link) => { link.href = url; });
  }

  function linkRepo() {
    linkDownloads("[data-download]", repoUrl("releases/latest"));
    linkDownloads("[data-download-mac]", repoUrl("releases"));
    document.querySelectorAll("[data-repo-link]").forEach((link) => {
      link.href = repoUrl(link.dataset.repoLink);
    });
  }

  function promote(button) {
    const row = button.parentElement;
    row.querySelectorAll(".button").forEach((other) => {
      other.classList.toggle("button--primary", other === button);
      other.classList.toggle("button--secondary", other !== button);
    });
    row.prepend(button);
  }

  // The first button is what this device can do: its own installer, or the demo where the app does not run.
  function leadHeroButton() {
    const platform = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || "";
    const isMac = /mac/i.test(platform);
    const isHandheld = /android|iphone|ipad|ipod/i.test(navigator.userAgent) || (isMac && navigator.maxTouchPoints > 1);
    if (isHandheld) {
      promote(document.querySelector("[data-watch-demo]"));
      return;
    }
    if (!isMac) return;
    promote(document.querySelector('[data-platform-button="mac"]'));
    document.querySelector('[data-platform="windows"]').before(document.querySelector('[data-platform="mac"]'));
  }

  // On a narrow screen the sections are a row that scrolls sideways: the current one is kept in sight.
  function revealLink(link) {
    const row = link.parentElement;
    if (row.scrollWidth <= row.clientWidth) return;
    const left = link.offsetLeft - (row.clientWidth - link.offsetWidth) / 2;
    row.scrollTo({ left, behavior: reducedMotion ? "auto" : "smooth" });
  }

  function highlightNavigation() {
    const links = new Map();
    document.querySelectorAll(".nav__links a").forEach((link) => {
      links.set(link.getAttribute("href").slice(1), link);
    });
    const sections = [...links.keys()].map((id) => document.getElementById(id)).filter(Boolean);
    if (!("IntersectionObserver" in window) || sections.length === 0) return;
    const visible = new Set();
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) visible.add(entry.target.id);
        else visible.delete(entry.target.id);
      });
      const current = sections.find((section) => visible.has(section.id));
      links.forEach((link, id) => {
        if (current && id === current.id) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      });
      if (current) revealLink(links.get(current.id));
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach((section) => observer.observe(section));
  }

  function mountTeaser() {
    const id = body.dataset.youtubeId;
    const teaser = document.querySelector("[data-teaser]");
    if (!id || !teaser) return;
    const button = document.createElement("button");
    button.className = "teaser__play";
    button.type = "button";
    button.setAttribute("aria-label", "Play the tour video (YouTube)");
    button.style.backgroundImage = `url("https://i.ytimg.com/vi/${encodeURIComponent(id)}/maxresdefault.jpg")`;
    button.innerHTML = '<span>▶ Play tour video</span>';
    button.addEventListener("click", () => {
      const frame = document.createElement("iframe");
      frame.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0`;
      frame.title = "PhaseTransition tour video";
      frame.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
      frame.allowFullscreen = true;
      teaser.replaceChildren(frame);
    });
    teaser.replaceChildren(button);
    const download = teaser.dataset.videoDownload;
    const links = document.querySelector("[data-teaser-links]");
    if (download && links) {
      links.querySelector("[data-teaser-download]").href = download;
      links.hidden = false;
    }
  }

  const kIcons = {
    pause: "M7 4.5v11M13 4.5v11",
    play: "M6.5 4.5v11l9-5.5z",
    enlarge: "M12 4h4v4M8 16H4v-4M16 4l-5 5M4 16l5-5",
    close: "M5 5l10 10M15 5 5 15",
  };

  function setIcon(button, icon, label) {
    button.innerHTML = `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="${kIcons[icon]}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    button.setAttribute("aria-label", label);
    button.title = label;
  }

  function iconButton(icon, label, onClick) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "icon-button";
    setIcon(button, icon, label);
    button.addEventListener("click", onClick);
    return button;
  }

  // Play and Pause of one video; onChoice hears what the reader chose, not what scrolling did.
  function playButton(video, onChoice) {
    const button = iconButton("play", "Play clip", () => {
      onChoice(!video.paused);
      if (video.paused) video.play().catch(() => {});
      else video.pause();
    });
    video.addEventListener("play", () => setIcon(button, "pause", "Pause clip"));
    video.addEventListener("pause", () => setIcon(button, "play", "Play clip"));
    return button;
  }

  function clipVideo(figure) {
    const picture = figure.querySelector("img");
    const video = document.createElement("video");
    video.src = figure.dataset.video;
    if (figure.dataset.poster) video.poster = figure.dataset.poster;
    video.width = Number(picture.getAttribute("width"));
    video.height = Number(picture.getAttribute("height"));
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.preload = startsPaused ? "none" : "metadata";
    video.setAttribute("aria-label", picture.alt);
    return video;
  }

  // The clip over the whole window, at its own size where that is wider than a phone: it scrolls sideways, or fits.
  function openViewer(clip) {
    const wasPlaying = !clip.paused;
    clip.pause();
    const video = clip.cloneNode();
    video.muted = true;
    video.currentTime = clip.currentTime;

    const viewer = document.createElement("dialog");
    viewer.className = "viewer";
    viewer.setAttribute("aria-label", clip.getAttribute("aria-label"));
    const stage = document.createElement("div");
    stage.className = "viewer__stage";
    stage.style.setProperty("--w", `${clip.width}px`);
    stage.style.setProperty("--clip-ratio", String(clip.width / clip.height));
    stage.append(video);

    const size = document.createElement("button");
    size.type = "button";
    size.className = "button viewer__size";
    const setFit = (isFit) => {
      stage.classList.toggle("viewer__stage--fit", isFit);
      size.textContent = isFit ? "Actual size" : "Fit to screen";
      stage.scrollLeft = (stage.scrollWidth - stage.clientWidth) / 2;
    };
    size.addEventListener("click", () => setFit(!stage.classList.contains("viewer__stage--fit")));

    const bar = document.createElement("div");
    bar.className = "viewer__bar";
    bar.append(playButton(video, () => {}), size, iconButton("close", "Close", () => viewer.close()));
    viewer.append(bar, stage);
    stage.addEventListener("click", (event) => { if (event.target === stage) viewer.close(); });

    const sizes = new ResizeObserver(() => {
      size.hidden = clip.width <= stage.clientWidth || stage.clientHeight * (clip.width / clip.height) <= stage.clientWidth;
    });
    sizes.observe(stage);
    viewer.addEventListener("close", () => {
      sizes.disconnect();
      viewer.remove();
      if (wasPlaying) clip.play().catch(() => {});
    });
    document.body.append(viewer);
    viewer.showModal();
    setFit(false);
    if (wasPlaying) video.play().catch(() => {});
  }

  function mountClips() {
    document.querySelectorAll("figure.media[data-video]").forEach((figure) => {
      let video = null;
      let isHeld = startsPaused;
      const load = () => {
        video = clipVideo(figure);
        video.addEventListener("click", () => openViewer(video));
        const controls = document.createElement("div");
        controls.className = "media__controls";
        controls.append(
          playButton(video, (isPaused) => { isHeld = isPaused; }),
          iconButton("enlarge", "Enlarge clip", () => openViewer(video)),
        );
        figure.replaceChildren(video, controls);
      };
      new IntersectionObserver((entries) => {
        const { isIntersecting } = entries.at(-1);
        if (isIntersecting && !video) load();
        if (!video) return;
        if (!isIntersecting) video.pause();
        else if (!isHeld) video.play().catch(() => {});
      }, { rootMargin: "200px 0px" }).observe(figure);
    });
  }

  function formatSize(bytes) {
    return bytes >= 2 ** 30 ? `${(bytes / 2 ** 30).toFixed(2)} GB` : `${Math.round(bytes / 2 ** 20)} MB`;
  }

  function formatDate(iso) {
    return new Date(iso).toLocaleDateString("en", { year: "numeric", month: "long", day: "numeric" });
  }

  function offerShaCopy(card) {
    const button = card.querySelector("[data-copy-sha]");
    button.hidden = !navigator.clipboard || !/^[0-9a-f]{64}$/.test(card.querySelector("[data-release-sha]").textContent);
  }

  function mountShaCopy() {
    document.querySelectorAll("[data-platform]").forEach((card) => {
      const button = card.querySelector("[data-copy-sha]");
      button.addEventListener("click", async () => {
        const sha = card.querySelector("[data-release-sha]");
        try {
          await navigator.clipboard.writeText(sha.textContent);
        } catch (error) {
          window.getSelection().selectAllChildren(sha);
          return;
        }
        button.textContent = "Copied";
        setTimeout(() => { button.textContent = "Copy"; }, 2000);
      });
      offerShaCopy(card);
    });
  }

  // Each platform has its own newest installer: one platform's release can come before the other's.
  function showNewestInstallers(releases) {
    const platforms = [
      ["windows", "[data-download]", /_(?:windows_)?x64-setup\.exe$/],
      ["mac", "[data-download-mac]", /_(?:macos_arm64|aarch64)\.pkg$/],
    ];
    platforms.forEach(([platform, buttons, pattern]) => {
      const installerOf = (release) => release.assets.find((asset) => pattern.test(asset.name));
      const release = releases.find(installerOf);
      if (!release) return;
      const installer = installerOf(release);
      linkDownloads(buttons, installer.browser_download_url);
      const card = document.querySelector(`[data-platform="${platform}"]`);
      card.querySelector("[data-release-version]").textContent = `Version ${release.tag_name.replace(/^v/, "")}`;
      card.querySelector("[data-release-date]").textContent = formatDate(release.published_at);
      card.querySelector("[data-release-size]").textContent = formatSize(installer.size);
      if (installer.digest && installer.digest.startsWith("sha256:")) {
        card.querySelector("[data-release-sha]").textContent = installer.digest.slice(7);
      }
      offerShaCopy(card);
    });
  }

  async function loadReleases() {
    try {
      const response = await fetch(`https://api.github.com/repos/${repo}/releases?per_page=20`, {
        headers: { Accept: "application/vnd.github+json" },
      });
      if (!response.ok) return;
      showNewestInstallers((await response.json())
        .filter((release) => !release.draft && !release.prerelease && /^v\d/.test(release.tag_name)));
    } catch (error) {
      // The static content stays when the API is unreachable or rate-limited.
    }
  }

  linkRepo();
  leadHeroButton();
  highlightNavigation();
  mountTeaser();
  mountClips();
  mountShaCopy();
  loadReleases();
})();
