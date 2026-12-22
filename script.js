/* ==========================================================================
   Jayapriya R — Personal Portfolio JavaScript
   Beginner-friendly vanilla JS with no external dependencies.
   Compatible with GitHub Pages (static hosting).
   ========================================================================== */

/* --------------------------------------------------------------------------
   Configuration (Easy to update!)
   Replace placeholder email with your real email when you are ready.
   -------------------------------------------------------------------------- */
const PORTFOLIO_CONFIG = {
  contactEmail: "priyart25082007@gmail.com",
  rolePhrases: [
    "Aspiring Software Developer",
    "CSE Student",
    "Learning and Building Projects"
  ]
};

document.addEventListener("DOMContentLoaded", () => {
  initNavbar();
  initTypingEffect();
  initScrollReveal();
  initActiveNavLink();
  initProjectToggles();
  initCertificateModal();
  initBackToTop();
  initResumeButton();
  initPlaceholderLinks();
  initContactForm();
  initFooterYear();
});

/* --------------------------------------------------------------------------
   1. Navbar Scroll Style & Mobile Menu Toggle
   -------------------------------------------------------------------------- */
function initNavbar() {
  const navbar = document.getElementById("navbar");
  const navToggle = document.getElementById("nav-toggle");
  const navMenu = document.getElementById("nav-menu");
  const navLinks = document.querySelectorAll(".nav-link");

  // Add frosted glass background when scrolling down
  const handleScroll = () => {
    if (window.scrollY > 30) {
      navbar.classList.add("scrolled");
    } else {
      navbar.classList.remove("scrolled");
    }
  };
  window.addEventListener("scroll", handleScroll, { passive: true });
  handleScroll();

  if (!navToggle || !navMenu) return;

  const closeMenu = () => {
    navMenu.classList.remove("open");
    navToggle.classList.remove("active");
    navToggle.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
  };

  navToggle.addEventListener("click", () => {
    const isOpen = navMenu.classList.toggle("open");
    navToggle.classList.toggle("active", isOpen);
    navToggle.setAttribute("aria-expanded", String(isOpen));
    document.body.style.overflow = isOpen ? "hidden" : "";
  });

  // Close mobile menu when a nav link is clicked
  navLinks.forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  // Close mobile menu when pressing Escape
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && navMenu.classList.contains("open")) {
      closeMenu();
    }
  });

  // Close mobile menu when clicking outside on small screens
  document.addEventListener("click", (event) => {
    const clickedInsideMenu = navMenu.contains(event.target);
    const clickedToggle = navToggle.contains(event.target);
    if (!clickedInsideMenu && !clickedToggle && navMenu.classList.contains("open")) {
      closeMenu();
    }
  });
}

/* --------------------------------------------------------------------------
   2. Animated Hero Role Typing Effect
   -------------------------------------------------------------------------- */
function initTypingEffect() {
  const roleElement = document.getElementById("typed-role");
  if (!roleElement) return;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReducedMotion) {
    roleElement.textContent = PORTFOLIO_CONFIG.rolePhrases[0];
    return;
  }

  const phrases = PORTFOLIO_CONFIG.rolePhrases;
  let phraseIndex = 0;
  let charIndex = phrases[0].length;
  let isDeleting = true;

  function tick() {
    const currentPhrase = phrases[phraseIndex];

    if (isDeleting) {
      charIndex -= 1;
      roleElement.textContent = currentPhrase.substring(0, charIndex);
    } else {
      charIndex += 1;
      roleElement.textContent = currentPhrase.substring(0, charIndex);
    }

    let delay = isDeleting ? 42 : 78;

    if (!isDeleting && charIndex === currentPhrase.length) {
      delay = 1900; // Pause at full phrase
      isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      phraseIndex = (phraseIndex + 1) % phrases.length;
      delay = 360;
    }

    window.setTimeout(tick, delay);
  }

  // Wait briefly before starting animation on first load
  window.setTimeout(tick, 2100);
}

