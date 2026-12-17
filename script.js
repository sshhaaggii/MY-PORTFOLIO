(function () {
  const TOTAL_FRAMES = 300;
  const canvas = document.getElementById("hero-canvas");
  const ctx = canvas.getContext("2d");
  const preloader = document.getElementById("preloader");
  const progressText = document.getElementById("progress-text");
  const progressBar = document.getElementById("progress-bar");
  const scrollProgress = document.getElementById("scroll-progress");

  const images = [];
  let loadedCount = 0;
  let targetFrame = 0;
  let currentFrame = 0;
  const LERP_SPEED = 0.1;

  // Helper to format frame numbers (300 down to 001)
  function getFrameFilename(index) {
    const reversedIndex = TOTAL_FRAMES - index;
    const padded = String(reversedIndex).padStart(3, "0");
    return `./frames/ezgif-frame-${padded}.jpg`;
  }

  // Preload frames with progress tracking
  function preloadImages() {
    return new Promise((resolve) => {
      for (let i = 0; i < TOTAL_FRAMES; i++) {
        const img = new Image();
        img.src = getFrameFilename(i);

        img.onload = () => {
          loadedCount++;
          updateProgress();
          if (i === 0) {
            renderFrame(0);
          }
          if (loadedCount === TOTAL_FRAMES) {
            resolve();
          }
        };

        img.onerror = () => {
          loadedCount++;
          updateProgress();
          if (loadedCount === TOTAL_FRAMES) {
            resolve();
          }
        };

        images.push(img);
      }
    });
  }

  function updateProgress() {
    const percent = Math.min(100, Math.floor((loadedCount / TOTAL_FRAMES) * 100));
    if (progressText) progressText.innerText = `${percent}%`;
    if (progressBar) progressBar.style.width = `${percent}%`;
  }

  // Offscreen canvas buffer for multi-pass upscale anti-aliasing
  const offscreenCanvas = document.createElement("canvas");
  const offscreenCtx = offscreenCanvas.getContext("2d");

  // Resize canvas for high resolution displays (Retina/HiDPI support)
  function resizeCanvas() {
    const dpr = Math.max(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Set offscreen buffer size for smooth multi-step upscaling
    offscreenCanvas.width = Math.floor(window.innerWidth * 1.5);
    offscreenCanvas.height = Math.floor(window.innerHeight * 1.5);
    offscreenCtx.imageSmoothingEnabled = true;
    offscreenCtx.imageSmoothingQuality = "high";

    renderFrame(Math.round(currentFrame));
  }

  // Draw frame with multi-pass upscale anti-aliasing to fix pixel breaking
  function renderFrame(index) {
    const img = images[index];
    if (!img || !img.complete || img.naturalWidth === 0) return;

    const canvasWidth = window.innerWidth;
    const canvasHeight = window.innerHeight;

    ctx.clearRect(0, 0, canvasWidth, canvasHeight);

    const imgWidth = img.naturalWidth || 1280;
    const imgHeight = img.naturalHeight || 720;
    const imgRatio = imgWidth / imgHeight;
    const canvasRatio = canvasWidth / canvasHeight;

    let drawWidth, drawHeight, offsetX, offsetY;

    if (canvasRatio > imgRatio) {
      drawHeight = canvasHeight;
      drawWidth = canvasHeight * imgRatio;
      offsetX = (canvasWidth - drawWidth) / 2;
      offsetY = 0;
    } else {
      drawWidth = canvasWidth;
      drawHeight = canvasWidth / imgRatio;
      offsetX = 0;
      offsetY = (canvasHeight - drawHeight) / 2;
    }

    // Pass 1: Draw image onto intermediate offscreen canvas buffer
    offscreenCtx.clearRect(0, 0, offscreenCanvas.width, offscreenCanvas.height);
    offscreenCtx.imageSmoothingEnabled = true;
    offscreenCtx.imageSmoothingQuality = "high";
    offscreenCtx.drawImage(img, 0, 0, offscreenCanvas.width, offscreenCanvas.height);

    // Pass 2: Draw smoothed offscreen buffer onto main canvas
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(
      offscreenCanvas,
      0, 0, offscreenCanvas.width, offscreenCanvas.height,
      offsetX, offsetY, drawWidth, drawHeight
    );

    // Safeguard mask for bottom-right watermark area
    const starAreaX = offsetX + drawWidth * (1120 / 1280);
    const starAreaY = offsetY + drawHeight * (560 / 720);
    const starAreaW = drawWidth * (75 / 1280);
    const starAreaH = drawHeight * (75 / 720);

    ctx.fillStyle = "#07080c";
    ctx.fillRect(starAreaX, starAreaY, starAreaW, starAreaH);
  }

  // Calculate target frame from current scroll position
  function updateScrollState() {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const scrollY = Math.max(0, window.scrollY);
    const scrollFraction = maxScroll > 0 ? scrollY / maxScroll : 0;

    if (scrollProgress) {
      scrollProgress.style.width = `${scrollFraction * 100}%`;
    }

    targetFrame = Math.min(TOTAL_FRAMES - 1, Math.max(0, scrollFraction * (TOTAL_FRAMES - 1)));
  }

  // Animation Loop (Runs continuously for ultra smooth lerp physics)
  function animate() {
    updateScrollState();

    const delta = targetFrame - currentFrame;
    if (Math.abs(delta) > 0.001) {
      currentFrame += delta * LERP_SPEED;
    } else {
      currentFrame = targetFrame;
    }

    const frameToRender = Math.min(
      TOTAL_FRAMES - 1,
      Math.max(0, Math.round(currentFrame))
    );

    renderFrame(frameToRender);
    requestAnimationFrame(animate);
  }

  // ==========================================================================
  // INTERACTIVE PORTFOLIO FEATURES
  // ==========================================================================

  // Project Details Data
  const projectDetails = {
    1: {
      title: "Detection of Stomach Cancer via Endoscopic Images (CNN)",
      category: "AI / ML & CNN",
      github: "https://github.com/sshhaaggii/Projects-Detection-of-stomach-cancer-using-endoscopic-images-to-training-model-of-CNN-.git",
      tags: ["Python", "TensorFlow", "CNN", "Medical Imaging", "OpenCV"],
      image: "assets/cancer_detection.webp",
      overview: "A deep learning medical imaging framework built to analyze endoscopic images and assist clinicians in detecting stomach cancer lesions at early stages.",
      highlights: [
        "Curated and preprocessed endoscopic image dataset with CLAHE contrast enhancement.",
        "Trained custom Convolutional Neural Network (CNN) architecture with Data Augmentation.",
        "Achieved high precision and sensitivity in classifying neoplastic lesions versus normal tissue.",
        "Evaluated model metrics with Confusion Matrix, ROC-AUC curves, and F1-score validation."
      ]
    },
    5: {
      title: "Financial Aadhaar: From Rejection to Intelligent Credit Approval",
      category: "Financial AI & Data Science",
      github: "https://github.com/sshhaaggii/Financial-Aadhaar-From-Credit-Rejection-to-Intelligent-Approval-app.git",
      tags: ["Financial ML", "Credit Scoring", "Decision Trees", "Data Mining"],
      image: "assets/financial_aadhaar.webp",
      overview: "An intelligent FinTech machine learning model designed to re-evaluate rejected loan applicants using alternative financial data points.",
      highlights: [
        "Re-analyzes unbanked and credit-rejected applicants using non-traditional financial indicators.",
        "ML classification pipeline scoring creditworthiness with transparent decision trees.",
        "Reduces false-rejection rates while maintaining strict risk boundaries.",
        "Includes risk-tier segmentation for automated micro-credit approvals."
      ]
    },
    6: {
      title: "AI-Powered Multilingual Emergency Assistance Mobile APP",
      category: "Mobile & Generative AI",
      github: "https://github.com/sshhaaggii",
      tags: ["Mobile App", "Generative AI", "Speech Recognition", "Emergency API"],
      image: "assets/emergency_app.webp",
      overview: "A comprehensive mobile application integrating Generative AI, sign language recognition, and multilingual voice translation for emergency services.",
      highlights: [
        "Cross-platform user interface optimized for instant one-tap emergency activation.",
        "Generative AI assistant summarizing user distress signals into concise dispatcher briefs.",
        "Offline-capable emergency message queuing and auto-SMS dispatch.",
        "Supports 10+ local and international languages for instant translation."
      ]
    }
  };

  // Certification Details Data
  const certificationDetails = {
    sql: {
      title: "Oracle Database SQL Certified Specialist",
      badge: "ORACLE CERTIFICATION • 1Z0-914",
      issuer: "Oracle Certification Program",
      date: "22-NOV-2024",
      score: "88% (Passing: 63%) — Pass",
      type: "pdf",
      file: "assets/certifications/oracle-sql-specialist.pdf"
    },
    java: {
      title: "Oracle JAVA Certified Specialist (Java SE 11 Developer)",
      badge: "ORACLE CERTIFICATION • 1Z0-819",
      issuer: "Oracle Certification Program",
      date: "27-FEB-2025",
      score: "80% (Passing: 68%) — Pass",
      type: "pdf",
      file: "assets/certifications/oracle-java-developer.pdf"
    },
    tata: {
      title: "GenAI Powered Data Analytics Job Simulation",
      badge: "TATA × FORAGE • COMPLETION",
      issuer: "TATA / Forage",
      date: "June 18th, 2025",
      score: "Certificate of Completion",
      type: "image",
      file: "assets/certifications/tata-genai-analytics.jpg"
    }
  };

  function setupInteractiveFeatures() {
    // Mobile navigation toggle
    const mobileToggle = document.getElementById("mobile-toggle");
    const navMenu = document.getElementById("nav-menu");
    if (mobileToggle && navMenu) {
      mobileToggle.addEventListener("click", () => {
        navMenu.classList.toggle("active");
      });
    }

    // Navbar active link state (on click & scroll-spy)
    const navLinks = Array.from(document.querySelectorAll(".nav-link"));
    const trackedSections = navLinks
      .map(link => {
        const href = link.getAttribute("href");
        if (!href || !href.startsWith("#")) return null;
        const section = document.querySelector(href);
        return section ? { link, section } : null;
      })
      .filter(Boolean);

    let navClickLockUntil = 0;

    function setActiveNavLink(targetLink) {
      navLinks.forEach(link => {
        link.classList.toggle("active", link === targetLink);
      });
    }

    navLinks.forEach(link => {
      link.addEventListener("click", () => {
        setActiveNavLink(link);
        navClickLockUntil = Date.now() + 750;
        if (navMenu) navMenu.classList.remove("active");
      });
    });

    function updateActiveNavOnScroll() {
      if (Date.now() < navClickLockUntil || trackedSections.length === 0) return;

      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 20;
      if (atBottom) {
        setActiveNavLink(trackedSections[trackedSections.length - 1].link);
        return;
      }

      const activationLine = 140;
      let currentMatch = trackedSections[0].link;

      for (const item of trackedSections) {
        if (item.section.getBoundingClientRect().top <= activationLine) {
          currentMatch = item.link;
        }
      }

      setActiveNavLink(currentMatch);
    }

    window.addEventListener("scroll", updateActiveNavOnScroll, { passive: true });
    updateActiveNavOnScroll();

    // Category Filter Tabs
    const filterBtns = document.querySelectorAll(".filter-btn");
    const projectCards = document.querySelectorAll(".project-card");

    filterBtns.forEach(btn => {
      btn.addEventListener("click", () => {
        filterBtns.forEach(b => b.classList.remove("active"));
        btn.classList.add("active");

        const filter = btn.getAttribute("data-filter");

        projectCards.forEach(card => {
          const category = card.getAttribute("data-category");
          if (filter === "all" || category.includes(filter)) {
            card.style.display = "flex";
          } else {
            card.style.display = "none";
          }
        });
      });
    });

    // Modals setup
    const resumeModal = document.getElementById("resume-modal");
    const closeResumeModalBtn = document.getElementById("close-resume-modal");
    const btnOpenResumeTop = document.getElementById("btn-open-resume-top");
    const btnViewResumeModal = document.getElementById("btn-view-resume-modal");
    const btnDownloadResumePdf = document.getElementById("btn-download-resume-pdf");
    const btnPrintResume = document.getElementById("btn-print-resume");

    function openResumeModal() {
      if (resumeModal) resumeModal.classList.add("active");
    }

    function closeResumeModal() {
      if (resumeModal) resumeModal.classList.remove("active");
    }

    if (btnOpenResumeTop) btnOpenResumeTop.addEventListener("click", openResumeModal);
    if (btnViewResumeModal) btnViewResumeModal.addEventListener("click", openResumeModal);
    if (closeResumeModalBtn) closeResumeModalBtn.addEventListener("click", closeResumeModal);

    function triggerPrint() {
      window.print();
    }

    if (btnDownloadResumePdf) btnDownloadResumePdf.addEventListener("click", () => {
      const link = document.createElement("a");
      link.href = "assets/resume/Shagithiyan_N_Resume.pdf";
      link.download = "Shagithiyan_N_Resume.pdf";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    });

    if (btnPrintResume) btnPrintResume.addEventListener("click", triggerPrint);

    // Close modal on background click
    if (resumeModal) {
      resumeModal.addEventListener("click", (e) => {
        if (e.target === resumeModal) closeResumeModal();
      });
    }

    // Project Case Study Modal
    const projectModal = document.getElementById("project-modal");
    const closeProjectModalBtn = document.getElementById("close-project-modal");
    const projectModalBody = document.getElementById("project-modal-body");
    const cardViewBtns = document.querySelectorAll(".btn-card-view");

    cardViewBtns.forEach(btn => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        const pid = btn.getAttribute("data-project");
        const data = projectDetails[pid];
        if (!data || !projectModal || !projectModalBody) return;

        let imgHtml = data.image ? `<img src="${data.image}" style="width:100%; border-radius:12px; margin-bottom:20px; max-height:280px; object-fit:cover;" />` : '';

        let tagsHtml = data.tags.map(t => `<span class="skill-tag highlighted">${t}</span>`).join(' ');
        let highlightsHtml = data.highlights.map(h => `<li style="margin-bottom:8px; font-size:0.9rem; color:#a1a1aa;">${h}</li>`).join('');

        projectModalBody.innerHTML = `
          ${imgHtml}
          <span class="badge-red">${data.category}</span>
          <h2 style="font-family:var(--font-display); font-size:1.6rem; font-weight:800; margin:8px 0 16px;">${data.title}</h2>
          <p style="font-size:0.95rem; color:#a1a1aa; line-height:1.6; margin-bottom:20px;">${data.overview}</p>
          
          <h4 style="font-size:1rem; margin-bottom:12px; color:#fff;">Key Architectural Highlights:</h4>
          <ul style="padding-left:20px; margin-bottom:24px;">${highlightsHtml}</ul>
          
          <div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:28px;">${tagsHtml}</div>
          
          <div style="display:flex; gap:16px;">
            <a href="${data.github}" target="_blank" class="btn-primary"><i class="fa-brands fa-github"></i> View GitHub Repo</a>
          </div>
        `;

        projectModal.classList.add("active");
      });
    });

    if (closeProjectModalBtn) {
      closeProjectModalBtn.addEventListener("click", () => {
        if (projectModal) projectModal.classList.remove("active");
      });
    }

    if (projectModal) {
      projectModal.addEventListener("click", (e) => {
        if (e.target === projectModal) projectModal.classList.remove("active");
      });
    }

    // Professional Certifications Viewer Modal
    const certModal = document.getElementById("cert-modal");
    const closeCertModalBtn = document.getElementById("close-cert-modal");
    const certModalBody = document.getElementById("cert-modal-body");
    const certTabBtns = document.querySelectorAll(".cert-tab-btn");
    const certViewBtns = document.querySelectorAll(".btn-cert-view");

    function renderCertificateModal(certKey) {
      const cert = certificationDetails[certKey];
      if (!cert || !certModal || !certModalBody) return;

      certTabBtns.forEach(tab => {
        tab.classList.toggle("active", tab.getAttribute("data-cert") === certKey);
      });

      const previewHtml = cert.type === "pdf"
        ? `<iframe class="cert-preview-frame" src="${cert.file}#view=FitH" title="${cert.title}"></iframe>`
        : `<img class="cert-preview-img" src="${cert.file}" alt="${cert.title}" />`;

      certModalBody.innerHTML = `
        <span class="badge-red">${cert.badge}</span>
        <h2 style="font-family:var(--font-display); font-size:1.5rem; font-weight:800; margin:8px 0 12px;">${cert.title}</h2>
        <div class="cert-modal-meta">
          <span><strong>Issuer:</strong> ${cert.issuer}</span>
          <span><strong>Date:</strong> ${cert.date}</span>
          <span><strong>Result:</strong> ${cert.score}</span>
        </div>
        <div class="cert-preview-wrap">
          ${previewHtml}
        </div>
        <div class="cert-modal-actions">
          <a href="${cert.file}" target="_blank" rel="noopener" class="btn-secondary">
            <i class="fa-solid fa-up-right-from-square"></i> Open in New Tab
          </a>
          <a href="${cert.file}" download class="btn-primary-sm red-bg">
            <i class="fa-solid fa-download"></i> Download Certificate
          </a>
        </div>
      `;

      certModal.classList.add("active");
    }

    function closeCertModal() {
      if (certModal) certModal.classList.remove("active");
    }

    certViewBtns.forEach(btn => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-cert");
        renderCertificateModal(key);
      });
    });

    certTabBtns.forEach(tab => {
      tab.addEventListener("click", () => {
        const key = tab.getAttribute("data-cert");
        renderCertificateModal(key);
      });
    });

    if (closeCertModalBtn) {
      closeCertModalBtn.addEventListener("click", closeCertModal);
    }

    if (certModal) {
      certModal.addEventListener("click", (e) => {
        if (e.target === certModal) closeCertModal();
      });
    }

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeResumeModal();
        if (projectModal) projectModal.classList.remove("active");
        closeCertModal();
      }
    });

    // Contact Form Handler (FormSubmit AJAX + Activation Prompt + Gmail/Mailto Fallback)
    const contactForm = document.getElementById("contact-form");
    const formStatus = document.getElementById("form-status");
    const TARGET_EMAIL = "nithiyashagi@gmail.com";

    if (contactForm) {
      contactForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const submitBtn = contactForm.querySelector("button[type='submit']");
        const name = (document.getElementById("user-name")?.value || "").trim();
        const email = (document.getElementById("user-email")?.value || "").trim();
        const message = (document.getElementById("user-message")?.value || "").trim();

        if (!name || !email || !message) return;

        if (formStatus) {
          formStatus.textContent = "";
          formStatus.className = "form-status";
        }

        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.innerHTML = `<span>Sending...</span> <i class="fa-solid fa-spinner fa-spin"></i>`;
          submitBtn.style.background = "";
        }

        const subjectText = `Portfolio Message from ${name}`;
        const bodyText = `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`;
        const mailtoUrl = `mailto:${TARGET_EMAIL}?subject=${encodeURIComponent(subjectText)}&body=${encodeURIComponent(bodyText)}`;
        const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(TARGET_EMAIL)}&su=${encodeURIComponent(subjectText)}&body=${encodeURIComponent(bodyText)}`;

        function showFallbackLinks(prefixText) {
          if (!formStatus) return;
          formStatus.textContent = prefixText + " ";
          const wrap = document.createElement("span");
          wrap.className = "form-fallback-links";

          const gmailLink = document.createElement("a");
          gmailLink.href = gmailUrl;
          gmailLink.target = "_blank";
          gmailLink.rel = "noopener";
          gmailLink.textContent = "Send via Gmail";

          const mailLink = document.createElement("a");
          mailLink.href = mailtoUrl;
          mailLink.textContent = "Open Email App";

          wrap.appendChild(gmailLink);
          wrap.appendChild(mailLink);
          formStatus.appendChild(wrap);
          formStatus.className = "form-status error";
        }

        try {
          function buildFormData() {
            const fd = new FormData();
            fd.append("name", name);
            fd.append("email", email);
            fd.append("message", message);
            fd.append("_subject", subjectText);
            fd.append("_template", "table");
            fd.append("_captcha", "false");
            return fd;
          }

          async function submitFormOnce() {
            const response = await fetch(`https://formsubmit.co/ajax/${TARGET_EMAIL}`, {
              method: "POST",
              headers: {
                "Accept": "application/json"
              },
              body: buildFormData()
            });
            const result = await response.json().catch(() => ({}));
            return { response, result };
          }

          let { response, result } = await submitFormOnce();
          let isSuccess = response.ok && (result.success === true || result.success === "true");

          // Retry once automatically if FormSubmit returns a transient 5xx / Server Error
          if (!isSuccess && (response.status >= 500 || /server error/i.test(String(result.message || "")))) {
            await new Promise(resolve => setTimeout(resolve, 1200));
            ({ response, result } = await submitFormOnce());
            isSuccess = response.ok && (result.success === true || result.success === "true");
          }

          if (isSuccess) {
            if (submitBtn) {
              submitBtn.innerHTML = `<span>Message Sent!</span> <i class="fa-solid fa-check"></i>`;
              submitBtn.style.background = "#10b981";
            }
            if (formStatus) {
              formStatus.textContent = `Message delivered to ${TARGET_EMAIL}.`;
              formStatus.className = "form-status success";
            }
            contactForm.reset();
          } else {
            const msg = String(result.message || "");
            if (/activat/i.test(msg)) {
              if (submitBtn) {
                submitBtn.innerHTML = `<span>Check Email to Activate</span> <i class="fa-solid fa-envelope-open-text"></i>`;
              }
              if (formStatus) {
                formStatus.textContent = `One-time setup: Check ${TARGET_EMAIL} (including Spam) and click the FormSubmit "Activate Form" link, then submit again.`;
                formStatus.className = "form-status error";
              }
            } else {
              showFallbackLinks("Mail server is temporarily busy. Send directly using:");
            }
          }
        } catch (err) {
          showFallbackLinks("Could not reach mail service. Send directly using:");
        } finally {
          setTimeout(() => {
            if (submitBtn) {
              submitBtn.disabled = false;
              submitBtn.innerHTML = `<span>Send Message</span> <i class="fa-solid fa-paper-plane"></i>`;
              submitBtn.style.background = "";
            }
          }, 3500);
        }
      });
    }
  }

  // Initialize
  async function init() {
    window.addEventListener("resize", resizeCanvas);
    window.addEventListener("scroll", updateScrollState, { passive: true });

    resizeCanvas();
    setupInteractiveFeatures();

    // Start preloading frames
    await preloadImages();

    // Fade out preloader smoothly
    setTimeout(() => {
      if (preloader) preloader.classList.add("fade-out");
      requestAnimationFrame(animate);
    }, 200);
  }

  document.addEventListener("DOMContentLoaded", init);
})();
