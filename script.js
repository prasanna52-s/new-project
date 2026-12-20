/* ==========================================================================
   Thanjai Project — Shared JavaScript
   1. Contact email setting
   2. Footer year
   3. Sticky header state
   4. Mobile navigation (hamburger menu)
   5. Scroll reveal
   6. Animated counters (Achievements page)
   7. Contact form (opens the visitor's email app with mailto)
   ========================================================================== */

(() => {
  "use strict";

  /* ------------------------------------------------------------------------
     1. CONTACT EMAIL
     CHANGE THIS EMAIL ADDRESS to the inbox that should receive messages
     from the contact form. Then update the two mailto links and the visible
     email address in contact.html so they match.
     ------------------------------------------------------------------------ */
  const CONTACT_EMAIL = "hello@thanjaiproject.com";

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  /* ------------------------------------------------------------------------
     2. Footer year: keeps the copyright year up to date on every page.
     ------------------------------------------------------------------------ */
  document.querySelectorAll("[data-year]").forEach((year) => {
    year.textContent = new Date().getFullYear();
  });

  /* ------------------------------------------------------------------------
     3. Sticky header: adds a border and shadow after the page is scrolled.
     ------------------------------------------------------------------------ */
  const header = document.querySelector(".site-header");

  if (header) {
    const updateHeader = () => {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
    };

    updateHeader();
    window.addEventListener("scroll", updateHeader, { passive: true });
  }

  /* ------------------------------------------------------------------------
     4. Mobile navigation: opens and closes the hamburger menu.
     ------------------------------------------------------------------------ */
  const navToggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector("#primary-nav");
  const navIcon = document.querySelector(".nav-toggle-icon");

  if (header && navToggle && nav) {
    const openMenu = () => {
      nav.classList.add("is-open");
      navToggle.setAttribute("aria-expanded", "true");
      navToggle.setAttribute("aria-label", "Close menu");
      if (navIcon) navIcon.textContent = "✕";
    };

    const closeMenu = () => {
      nav.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
      navToggle.setAttribute("aria-label", "Open menu");
      if (navIcon) navIcon.textContent = "☰";
    };

    navToggle.addEventListener("click", () => {
      if (nav.classList.contains("is-open")) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    // Close the menu after a mobile link is tapped.
    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    // Close the menu when the visitor taps or clicks outside the header.
    document.addEventListener("click", (event) => {
      if (nav.classList.contains("is-open") && !header.contains(event.target)) {
        closeMenu();
      }
    });

    // Close the menu with the Escape key and return focus to the button.
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        closeMenu();
        navToggle.focus();
      }
    });

    // Reset the menu if the window is widened to the desktop layout.
    window.addEventListener("resize", () => {
      if (window.innerWidth > 768 && nav.classList.contains("is-open")) {
        closeMenu();
      }
    });
  }

  /* ------------------------------------------------------------------------
     5. Scroll reveal: fades sections up when they enter the viewport.
     Elements already on screen stay visible, and without JavaScript or
     IntersectionObserver everything remains visible.
     ------------------------------------------------------------------------ */
  const revealItems = document.querySelectorAll(".reveal");

  if (
    revealItems.length > 0 &&
    "IntersectionObserver" in window &&
    !prefersReducedMotion
  ) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -36px 0px" }
    );

    revealItems.forEach((item) => {
      const rect = item.getBoundingClientRect();

      // Skip items that are already visible when the page loads.
      if (rect.top < window.innerHeight && rect.bottom > 0) return;

      item.classList.add("reveal-ready");
      revealObserver.observe(item);
    });
  }

  /* ------------------------------------------------------------------------
     6. Animated counters: counts up from 0 when a counter scrolls into view.
     Each counter uses data-target (final number) and data-suffix ("+", etc.).
     ------------------------------------------------------------------------ */
  const counters = document.querySelectorAll(".counter");

  if (counters.length > 0) {
    const setFinalValue = (counter) => {
      counter.textContent = `${counter.dataset.target || "0"}${counter.dataset.suffix || ""}`;
    };

    const animateCounter = (counter) => {
      const target = Number(counter.dataset.target || 0);
      const suffix = counter.dataset.suffix || "";
      const duration = 2000;
      const startTime = performance.now();

      const step = (now) => {
        const progress = Math.min((now - startTime) / duration, 1);
        // Ease out so the counter slows down near the final number.
        const eased = 1 - Math.pow(1 - progress, 3);

        counter.textContent = `${Math.round(target * eased)}${suffix}`;

        if (progress < 1) {
          window.requestAnimationFrame(step);
        } else {
          counter.textContent = `${target}${suffix}`;
        }
      };

      window.requestAnimationFrame(step);
    };

    if (
      prefersReducedMotion ||
      !("IntersectionObserver" in window) ||
      !window.requestAnimationFrame
    ) {
      counters.forEach(setFinalValue);
    } else {
      const counterObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            animateCounter(entry.target);
            observer.unobserve(entry.target);
          });
        },
        { threshold: 0.4 }
      );

      counters.forEach((counter) => {
        const suffix = counter.dataset.suffix || "";

        // Show zero first. The full number is in the HTML as a no-JS fallback.
        counter.textContent = `0${suffix}`;
        counterObserver.observe(counter);
      });
    }
  }

  /* ------------------------------------------------------------------------
     7. Contact form: builds a mailto link and opens the email app.
     The form uses native HTML validation (required fields and email format).
     ------------------------------------------------------------------------ */
  const contactForm = document.querySelector("#contact-form");
  const formStatus = document.querySelector("#form-status");

  if (contactForm) {
    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();

      if (!contactForm.checkValidity()) {
        contactForm.reportValidity();
        return;
      }

      const formData = new FormData(contactForm);
      const name = String(formData.get("name") || "").trim();
      const email = String(formData.get("email") || "").trim();
      const rawSubject = String(formData.get("subject") || "").trim();
      const message = String(formData.get("message") || "").trim();

      const subject = rawSubject
        ? `Thanjai Project inquiry: ${rawSubject}`
        : "Thanjai Project inquiry";

      const body = [
        "Hi Thanjai Project team,",
        "",
        message,
        "",
        "Best regards,",
        name,
        email,
      ].join("\n");

      const mailtoLink =
        `mailto:${CONTACT_EMAIL}` +
        `?subject=${encodeURIComponent(subject)}` +
        `&body=${encodeURIComponent(body)}`;

      if (formStatus) {
        formStatus.textContent =
          `Opening your email app... If nothing happens, email us at ${CONTACT_EMAIL}.`;
        formStatus.classList.add("is-visible");
      }

      // Opens the visitor's default email app with the message ready to send.
      window.location.href = mailtoLink;
    });
  }
})();