/* --------------------------------------------------------------------------
   3. Scroll Reveal Animations (Intersection Observer)
   -------------------------------------------------------------------------- */
function initScrollReveal() {
  const revealItems = document.querySelectorAll(".reveal");
  if (!revealItems.length) return;

  // Fallback for older browsers without IntersectionObserver
  if (!("IntersectionObserver" in window)) {
    revealItems.forEach((el) => el.classList.add("visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          obs.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.12,
      rootMargin: "0px 0px -36px 0px"
    }
  );

  revealItems.forEach((el, index) => {
    // Subtle stagger for elements visible together on load
    if (el.closest(".hero")) {
      el.style.transitionDelay = `${Math.min(index * 80, 380)}ms`;
    }
    observer.observe(el);
  });
}

/* --------------------------------------------------------------------------
   4. Highlight Active Navigation Link on Scroll
   -------------------------------------------------------------------------- */
function initActiveNavLink() {
  const sections = document.querySelectorAll("main section[id]");
  const navLinks = document.querySelectorAll(".nav-link");
  if (!sections.length || !navLinks.length) return;

  const updateActiveLink = () => {
    const scrollPosition = window.scrollY + 140;
    let currentId = sections[0].id;

    sections.forEach((section) => {
      if (scrollPosition >= section.offsetTop) {
        currentId = section.id;
      }
    });

    navLinks.forEach((link) => {
      const targetId = link.getAttribute("href");
      link.classList.toggle("active", targetId === `#${currentId}`);
    });
  };

  window.addEventListener("scroll", updateActiveLink, { passive: true });
  updateActiveLink();
}

/* --------------------------------------------------------------------------
   4b. Independent Expandable Project Cards (Show More / Show Less)
   -------------------------------------------------------------------------- */
function initProjectToggles() {
  const toggleButtons = document.querySelectorAll(".project-toggle-btn");
  if (!toggleButtons.length) return;

  toggleButtons.forEach((button) => {
    const detailsId = button.getAttribute("aria-controls");
    const detailsPanel = detailsId ? document.getElementById(detailsId) : null;
    const labelSpan = button.querySelector(".toggle-label");
    if (!detailsPanel) return;

    button.addEventListener("click", () => {
      const isExpanded = button.getAttribute("aria-expanded") === "true";

      if (isExpanded) {
        // Collapse only this card smoothly
        button.setAttribute("aria-expanded", "false");
        if (labelSpan) labelSpan.textContent = "Show More";
        detailsPanel.classList.remove("expanded");

        const onCollapseEnd = (event) => {
          if (event.propertyName === "grid-template-rows" && !detailsPanel.classList.contains("expanded")) {
            detailsPanel.hidden = true;
            detailsPanel.removeEventListener("transitionend", onCollapseEnd);
          }
        };
        detailsPanel.addEventListener("transitionend", onCollapseEnd);

        // Fallback if reduced motion or no transition fires
        window.setTimeout(() => {
          if (!detailsPanel.classList.contains("expanded")) {
            detailsPanel.hidden = true;
          }
        }, 420);
      } else {
        // Expand only this card smoothly
        detailsPanel.hidden = false;
        button.setAttribute("aria-expanded", "true");
        if (labelSpan) labelSpan.textContent = "Show Less";

        // Force reflow so the CSS transition plays reliably from 0fr -> 1fr
        void detailsPanel.offsetHeight;
        detailsPanel.classList.add("expanded");
      }
    });
  });
}

/* --------------------------------------------------------------------------
   4c. Certificate Lightbox Modal Viewer
   -------------------------------------------------------------------------- */
function initCertificateModal() {
  const modal = document.getElementById("cert-modal");
  const modalImg = document.getElementById("cert-modal-img");
  const modalTitle = document.getElementById("cert-modal-title");
  const modalIssuer = document.getElementById("cert-modal-issuer");
  const modalError = document.getElementById("cert-modal-error");
  const modalErrorText = document.getElementById("cert-modal-error-text");
  const closeBtn = document.getElementById("cert-modal-close");
  const viewButtons = document.querySelectorAll(".cert-view-btn");

  if (!modal || !modalImg || !viewButtons.length) return;

  let lastTriggerButton = null;
  let closeTimer = null;

  const openModal = (button) => {
    const src = button.dataset.certSrc || "";
    const title = button.dataset.certTitle || "Certificate";
    const issuer = button.dataset.certIssuer || "";

    lastTriggerButton = button;
    if (closeTimer) {
      window.clearTimeout(closeTimer);
      closeTimer = null;
    }

    modalTitle.textContent = title;
    modalIssuer.textContent = issuer;
    modalError.hidden = true;
    modalImg.hidden = false;
    modalImg.alt = `${title} certificate issued by ${issuer}`;
    modalImg.src = src;

    modal.hidden = false;
    document.body.style.overflow = "hidden";

    // Trigger opening transition on next frame
    window.requestAnimationFrame(() => {
      modal.classList.add("open");
      if (closeBtn) closeBtn.focus();
    });
  };

  const closeModal = () => {
    if (modal.hidden) return;
    modal.classList.remove("open");
    document.body.style.overflow = "";

    closeTimer = window.setTimeout(() => {
      modal.hidden = true;
      modalImg.removeAttribute("src");
      modalError.hidden = true;
      modalImg.hidden = false;
      if (lastTriggerButton) {
        lastTriggerButton.focus();
        lastTriggerButton = null;
      }
    }, 280);
  };

  // Clear error state when image loads; show clear message if missing/broken
  modalImg.addEventListener("load", () => {
    modalError.hidden = true;
    modalImg.hidden = false;
  });

  modalImg.addEventListener("error", () => {
    modalImg.hidden = true;
    modalError.hidden = false;
    const failedSrc = modalImg.getAttribute("src") || "";
    if (modalErrorText) {
      modalErrorText.textContent = `Unable to load the certificate image (${failedSrc}). Please make sure the file exists in assets/certificates/.`;
    }
  });

  viewButtons.forEach((button) => {
    button.addEventListener("click", () => openModal(button));
  });

  modal.querySelectorAll("[data-close-modal]").forEach((el) => {
    el.addEventListener("click", closeModal);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !modal.hidden) {
      closeModal();
    }
  });
}

