document.addEventListener("DOMContentLoaded", function() {
  // --- DESKTOP/MAIN LOGIC (unchanged from your working version) ---
  const projectRows = document.querySelectorAll(".project-row.item");
  const previewArea = document.getElementById("preview-area");
  const projectDescription = document.getElementById("project-description");
  const hoverPreview = document.getElementById("hover-preview");
  const hoverScrollable = document.getElementById("hover-scrollable");
  const fullPreview = document.getElementById("full-preview");
  const fullScrollable = document.getElementById("full-scrollable");
  const brandLink = document.getElementById("brand-link");
  const aboutLink = document.getElementById("about-link");
  const contactLink = document.getElementById("contact-link");

  // --- RESPONSIVE IMAGES ---
  // Smaller sizes are made by scripts/make_images.py. If one is missing, the
  // original is used instead.
  const PREVIEW_SIZES = "(max-width: 740px) 99vw, 38vw";

  function setImageSource(img, url) {
    const base = url.replace(/\.webp$/, "");
    if (base !== url) {
      img.addEventListener("error", function() {
        img.removeAttribute("srcset");
      }, { once: true });
      img.sizes = PREVIEW_SIZES;
      img.srcset = `${base}-640.webp 640w, ${base}-960.webp 960w, ${url} 1280w`;
    }
    img.src = url;
  }

  // Let the browser handle new-tab clicks (Ctrl/Cmd/Shift/Alt) on links
  function isModifiedClick(event) {
    return event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
  }

  // --- PRELOAD HOVER IMAGES (desktop only, once the page has loaded) ---
  window.addEventListener("load", function() {
    if (isMobile()) return;
    projectRows.forEach(row => {
      const images = JSON.parse(row.getAttribute("data-images") || "[]");
      if (images[0]) {
        const img = new window.Image();
        img.fetchPriority = "low";
        setImageSource(img, images[0]);
      }
    });
  });

  // About & Contact content (keep in step with about/index.html)
  const headerContent = {
    "about": {
      preview: "About me & about work",
      full: `<h2>About Andrei Serban</h2>
        <p>Andrei Serban is a photographer and visual artist based in The Hague, Netherlands. He presents contemporary portrait, fashion, editorial and fine art photography.</p>
        <p>He studies Photography at the Royal Academy of Art, The Hague (KABK), expected 2028, and completed Fashion Image at Central Saint Martins in 2022.</p>
        <h3>Group Shows</h3>
        <ul>
          <li>Living Spaces II — Constanța Art Museum, Romania, 2026</li>
          <li>The Choir — Paradise, Den Haag, 2026</li>
          <li>Table for 1(1) — Den Haag, 2025</li>
        </ul>
        <h3>Book Exhibition and Launch</h3>
        <p>2/3 Galeria — CHIPS Exhibition &amp; Book Launch, 2024.</p>
        <h3>Recognition</h3>
        <p>CHIPS received <a href="https://localdesignawards.ro/chips/">LDA Best Book Design 2025</a> and was nominated for Best Book Design from all over the world by Stiftung Buchkunst in 2026.</p>`
    },
    "contact": {
      preview: "Inquiries & Contact Information",
      full: `<h2>Contact</h2>
        <p>For photography and project inquiries, email <a href="mailto:reiserban@gmail.com">reiserban@gmail.com</a> or connect on <a href="https://www.instagram.com/andreiserbahn/">Instagram</a>.</p>`
    }
  };

  function headerContentMarkup(content) {
    return `<div class="header-content">${content}</div>`;
  }

  let currentActiveRow = null;
  let currentActiveHeader = null;
  let isHoveringRow = false;
  let fullPreviewLoadSession = 0;

  function isMobile() {
    return window.innerWidth <= 740;
  }

  // Toggle preview area for mobile About/Contact
  function showMobilePreviewArea(active) {
    if (!previewArea) return;
    if (isMobile()) {
      if (active) {
        previewArea.classList.add('show-mobile-preview');
      } else {
        previewArea.classList.remove('show-mobile-preview');
      }
    }
  }

  // On resize/orientationchange, reset preview area visibility
  function handleMobilePreviewReset() {
    if (!previewArea) return;
    if (isMobile()) {
      if (currentActiveHeader === "about" || currentActiveHeader === "contact") {
        previewArea.classList.add('show-mobile-preview');
      } else {
        previewArea.classList.remove('show-mobile-preview');
      }
    } else {
      // Always visible on desktop, no special class needed
      previewArea.classList.remove('show-mobile-preview');
    }
  }

  // Only re-render mobile project list if mode (mobile/desktop) actually changed
  let lastMobileState = null;
  function handleResponsiveChange() {
    const nowMobile = isMobile();
    if (nowMobile !== lastMobileState) {
      renderMobileProjectList();
      lastMobileState = nowMobile;
    }
  }
  window.addEventListener("resize", handleResponsiveChange);
  window.addEventListener("orientationchange", handleResponsiveChange);

  brandLink.addEventListener("click", function(e) {
    e.preventDefault();
    projectRows.forEach(r => {
      r.classList.remove("active");
      r.classList.remove("hovering");
    });
    if (aboutLink) aboutLink.classList.remove("active", "hovering");
    if (contactLink) contactLink.classList.remove("active", "hovering");
    currentActiveRow = null;
    currentActiveHeader = null;
    isHoveringRow = false;
    if (hoverScrollable) hoverScrollable.innerHTML = "";
    if (hoverPreview) hoverPreview.style.display = "none";
    if (fullScrollable) fullScrollable.innerHTML = "";
    if (fullPreview) fullPreview.style.display = "none";
    if (projectDescription) projectDescription.textContent = "";
    fullPreviewLoadSession++;
    history.pushState(null, '', window.location.pathname + window.location.search);
    showMobilePreviewArea(false);
  });

  // SEO UPDATE: Add alt text to full preview images
  function showFullPreviewForActiveRow() {
    if (currentActiveRow) {
      const images = JSON.parse(currentActiveRow.getAttribute("data-images") || "[]");
      const alts = JSON.parse(currentActiveRow.getAttribute("data-alts") || "[]");
      const projectTitle = currentActiveRow.getAttribute("data-project-id") || "";
      
      if (fullScrollable) {
        fullScrollable.innerHTML = "";
        images.forEach(function(url, idx) {
          const img = document.createElement("img");
          // Use alt text from data-alts, with fallback
          img.alt = alts[idx] || `Fine art photography by Andrei Serban - ${projectTitle} image ${idx + 1}`;
          img.loading = "lazy";
          setImageSource(img, url);
          fullScrollable.appendChild(img);
        });
      }
      if (fullPreview) fullPreview.style.display = images.length ? "" : "none";
      if (projectDescription)
        projectDescription.textContent = currentActiveRow.getAttribute("data-description") || "";
    }
    if (isMobile()) showMobilePreviewArea(false);
  }

  function showHeaderPreview(type) {
    if (!headerContent[type]) return;
    if (hoverScrollable) {
      hoverScrollable.innerHTML = headerContentMarkup(headerContent[type].preview);
    }
    if (hoverPreview) hoverPreview.style.display = "";
    if (fullPreview) fullPreview.style.display = "none";
    if (projectDescription) projectDescription.textContent = "";
  }

  function showHeaderFull(type) {
    if (!headerContent[type]) return;
    if (fullScrollable) {
      fullPreviewLoadSession++;
      fullScrollable.innerHTML = headerContentMarkup(headerContent[type].full);
    }
    if (fullPreview) fullPreview.style.display = "";
    if (hoverPreview) hoverPreview.style.display = "none";
    if (projectDescription) projectDescription.textContent = (type === "about" ? "About" : "Contact");
    showMobilePreviewArea(true);
  }

  if (aboutLink) {
    aboutLink.addEventListener("mouseenter", function() {
      aboutLink.classList.add("hovering");
      showHeaderPreview("about");
      if (projectDescription) projectDescription.textContent = "";
    });
    aboutLink.addEventListener("mouseleave", function() {
      aboutLink.classList.remove("hovering");
      setTimeout(() => {
        if (currentActiveRow) {
          showFullPreviewForActiveRow();
          if (hoverPreview) hoverPreview.style.display = "none";
        } else if (currentActiveHeader) {
          showHeaderFull(currentActiveHeader);
          if (hoverPreview) hoverPreview.style.display = "none";
        } else {
          if (hoverScrollable) hoverScrollable.innerHTML = "";
          if (hoverPreview) hoverPreview.style.display = "none";
          if (fullScrollable) fullScrollable.innerHTML = "";
          if (fullPreview) fullPreview.style.display = "none";
          if (projectDescription) projectDescription.textContent = "";
        }
      }, 10);
    });
    aboutLink.addEventListener("click", function(e) {
      if (isModifiedClick(e)) return;
      e.preventDefault();
      projectRows.forEach(r => r.classList.remove("active"));
      if (contactLink) contactLink.classList.remove("active");
      aboutLink.classList.add("active");
      currentActiveRow = null;
      currentActiveHeader = "about";
      showHeaderFull("about");
      fullPreviewLoadSession++;
      history.pushState(null, '', '#about');
    });
  }

  if (contactLink) {
    contactLink.addEventListener("mouseenter", function() {
      contactLink.classList.add("hovering");
      showHeaderPreview("contact");
      if (projectDescription) projectDescription.textContent = "";
    });
    contactLink.addEventListener("mouseleave", function() {
      contactLink.classList.remove("hovering");
      setTimeout(() => {
        if (currentActiveRow) {
          showFullPreviewForActiveRow();
          if (hoverPreview) hoverPreview.style.display = "none";
        } else if (currentActiveHeader) {
          showHeaderFull(currentActiveHeader);
          if (hoverPreview) hoverPreview.style.display = "none";
        } else {
          if (hoverScrollable) hoverScrollable.innerHTML = "";
          if (hoverPreview) hoverPreview.style.display = "none";
          if (fullScrollable) fullScrollable.innerHTML = "";
          if (fullPreview) fullPreview.style.display = "none";
          if (projectDescription) projectDescription.textContent = "";
        }
      }, 10);
    });
    contactLink.addEventListener("click", function(e) {
      if (isModifiedClick(e)) return;
      e.preventDefault();
      projectRows.forEach(r => r.classList.remove("active"));
      if (aboutLink) aboutLink.classList.remove("active");
      contactLink.classList.add("active");
      currentActiveRow = null;
      currentActiveHeader = "contact";
      showHeaderFull("contact");
      fullPreviewLoadSession++;
      history.pushState(null, '', '#contact');
    });
  }

  const mobilePreviewClose = document.querySelector(".mobile-preview-close");
  if (mobilePreviewClose) {
    mobilePreviewClose.addEventListener("click", function() {
      currentActiveHeader = null;
      if (aboutLink) aboutLink.classList.remove("active");
      if (contactLink) contactLink.classList.remove("active");
      if (fullScrollable) fullScrollable.innerHTML = "";
      if (fullPreview) fullPreview.style.display = "none";
      if (projectDescription) projectDescription.textContent = "";
      fullPreviewLoadSession++;
      showMobilePreviewArea(false);
      history.pushState(null, '', window.location.pathname + window.location.search);
    });
  }

  // SEO UPDATE: Add alt text to hover preview images
  projectRows.forEach(function(row) {
    row.addEventListener("mouseenter", function() {
      isHoveringRow = true;
      projectRows.forEach(r => r.classList.remove("hovering"));
      row.classList.add("hovering");
      if (aboutLink) aboutLink.classList.remove("hovering");
      if (contactLink) contactLink.classList.remove("hovering");
      const images = JSON.parse(row.getAttribute("data-images") || "[]");
      const alts = JSON.parse(row.getAttribute("data-alts") || "[]");
      const projectTitle = row.getAttribute("data-project-id") || "";
      
      if (hoverScrollable) {
        hoverScrollable.innerHTML = "";
        if (images.length > 0) {
          const img = document.createElement("img");
          // Use alt text from data-alts, with fallback
          img.alt = alts[0] || `Fine art photography by Andrei Serban - ${projectTitle}`;
          setImageSource(img, images[0]);
          hoverScrollable.appendChild(img);
        }
      }
      if (hoverPreview) hoverPreview.style.display = images.length ? "" : "none";
      if (fullPreview) fullPreview.style.display = "none";
      if (projectDescription) projectDescription.textContent = "";
    });

    row.addEventListener("mouseleave", function() {
      isHoveringRow = false;
      row.classList.remove("hovering");
      setTimeout(() => {
        if (!isHoveringRow) {
          if (currentActiveRow) {
            showFullPreviewForActiveRow();
            if (hoverPreview) hoverPreview.style.display = "none";
          } else if (currentActiveHeader) {
            showHeaderFull(currentActiveHeader);
            if (hoverPreview) hoverPreview.style.display = "none";
          } else {
            if (hoverScrollable) hoverScrollable.innerHTML = "";
            if (hoverPreview) hoverPreview.style.display = "none";
            if (fullScrollable) fullScrollable.innerHTML = "";
            if (fullPreview) fullPreview.style.display = "none";
            if (projectDescription) projectDescription.textContent = "";
          }
        }
      }, 10);
    });

    row.addEventListener("click", function(event) {
      if (event.target.closest("a")) {
        if (isModifiedClick(event)) return;
        event.preventDefault();
      }
      projectRows.forEach(r => r.classList.remove("active"));
      row.classList.add("active");
      if (aboutLink) aboutLink.classList.remove("active");
      if (contactLink) contactLink.classList.remove("active");
      currentActiveRow = row;
      currentActiveHeader = null;
      showFullPreviewForActiveRow();
      if (hoverPreview) hoverPreview.style.display = "none";
      let projectId = row.getAttribute('data-project-id');
      if (!projectId) {
        const title = row.querySelector('.project-title')?.textContent || '';
        projectId = encodeURIComponent(title.replace(/\s+/g, ''));
      }
      if (projectId) {
        history.pushState(null, '', '#project-' + encodeURIComponent(projectId));
      }
    });
  });

  const columnContent = document.querySelector('.column-content');
  if (columnContent) {
    columnContent.addEventListener("mouseleave", function() {
      isHoveringRow = false;
      if (currentActiveRow) {
        showFullPreviewForActiveRow();
        if (hoverPreview) hoverPreview.style.display = "none";
      } else if (currentActiveHeader) {
        showHeaderFull(currentActiveHeader);
        if (hoverPreview) hoverPreview.style.display = "none";
      } else {
        if (hoverScrollable) hoverScrollable.innerHTML = "";
        if (hoverPreview) hoverPreview.style.display = "none";
        if (fullScrollable) fullScrollable.innerHTML = "";
        if (fullPreview) fullPreview.style.display = "none";
        if (projectDescription) projectDescription.textContent = "";
      }
    });
  }

  // --- MOBILE CAROUSEL PATCH ---
  function renderMobileProjectList() {
    const mobileList = document.querySelector('.mobile-project-list');
    if (!mobileList) return;
    const isMobileDevice = isMobile();
    if (!isMobileDevice) {
      mobileList.innerHTML = "";
      mobileList.style.display = "none";
      return;
    }
    // Always re-render on mobile
    const projects = document.querySelectorAll('.project-row.item');
    mobileList.innerHTML = "";
    projects.forEach((row, projectIdx) => {
      const title = row.querySelector('.project-title')?.textContent || "";
      const year = row.querySelector('.project-year')?.textContent || "";
      let images = [];
      try {
        images = JSON.parse(row.getAttribute("data-images") || "[]");
      } catch (e) {}
      const block = document.createElement('div');
      block.className = "mobile-project-block";
      const titleRow = document.createElement('div');
      titleRow.className = "mobile-project-title-row";
      const titleSpan = document.createElement('a');
      titleSpan.href = row.getAttribute("data-page-url") || "/";
      titleSpan.className = "mobile-project-title";
      titleSpan.textContent = title;
      const yearSpan = document.createElement('span');
      yearSpan.className = "mobile-project-year";
      yearSpan.textContent = year;
      titleRow.appendChild(titleSpan);
      if(year) titleRow.appendChild(yearSpan);

      // wrapper for arrows and carousel
      const wrapper = document.createElement('div');
      wrapper.className = "mobile-project-carousel-wrapper";
      wrapper.style.position = "relative";
      wrapper.style.width = "100vw";
      wrapper.style.display = "flex";
      wrapper.style.alignItems = "center";
      wrapper.style.justifyContent = "center";

      const carousel = document.createElement('div');
      carousel.className = "mobile-project-carousel";
      carousel.style.aspectRatio = "4/5";
      carousel.style.width = "90vw";
      carousel.style.alignItems = "stretch";
      carousel.style.justifyContent = "flex-start";
      carousel.style.position = "relative";

      // SEO UPDATE: Add alt text to mobile carousel images
      // Images load as their carousel gets close to the screen (data-src)
      const alts = JSON.parse(row.getAttribute("data-alts") || "[]");
      const projectTitle = row.getAttribute("data-project-id") || "";
      
      const imgEls = images.map((src, idx) => {
        const img = document.createElement('img');
        img.className = "mobile-project-image";
        // Use alt text from data-alts, with fallback
        img.alt = alts[idx] || `Fine art photography by Andrei Serban - ${projectTitle} image ${idx + 1}`;
        img.style.flex = "0 0 100%";
        img.style.width = "100%";
        img.style.height = "100%";
        img.style.objectFit = "cover";
        img.style.display = "block";
        img.style.background = "#eee";
        img.style.margin = "0";
        img.style.opacity = "0";
        img.style.transition = "opacity 0.35s cubic-bezier(.4,0,.2,1)";
        img.dataset.src = src;
        img.addEventListener("load", function() {
          img.classList.add("loaded");
          img.style.opacity = "1";
        });
        carousel.appendChild(img);
        return img;
      });

      // Arrows outside the border, visible and never overlapping images
      if (images.length > 1) {
        const arrowLeft = document.createElement('span');
        arrowLeft.className = "carousel-arrow-indicator left";
        arrowLeft.textContent = "‹";
        arrowLeft.style.left = "";
        arrowLeft.style.right = "";
        const arrowRight = document.createElement('span');
        arrowRight.className = "carousel-arrow-indicator right";
        arrowRight.textContent = "›";
        arrowRight.style.left = "";
        arrowRight.style.right = "";
        wrapper.appendChild(arrowLeft);
        wrapper.appendChild(arrowRight);

        arrowLeft.addEventListener('click', function(e) {
          e.stopPropagation();
          scrollToImage(carousel, imgEls, getCurrentIndex(carousel, imgEls) - 1);
        });
        arrowRight.addEventListener('click', function(e) {
          e.stopPropagation();
          scrollToImage(carousel, imgEls, getCurrentIndex(carousel, imgEls) + 1);
        });
      }

      // Snap to images, lazy load on scroll
      carousel.addEventListener('scroll', function() {
        lazyLoadImagesInView(carousel, imgEls);
      });
      // On touch end, snap to closest image
      let isTouching = false;
      carousel.addEventListener('touchstart', function() { isTouching = true; }, {passive:true});
      carousel.addEventListener('touchend', function() {
        isTouching = false;
        setTimeout(() => snapToClosestImage(carousel, imgEls), 50);
      });

      wrapper.appendChild(carousel);
      block.appendChild(titleRow);
      block.appendChild(wrapper);
      mobileList.appendChild(block);

      // The first project loads right away, the others shortly before they
      // scroll into view
      if (projectIdx === 0 || !("IntersectionObserver" in window)) {
        if (projectIdx === 0 && imgEls[0]) imgEls[0].fetchPriority = "high";
        lazyLoadImagesInView(carousel, imgEls);
      } else {
        new IntersectionObserver(function(entries, observer) {
          if (entries.some(entry => entry.isIntersecting)) {
            observer.disconnect();
            lazyLoadImagesInView(carousel, imgEls);
          }
        }, { rootMargin: "800px 0px" }).observe(block);
      }
    });
    mobileList.style.display = "block";
  }

  // Helpers for horizontal carousel
  function getCurrentIndex(carousel, imgEls) {
    let idx = 0, minDiff = Infinity;
    const scrollLeft = carousel.scrollLeft;
    imgEls.forEach((img, i) => {
      const diff = Math.abs(img.offsetLeft - scrollLeft);
      if (diff < minDiff) {
        minDiff = diff;
        idx = i;
      }
    });
    return idx;
  }
  function scrollToImage(carousel, imgEls, idx) {
    if(idx < 0) idx = 0;
    if(idx > imgEls.length-1) idx = imgEls.length-1;
    carousel.scrollTo({
      left: imgEls[idx].offsetLeft,
      behavior: 'smooth'
    });
  }
  function snapToClosestImage(carousel, imgEls) {
    const idx = getCurrentIndex(carousel, imgEls);
    scrollToImage(carousel, imgEls, idx);
  }
  function lazyLoadImagesInView(carousel, imgEls) {
    const visibleIdx = getCurrentIndex(carousel, imgEls);
    [visibleIdx - 1, visibleIdx, visibleIdx + 1].forEach(idx => {
      if (imgEls[idx] && !imgEls[idx].src && imgEls[idx].dataset.src) {
        setImageSource(imgEls[idx], imgEls[idx].dataset.src);
      }
    });
  }

  // On load, set up the proper mobile/desktop state
  handleResponsiveChange();

  function activateProjectFromHash() {
    if (window.location.hash.startsWith('#project-')) {
      const projectId = decodeURIComponent(window.location.hash.replace('#project-', ''));
      let row = document.querySelector('.project-row.item[data-project-id="' + projectId + '"]');
      if (!row) {
        document.querySelectorAll('.project-row.item').forEach(r => {
          const title = r.querySelector('.project-title')?.textContent || '';
          const id = title.replace(/\s+/g, '');
          if (id === projectId) row = r;
        });
      }
      if (row) {
        if (!row.classList.contains("active")) {
          row.click();
        }
        row.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    } else if (window.location.hash === "#about" && aboutLink) {
      aboutLink.click();
    } else if (window.location.hash === "#contact" && contactLink) {
      contactLink.click();
    }
    handleMobilePreviewReset();
  }
  window.addEventListener('hashchange', activateProjectFromHash);
  activateProjectFromHash();
  handleMobilePreviewReset();

  // --- PREVENT PULL-TO-REFRESH on mobile (optional, improves UX) ---
  document.body.style.overscrollBehaviorY = "contain";
  document.documentElement.style.overscrollBehaviorY = "contain";
});
