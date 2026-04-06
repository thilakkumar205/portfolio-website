document.addEventListener("DOMContentLoaded", () => {
  const headerHeight = parseInt(
    getComputedStyle(document.documentElement).getPropertyValue(
      "--header-height"
    ),
    10
  );

  /* ========== THEME TOGGLE ========== */
  const body = document.body;
  const storedTheme = localStorage.getItem("tk-theme");
  if (storedTheme === "light" || storedTheme === "dark") {
    body.setAttribute("data-theme", storedTheme);
  } else {
    body.setAttribute("data-theme", "dark");
  }

  const themeToggle = document.getElementById("themeToggle");
  themeToggle.addEventListener("click", () => {
    const current = body.getAttribute("data-theme") === "dark" ? "light" : "dark";
    body.setAttribute("data-theme", current);
    localStorage.setItem("tk-theme", current);
  });

  /* ========== NAV TOGGLE (MOBILE) ========== */
  const navToggle = document.getElementById("navToggle");
  const navLinks = document.getElementById("navLinks");

  navToggle.addEventListener("click", () => {
    navLinks.classList.toggle("is-open");
  });

  navLinks.addEventListener("click", (e) => {
    if (e.target.tagName === "A") {
      navLinks.classList.remove("is-open");
    }
  });

  /* ========== SMOOTH SCROLL FOR ANCHORS ========== */
  const anchorLinks = document.querySelectorAll('a[href^="#"]');

  anchorLinks.forEach((link) => {
    link.addEventListener("click", (e) => {
      const targetId = link.getAttribute("href");
      if (!targetId || targetId === "#") return;

      const targetEl = document.querySelector(targetId);
      if (!targetEl) return;

      e.preventDefault();
      const rect = targetEl.getBoundingClientRect();
      const offset = rect.top + window.scrollY - headerHeight - 16;

      window.scrollTo({
        top: offset,
        behavior: "smooth",
      });
    });
  });

  /* ========== SCROLL PROGRESS BAR ========== */
  const progressBar = document.getElementById("scrollProgressBar");
  const backToTopBtn = document.querySelector(".back-to-top");

  const handleScroll = () => {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight =
      document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    progressBar.style.width = `${progress}%`;

    if (scrollTop > 300) {
      backToTopBtn.classList.add("is-visible");
    } else {
      backToTopBtn.classList.remove("is-visible");
    }
  };

  window.addEventListener("scroll", handleScroll);
  handleScroll();

  backToTopBtn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  /* ========== INTERSECTION OBSERVER (REVEAL, SKILLS, COUNTERS) ========== */
  const revealElements = document.querySelectorAll("[data-reveal]");
  const counters = document.querySelectorAll(".counter");
  let countersStarted = false;

  const animateCounters = () => {
    if (countersStarted) return;
    countersStarted = true;

    counters.forEach((counter) => {
      const target = parseFloat(counter.getAttribute("data-target"));
      const decimals = parseInt(counter.getAttribute("data-decimals") || "0", 10);
      const duration = 1200;
      const start = performance.now();

      const step = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        const value = target * progress;
        counter.textContent = value.toFixed(decimals);
        if (progress < 1) requestAnimationFrame(step);
      };

      requestAnimationFrame(step);
    });
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");

        // Start counters when hero becomes visible
        if (entry.target.id === "hero") {
          animateCounters();
        }

        // Animate skill progress bars inside visible section
        const bars = entry.target.querySelectorAll(".skill-progress-bar");
        bars.forEach((bar) => {
          const level = bar.getAttribute("data-level");
          bar.style.width = `${level}%`;
        });

        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.15 }
  );

  revealElements.forEach((el) => observer.observe(el));

  /* ========== MAGNETIC BUTTONS ========== */
  const magneticButtons = document.querySelectorAll(".btn-magnetic");
  magneticButtons.forEach((btn) => {
    btn.addEventListener("mousemove", (e) => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      btn.style.transform = `translate(${x * 0.08}px, ${y * 0.18}px)`;
    });

    btn.addEventListener("mouseleave", () => {
      btn.style.transform = "translate(0, 0)";
    });
  });

  /* ========== CONTACT FORM SUCCESS MESSAGE ========== */
  const contactForm = document.getElementById("contactForm");
  const formSuccess = document.getElementById("formSuccess");

  contactForm.addEventListener("submit", (e) => {
    e.preventDefault();
    formSuccess.classList.add("is-visible");
    contactForm.reset();
    setTimeout(() => {
      formSuccess.classList.remove("is-visible");
    }, 3000);
  });

  /* ========== POPUP SEQUENCE (SPAIN -> ITALY -> ITALY) ========== */
  const popupOverlay = document.getElementById("expPopupOverlay");
  const popup = document.getElementById("expPopup");
  const flagBar = document.getElementById("expFlagBar");
  const popupTag = document.getElementById("expTag");
  const popupTitle = document.getElementById("expTitle");
  const popupDesc = document.getElementById("expDesc");
  const popupCloseBtn = document.getElementById("expCloseBtn");

  const popupSequence = [
    {
      flagClass: "flag-spain",
      tag: "Onsite • Spain • AWS & DevOps",
      title: "Work Experience in Spain",
      desc: "Onsite AWS & DevOps engagement in Spain, delivering CI/CD pipelines, infrastructure as code and monitoring for business-critical applications.",
    },
    {
      flagClass: "flag-italy",
      tag: "Onsite • Italy • Cloud & DevOps",
      title: "Work Experience in Italy",
      desc: "Collaborated with Italian client teams to modernise cloud platforms, automate deployments and improve reliability on AWS.",
    },
    {
      flagClass: "flag-italy",
      tag: "Onsite • Italy • Second Project",
      title: "Italy – Second Project",
      desc: "Led a second onsite engagement in Italy focusing on containerised workloads, GitOps practices and observability across environments.",
    },
  ];

  let currentPopupIndex = -1;
  let popupTimer = null;
  let previouslyFocusedElement = null;
  let popupActive = false;

  const focusableSelectors =
    'button, [href], input, textarea, select, [tabindex]:not([tabindex="-1"])';

  function openPopup(index) {
    if (index < 0 || index >= popupSequence.length) return;

    currentPopupIndex = index;
    const data = popupSequence[index];

    flagBar.className = "exp-flag-bar " + data.flagClass;
    popupTag.textContent = data.tag;
    popupTitle.textContent = data.title;
    popupDesc.textContent = data.desc;

    popupOverlay.classList.add("is-visible");
    popup.classList.add("is-active");
    popupOverlay.setAttribute("aria-hidden", "false");
    popupActive = true;

    previouslyFocusedElement = document.activeElement;

    // Focus trap: focus first focusable element (close button)
    const focusables = popup.querySelectorAll(focusableSelectors);
    if (focusables.length) focusables[0].focus();
  }

  function closeCurrentPopup() {
    if (!popupActive) return;

    const nextIndex = currentPopupIndex + 1;

    if (nextIndex < popupSequence.length) {
      // Show next popup immediately, keep overlay visible
      openPopup(nextIndex);
    } else {
      // End of sequence
      popupActive = false;
      popup.classList.remove("is-active");
      popupOverlay.classList.remove("is-visible");
      popupOverlay.setAttribute("aria-hidden", "true");
      currentPopupIndex = -1;

      if (previouslyFocusedElement) {
        previouslyFocusedElement.focus();
      }
    }
  }

  // Start sequence 5 seconds after load
  popupTimer = setTimeout(() => {
    openPopup(0);
  }, 5000);

  popupCloseBtn.addEventListener("click", () => {
    closeCurrentPopup();
  });

  // Keyboard support (Esc + Tab focus trap)
  document.addEventListener("keydown", (e) => {
    if (!popupActive) return;

    if (e.key === "Escape") {
      e.preventDefault();
      closeCurrentPopup();
    } else if (e.key === "Tab") {
      const focusables = popup.querySelectorAll(focusableSelectors);
      if (!focusables.length) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (e.shiftKey) {
        if (document.activeElement === first) {
          e.preventDefault();
          last.focus();
        }
      } else {
        if (document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }
  });
});