/* --------------------------------------------------------------------------
   5. Back to Top Button
   -------------------------------------------------------------------------- */
function initBackToTop() {
  const button = document.getElementById("back-to-top");
  if (!button) return;

  const toggleVisibility = () => {
    button.classList.toggle("visible", window.scrollY > 400);
  };

  window.addEventListener("scroll", toggleVisibility, { passive: true });
  toggleVisibility();

  button.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

/* --------------------------------------------------------------------------
   6. Download Resume Button (Handles Placeholder Cleanly)
   -------------------------------------------------------------------------- */
function initResumeButton() {
  const resumeBtn = document.getElementById("download-resume-btn");
  if (!resumeBtn) return;

  resumeBtn.addEventListener("click", (event) => {
    const isPlaceholder = resumeBtn.dataset.placeholder === "true";
    if (!isPlaceholder) return;

    event.preventDefault();
    const resumePath = resumeBtn.dataset.resumePath || "assets/Jayapriya_R_Resume.pdf";
    showToast(
      `Resume placeholder: Add your PDF at "${resumePath}", update href in index.html, and remove data-placeholder="true".`
    );
  });
}

/* --------------------------------------------------------------------------
   7. Friendly Notice for Placeholder Social / Project Links
   -------------------------------------------------------------------------- */
function initPlaceholderLinks() {
  const placeholderLinks = document.querySelectorAll(".placeholder-link");

  placeholderLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      const href = link.getAttribute("href") || "";
      const isUnset =
        href.includes("YOUR_GITHUB_USERNAME") ||
        href.includes("YOUR_LINKEDIN_USERNAME") ||
        href.startsWith("#");

      if (isUnset) {
        event.preventDefault();
        const label = link.dataset.placeholderLabel || "link";
        showToast(`Placeholder: Update the ${label} in index.html with your actual URL.`);
      }
    });
  });
}

