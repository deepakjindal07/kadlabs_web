/**
 * KAD Labs — Interactive Scripts
 * Lightweight, zero-dependency script for navigation, interactions, and dynamic year.
 */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Dynamic copyright year
  const yearElements = document.querySelectorAll('#year, .current-year');
  const currentYear = new Date().getFullYear();
  yearElements.forEach((el) => {
    el.textContent = currentYear;
  });

  // 2. Mobile navigation menu toggle
  const mobileToggle = document.querySelector('.mobile-toggle');
  const mobileDrawer = document.querySelector('.mobile-drawer');

  if (mobileToggle && mobileDrawer) {
    const toggleMenu = (restoreFocus = false) => {
      const isExpanded = mobileToggle.getAttribute('aria-expanded') === 'true';
      const nextExpanded = !isExpanded;
      mobileToggle.setAttribute('aria-expanded', String(nextExpanded));
      mobileDrawer.setAttribute('aria-hidden', String(!nextExpanded));
      mobileToggle.classList.toggle('active');
      mobileDrawer.classList.toggle('open');
      document.body.style.overflow = nextExpanded ? 'hidden' : '';

      if (nextExpanded) {
        const firstLink = mobileDrawer.querySelector('a');
        if (firstLink) firstLink.focus();
      } else if (restoreFocus) {
        mobileToggle.focus();
      }
    };

    mobileToggle.addEventListener('click', () => toggleMenu(false));

    // Close mobile menu when a nav link is clicked
    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        if (mobileDrawer.classList.contains('open')) {
          toggleMenu(false);
        }
      });
    });

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileDrawer.classList.contains('open')) {
        toggleMenu(true);
      }
    });
  }

  // 3. Phone mockup carousels (K-Cleaner and Kalm Rain)
  document.querySelectorAll('[data-phone-carousel]').forEach((root) => {
    const sliderTrack = root.querySelector('.phone-slider-track');
    const prevBtn = root.querySelector('.carousel-prev');
    const nextBtn = root.querySelector('.carousel-next');
    const dots = root.querySelectorAll('.carousel-dot');
    const pillTitle = root.querySelector('.pill-title');
    const pillDesc = root.querySelector('.pill-desc');
    const pillIcon = root.querySelector('.pill-icon');
    const slides = sliderTrack ? sliderTrack.querySelectorAll('.phone-slide') : [];

    if (!sliderTrack || !slides.length) return;

    let currentIndex = 0;
    const totalSlides = slides.length;

    const updateCarousel = (index) => {
      currentIndex = (index + totalSlides) % totalSlides;
      sliderTrack.style.transform = `translateX(-${currentIndex * 100}%)`;

      slides.forEach((slide, idx) => {
        const isActive = idx === currentIndex;
        slide.classList.toggle('active', isActive);
        slide.setAttribute('aria-hidden', isActive ? 'false' : 'true');
      });

      dots.forEach((dot, idx) => {
        const isActive = idx === currentIndex;
        dot.classList.toggle('active', isActive);
        dot.setAttribute('aria-selected', isActive ? 'true' : 'false');
      });

      const slide = slides[currentIndex];
      if (pillIcon) pillIcon.textContent = slide.getAttribute('data-icon') || '';
      if (pillTitle) pillTitle.textContent = slide.getAttribute('data-title') || '';
      if (pillDesc) pillDesc.textContent = slide.getAttribute('data-desc') || '';
    };

    if (prevBtn) {
      prevBtn.addEventListener('click', (e) => {
        e.preventDefault();
        updateCarousel(currentIndex - 1);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', (e) => {
        e.preventDefault();
        updateCarousel(currentIndex + 1);
      });
    }

    dots.forEach((dot) => {
      dot.addEventListener('click', (e) => {
        e.preventDefault();
        const targetIndex = parseInt(dot.getAttribute('data-index'), 10);
        if (!isNaN(targetIndex)) updateCarousel(targetIndex);
      });
    });

    root.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        updateCarousel(currentIndex - 1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        updateCarousel(currentIndex + 1);
      }
    });

    let touchStartX = 0;
    const phoneScreen = root.querySelector('.phone-screen');
    if (phoneScreen) {
      phoneScreen.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
      }, { passive: true });

      phoneScreen.addEventListener('touchend', (e) => {
        const diff = touchStartX - e.changedTouches[0].screenX;
        if (Math.abs(diff) > 40) {
          updateCarousel(diff > 0 ? currentIndex + 1 : currentIndex - 1);
        }
      }, { passive: true });
    }
  });

  // 4. Copy email helper
  const copyButtons = document.querySelectorAll('[data-copy-text]');
  copyButtons.forEach((btn) => {
    btn.addEventListener('click', async (e) => {
      e.preventDefault();
      const textToCopy = btn.getAttribute('data-copy-text');
      try {
        await navigator.clipboard.writeText(textToCopy);
        const originalText = btn.textContent;
        btn.textContent = 'Copied!';
        setTimeout(() => {
          btn.textContent = originalText;
        }, 2000);
      } catch (err) {
        // Fallback: mailto link click
        window.location.href = `mailto:${textToCopy}`;
      }
    });
  });

  // 5. Active section highlighting for desktop navigation
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.desktop-nav a');

  if (sections.length && navLinks.length && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('id');
            navLinks.forEach((link) => {
              if (link.getAttribute('href') === `#${id}`) {
                link.classList.add('active');
              } else {
                link.classList.remove('active');
              }
            });
          }
        });
      },
      { rootMargin: '-30% 0px -60% 0px' }
    );

    sections.forEach((section) => observer.observe(section));
  }
});
