(function () {
  var statusPanel = document.getElementById("status-panel");
  if (statusPanel) {
    var statusEndpoints = [
      {
        edition: "java",
        url: "https://api.mcsrvstat.us/3/mc.ithink537.top",
        statusId: "java-status",
        playersId: "java-players",
        latencyId: "java-latency"
      },
      {
        edition: "bedrock",
        url: "https://api.mcsrvstat.us/bedrock/3/mc.ithink537.top:11003",
        statusId: "bedrock-status",
        playersId: "bedrock-players",
        latencyId: "bedrock-latency"
      }
    ];
    var statusTimestamp = document.getElementById("status-updated");
    var overallStatus = document.getElementById("status-overall");
    var statusRefreshTimer = null;

    function setEditionStatus(endpoint, result) {
      var statusElement = document.getElementById(endpoint.statusId);
      var playersElement = document.getElementById(endpoint.playersId);
      var latencyElement = document.getElementById(endpoint.latencyId);
      var card = statusElement.closest(".status-card");

      card.dataset.state = result.error ? "error" : result.data.online ? "online" : "offline";
      statusElement.textContent = result.error ? "暂不可用" : result.data.online ? "在线" : "离线";
      if (result.data && result.data.players && result.data.players.online !== undefined) {
        var onlinePlayers = Number(result.data.players.online);
        var maxPlayers = result.data.players.max;
        playersElement.textContent = "在线人数：" + onlinePlayers + " / " + (maxPlayers === undefined ? "?" : maxPlayers);
      } else {
        playersElement.textContent = "在线人数：-- / --";
      }
      latencyElement.textContent = "探测延迟：" + (result.latency === null ? "--" : result.latency + " ms");
      return result;
    }

    function requestServerStatus(endpoint) {
      var controller = new AbortController();
      var timeout = window.setTimeout(function () { controller.abort(); }, 12000);
      var startedAt = performance.now();

      return fetch(endpoint.url, { signal: controller.signal, cache: "no-store" })
        .then(function (response) {
          if (!response.ok) throw new Error("状态查询服务返回错误");
          return response.json();
        })
        .then(function (data) {
          return { endpoint: endpoint, data: data, latency: Math.round(performance.now() - startedAt) };
        })
        .catch(function () {
          return { endpoint: endpoint, data: null, latency: null, error: true };
        })
        .then(function (result) {
          window.clearTimeout(timeout);
          return setEditionStatus(endpoint, result);
        });
    }

    function refreshServerStatus() {
      statusPanel.dataset.state = "loading";
      overallStatus.textContent = "正在检测服务器";
      Promise.all(statusEndpoints.map(requestServerStatus)).then(function (results) {
        var reachable = results.filter(function (result) { return !result.error; });
        var online = reachable.filter(function (result) { return result.data.online; });
        if (online.length === results.length) {
          statusPanel.dataset.state = "online";
          overallStatus.textContent = "服务器运行中";
        } else if (online.length > 0) {
          statusPanel.dataset.state = "online";
          overallStatus.textContent = reachable.length < results.length ? "服务器可连接，部分入口检测失败" : "部分连接入口在线";
        } else if (reachable.length === results.length) {
          statusPanel.dataset.state = "offline";
          overallStatus.textContent = "服务器暂不可连接";
        } else if (reachable.length > 0) {
          statusPanel.dataset.state = "error";
          overallStatus.textContent = "部分状态暂时无法检测";
        } else {
          statusPanel.dataset.state = "error";
          overallStatus.textContent = "状态查询服务暂不可用";
        }

        if (statusTimestamp) {
          statusTimestamp.textContent = "更新于 " + new Intl.DateTimeFormat("zh-CN", {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit"
          }).format(new Date());
        }
      });
    }

    function scheduleStatusRefresh() {
      window.clearInterval(statusRefreshTimer);
      statusRefreshTimer = window.setInterval(function () {
        if (!document.hidden) refreshServerStatus();
      }, 60000);
    }

    refreshServerStatus();
    scheduleStatusRefresh();
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden) refreshServerStatus();
    });
  }

  var copyButtons = document.querySelectorAll("[data-copy]");
  copyButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      var value = button.getAttribute("data-copy");
      var original = button.textContent;
      function copied() {
        button.textContent = "已复制";
        window.setTimeout(function () { button.textContent = original; }, 1600);
      }
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(value).then(copied).catch(function () {
          window.prompt("请复制：", value);
        });
      } else {
        window.prompt("请复制：", value);
      }
    });
  });

  const reader = document.getElementById("reader");
  const chosen = new URLSearchParams(location.search).get("article");
  if (!reader) {
    if (chosen || location.hash === "#news") {
      const dest = new URL(chosen?.startsWith("staff-") ? "admin.html" : "articles.html", location.href);
      if (chosen) dest.searchParams.set("article", chosen);
      location.replace(dest.href);
    }
    return;
  }
  const articleContent = document.getElementById("article-content");
  const shareButton = document.getElementById("article-share");
  const directory = document.getElementById("directory");
  const search = document.getElementById("find");
  const toc = document.getElementById("toc");
  const compact = matchMedia("(max-width: 760px)");
  const templates = [...document.querySelectorAll("template[data-group]")];
  const links = new Map();
  let activeArticleId;
  let category;
  let section;
  for (const t of templates) {
    if (category !== t.dataset.group) {
      category = t.dataset.group;
      section = document.createElement("section");
      const heading = document.createElement("h3");
      heading.textContent = category;
      section.append(heading);
      directory.append(section);
    }
    const a = document.createElement("a");
    a.textContent = t.content.querySelector("h1").textContent;
    a.href = "?article=" + encodeURIComponent(t.id);
    links.set(t.id, a);
    section.append(a);
  }
  function layout() { toc.open = !compact.matches; }
  layout();
  compact.addEventListener("change", layout);
  search.addEventListener("input", () => {
    const term = search.value.trim().toLowerCase();
    let hits = 0;
    for (const t of templates) {
      const a = links.get(t.id);
      a.hidden = !t.content.textContent.toLowerCase().includes(term);
      if (!a.hidden) hits++;
    }
    for (const group of directory.children) group.hidden = !group.querySelector("a:not([hidden])");
    document.getElementById("no-hit").hidden = hits > 0;
  });
  function display(id, scroll) {
    if (lightbox.open) closeLightbox();
    activeArticleId = links.has(id) ? id : templates[0].id;
    const t = document.getElementById(activeArticleId);
    const selected = links.get(activeArticleId);
    for (const a of links.values()) a.removeAttribute("aria-current");
    selected.setAttribute("aria-current", "page");
    document.title = selected.textContent + " · " + reader.dataset.title + " · MC 三国时代";
    document.getElementById("category").textContent = t.dataset.group;
    articleContent.replaceChildren(t.content.cloneNode(true));
    prepareArticleImages();
    if (compact.matches) toc.open = false;
    if (scroll) {
      articleContent.focus({preventScroll:true});
      window.scrollTo({top:0,behavior:"instant"});
    }
  }
  reader.addEventListener("click", e => {
    const a = e.target.closest("a");
    if (!a || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || e.button !== 0) return;
    const url = new URL(a.href);
    const id = url.searchParams.get("article");
    if (url.pathname !== location.pathname || url.origin !== location.origin || !links.has(id)) return;
    e.preventDefault();
    if (id !== activeArticleId) history.pushState({}, "", url);
    display(id, true);
  });
  window.addEventListener("popstate", () => display(new URLSearchParams(location.search).get("article"), true));

  var lightbox = document.getElementById("image-lightbox");
  var lightboxImage = document.getElementById("lightbox-image");
  var lightboxCaption = document.getElementById("lightbox-caption");
  var lightboxCounter = document.getElementById("lightbox-counter");
  var lightboxClose = document.getElementById("lightbox-close");
  var lightboxPrevious = document.getElementById("lightbox-previous");
  var lightboxNext = document.getElementById("lightbox-next");
  var articleImages = [];
  var currentImageIndex = 0;
  var lastImageTrigger = null;

  function prepareArticleImages() {
    if (!articleContent) return;
    articleImages = Array.prototype.slice.call(articleContent.querySelectorAll("img"));
    articleImages.forEach(function (image, index) {
      image.setAttribute("tabindex", "0");
      image.setAttribute("role", "button");
      image.setAttribute("aria-label", (image.alt || "文章图片") + "，点击放大预览");
      image.addEventListener("click", function () { openLightbox(index, image); });
      image.addEventListener("keydown", function (event) {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          openLightbox(index, image);
        }
      });
    });
  }

  function renderLightboxImage() {
    if (!articleImages.length || !lightboxImage) return;
    var image = articleImages[currentImageIndex];
    lightboxImage.src = image.currentSrc || image.src;
    lightboxImage.alt = image.alt || "文章图片";
    lightboxCaption.textContent = image.alt || "";
    lightboxCounter.textContent = (currentImageIndex + 1) + " / " + articleImages.length;
    var multipleImages = articleImages.length > 1;
    lightboxPrevious.hidden = !multipleImages;
    lightboxNext.hidden = !multipleImages;
  }

  function openLightbox(index, trigger) {
    if (!lightbox || !articleImages.length) return;
    currentImageIndex = index;
    lastImageTrigger = trigger;
    renderLightboxImage();
    if (typeof lightbox.showModal === "function") {
      lightbox.showModal();
    } else {
      lightbox.setAttribute("open", "");
    }
    lightboxClose.focus();
  }

  function closeLightbox() {
    if (!lightbox) return;
    if (typeof lightbox.close === "function" && lightbox.open) {
      lightbox.close();
    } else {
      lightbox.removeAttribute("open");
    }
  }

  function changeLightboxImage(step) {
    if (articleImages.length < 2) return;
    currentImageIndex = (currentImageIndex + step + articleImages.length) % articleImages.length;
    renderLightboxImage();
  }

  if (shareButton) {
    shareButton.addEventListener("click", function () {
      if (!activeArticleId) return;
      var shareUrl = new URL(window.location.href);
      shareUrl.hash = "";
      shareUrl.searchParams.set("article", activeArticleId);
      var link = shareUrl.toString();
      var originalText = shareButton.textContent;
      function copied() {
        shareButton.textContent = "链接已复制";
        window.setTimeout(function () { shareButton.textContent = originalText; }, 1800);
      }
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(link).then(copied).catch(function () {
          window.prompt("复制文章分享链接：", link);
        });
      } else {
        window.prompt("复制文章分享链接：", link);
      }
    });
  }
  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
  if (lightboxPrevious) lightboxPrevious.addEventListener("click", function () { changeLightboxImage(-1); });
  if (lightboxNext) lightboxNext.addEventListener("click", function () { changeLightboxImage(1); });
  if (lightbox) {
    lightbox.addEventListener("click", function (event) {
      if (event.target === lightbox) closeLightbox();
    });
    lightbox.addEventListener("close", function () {
      if (lastImageTrigger && lastImageTrigger.isConnected) lastImageTrigger.focus();
    });
  }
  document.addEventListener("keydown", function (event) {
    if (!lightbox || !lightbox.open) return;
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      changeLightboxImage(-1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      changeLightboxImage(1);
    } else if (event.key === "Escape") {
      event.preventDefault();
      closeLightbox();
    }
  });

  display(chosen, false);
})();