/* --------------------------------------------------------------------------
   8. Static Contact Form Validation (No Backend / Database)
   -------------------------------------------------------------------------- */
function initContactForm() {
  const form = document.getElementById("contact-form");
  if (!form) return;

  const nameInput = document.getElementById("name");
  const emailInput = document.getElementById("email");
  const messageInput = document.getElementById("message");
  const nameError = document.getElementById("name-error");
  const emailError = document.getElementById("email-error");
  const messageError = document.getElementById("message-error");
  const statusBox = document.getElementById("form-status");

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function setError(input, errorEl, message) {
    input.classList.toggle("invalid", Boolean(message));
    errorEl.textContent = message;
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const message = messageInput.value.trim();
    let isValid = true;

    if (name.length < 2) {
      setError(nameInput, nameError, "Please enter your name (at least 2 characters).");
      isValid = false;
    } else {
      setError(nameInput, nameError, "");
    }

    if (!emailPattern.test(email)) {
      setError(emailInput, emailError, "Please enter a valid email address.");
      isValid = false;
    } else {
      setError(emailInput, emailError, "");
    }

    if (message.length < 10) {
      setError(messageInput, messageError, "Please enter a message (at least 10 characters).");
      isValid = false;
    } else {
      setError(messageInput, messageError, "");
    }

    if (!isValid) {
      statusBox.className = "form-status";
      statusBox.textContent = "";
      return;
    }

    // No backend email service is connected on static GitHub Pages hosting.
    // Do NOT show a fake "Message sent" success state; instead provide an honest mailto: draft.
    if (PORTFOLIO_CONFIG.contactEmail) {
      const subject = encodeURIComponent(`Portfolio Inquiry from ${name}`);
      const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);
      const mailtoHref = `mailto:${PORTFOLIO_CONFIG.contactEmail}?subject=${subject}&body=${body}`;

      statusBox.className = "form-status show info";
      statusBox.innerHTML = "";

      const msgText = document.createTextNode(
        "No email backend is connected, so this message has not been sent automatically. "
      );
      const draftLink = document.createElement("a");
      draftLink.href = mailtoHref;
      draftLink.textContent = `Open email draft to ${PORTFOLIO_CONFIG.contactEmail}`;
      draftLink.className = "form-status-link";

      statusBox.appendChild(msgText);
      statusBox.appendChild(draftLink);
      showToast("Form validated. Opening your email app to send the message manually.");

      window.location.href = mailtoHref;
      return;
    }

    // Fallback if contactEmail is ever cleared
    statusBox.className = "form-status show info";
    statusBox.textContent =
      "Message validated, but no email service or contact address is configured in script.js.";
    showToast("Add PORTFOLIO_CONFIG.contactEmail in script.js to enable email drafts.");
  });
}

/* --------------------------------------------------------------------------
   9. Toast Notification Helper
   -------------------------------------------------------------------------- */
let toastTimer = null;

function showToast(message) {
  const toast = document.getElementById("toast");
  if (!toast) return;

  toast.textContent = message;
  toast.classList.add("show");

  if (toastTimer) {
    window.clearTimeout(toastTimer);
  }

  toastTimer = window.setTimeout(() => {
    toast.classList.remove("show");
  }, 4200);
}

/* --------------------------------------------------------------------------
   10. Dynamic Copyright Year
   -------------------------------------------------------------------------- */
function initFooterYear() {
  const yearEl = document.getElementById("current-year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
}
