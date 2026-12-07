/* script.js */
document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  /* --------------------------------------------------------------------------
     1. Preloader
  -------------------------------------------------------------------------- */
  const preloader = document.getElementById('preloader');
  window.addEventListener('load', () => {
    setTimeout(() => {
      if (preloader) preloader.classList.add('hidden');
    }, 450);
  });
  // Fallback in case load event already fired
  setTimeout(() => {
    if (preloader && !preloader.classList.contains('hidden')) {
      preloader.classList.add('hidden');
    }
  }, 1800);

  /* --------------------------------------------------------------------------
     2. Sticky Navbar, Back-to-Top & Active Navigation Indicator
  -------------------------------------------------------------------------- */
  const header = document.getElementById('header');
  const backToTopBtn = document.getElementById('backToTop');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('main section[id]');

  const handleScroll = () => {
    const scrollY = window.scrollY;

    // Sticky navbar styling
    if (header) {
      header.classList.toggle('scrolled', scrollY > 40);
    }

    // Back to top button visibility
    if (backToTopBtn) {
      backToTopBtn.classList.toggle('visible', scrollY > 500);
    }

    // Active navigation link spy
    let currentSectionId = 'home';
    sections.forEach((section) => {
      const sectionTop = section.offsetTop - 140;
      const sectionHeight = section.offsetHeight;
      if (scrollY >= sectionTop && scrollY < sectionTop + sectionHeight) {
        currentSectionId = section.getAttribute('id');
      }
    });

    navLinks.forEach((link) => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${currentSectionId}`) {
        link.classList.add('active');
      }
    });
  };

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* --------------------------------------------------------------------------
     3. Mobile Navigation & Smooth Scrolling
  -------------------------------------------------------------------------- */
  const mobileToggle = document.getElementById('mobileToggle');
  const navbar = document.getElementById('navbar');

  const closeMobileMenu = () => {
    if (!mobileToggle || !navbar) return;
    mobileToggle.classList.remove('active');
    navbar.classList.remove('open');
    mobileToggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  };

  if (mobileToggle && navbar) {
    mobileToggle.addEventListener('click', () => {
      const isOpen = navbar.classList.toggle('open');
      mobileToggle.classList.toggle('active', isOpen);
      mobileToggle.setAttribute('aria-expanded', String(isOpen));
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });
  }

  // Smooth scrolling for all internal anchor links
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (!targetId || targetId === '#') return;
      const targetEl = document.querySelector(targetId);
      if (targetEl) {
        e.preventDefault();
        closeMobileMenu();

        // Pre-select service in booking dropdown if clicked from a service card
        const selectedService = anchor.getAttribute('data-service');
        const serviceSelect = document.getElementById('serviceSelect');
        if (selectedService && serviceSelect) {
          serviceSelect.value = selectedService;
        }

        targetEl.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  // Close mobile menu when clicking outside
  document.addEventListener('click', (e) => {
    if (
      navbar &&
      navbar.classList.contains('open') &&
      !navbar.contains(e.target) &&
      !mobileToggle.contains(e.target)
    ) {
      closeMobileMenu();
    }
  });

  /* --------------------------------------------------------------------------
     4. Scroll Reveal Animations (IntersectionObserver)
  -------------------------------------------------------------------------- */
  const revealElements = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right');

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: '0px 0px -40px 0px' }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  } else {
    revealElements.forEach((el) => el.classList.add('revealed'));
  }

  /* --------------------------------------------------------------------------
     5. Animated Statistics Counter
  -------------------------------------------------------------------------- */
  const statNumbers = document.querySelectorAll('.stat-number');
  let statsAnimated = false;

  const animateCounters = () => {
    if (statsAnimated) return;
    statsAnimated = true;

    statNumbers.forEach((counter) => {
      const target = parseInt(counter.getAttribute('data-target'), 10);
      const duration = 1800;
      const startTime = performance.now();

      const updateCount = (currentTime) => {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        // Ease-out cubic
        const eased = 1 - Math.pow(1 - progress, 3);
        const currentVal = Math.floor(eased * target);
        counter.textContent = currentVal.toLocaleString();

        if (progress < 1) {
          requestAnimationFrame(updateCount);
        } else {
          counter.textContent = target.toLocaleString();
        }
      };

      requestAnimationFrame(updateCount);
    });
  };

  const statsSection = document.querySelector('.stats-section');
  if (statsSection && 'IntersectionObserver' in window) {
    const statsObserver = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          animateCounters();
          statsObserver.disconnect();
        }
      },
      { threshold: 0.35 }
    );
    statsObserver.observe(statsSection);
  } else {
    animateCounters();
  }

  /* --------------------------------------------------------------------------
     6. Services Carousel
  -------------------------------------------------------------------------- */
  const serviceTrack = document.getElementById('serviceTrack');
  const servicePrev = document.getElementById('servicePrev');
  const serviceNext = document.getElementById('serviceNext');
  const serviceDotsContainer = document.getElementById('serviceDots');

  if (serviceTrack && servicePrev && serviceNext && serviceDotsContainer) {
    const serviceCards = Array.from(serviceTrack.children);
    let serviceIndex = 0;

    const getVisibleCards = () => {
      if (window.innerWidth <= 768) return 1;
      if (window.innerWidth <= 1024) return 2;
      return 3;
    };

    const getMaxIndex = () => Math.max(0, serviceCards.length - getVisibleCards());

    const buildServiceDots = () => {
      serviceDotsContainer.innerHTML = '';
      const totalSteps = getMaxIndex() + 1;
      for (let i = 0; i < totalSteps; i++) {
        const dot = document.createElement('button');
        dot.className = `dot-btn ${i === serviceIndex ? 'active' : ''}`;
        dot.setAttribute('aria-label', `Go to service slide ${i + 1}`);
        dot.addEventListener('click', () => {
          serviceIndex = i;
          updateServiceCarousel();
        });
        serviceDotsContainer.appendChild(dot);
      }
    };

    const updateServiceCarousel = () => {
      const maxIdx = getMaxIndex();
      if (serviceIndex > maxIdx) serviceIndex = maxIdx;

      const cardWidth = serviceCards[0].getBoundingClientRect().width;
      const gap = 24; // 1.5rem
      const offset = serviceIndex * (cardWidth + gap);
      serviceTrack.style.transform = `translateX(-${offset}px)`;

      servicePrev.disabled = serviceIndex === 0;
      serviceNext.disabled = serviceIndex >= maxIdx;

      const dots = serviceDotsContainer.querySelectorAll('.dot-btn');
      dots.forEach((d, idx) => d.classList.toggle('active', idx === serviceIndex));
    };

    servicePrev.addEventListener('click', () => {
      if (serviceIndex > 0) {
        serviceIndex--;
        updateServiceCarousel();
      }
    });

    serviceNext.addEventListener('click', () => {
      if (serviceIndex < getMaxIndex()) {
        serviceIndex++;
        updateServiceCarousel();
      }
    });

    window.addEventListener('resize', () => {
      buildServiceDots();
      updateServiceCarousel();
    });

    buildServiceDots();
    updateServiceCarousel();
  }

  /* --------------------------------------------------------------------------
     7. Reviews Carousel (with Auto-Play & Pause on Hover)
  -------------------------------------------------------------------------- */
  const reviewsTrack = document.getElementById('reviewsTrack');
  const reviewPrev = document.getElementById('reviewPrev');
  const reviewNext = document.getElementById('reviewNext');
  const reviewDotsContainer = document.getElementById('reviewDots');

  if (reviewsTrack && reviewPrev && reviewNext && reviewDotsContainer) {
    const slides = Array.from(reviewsTrack.children);
    let reviewIndex = 0;
    let reviewTimer = null;

    slides.forEach((_, idx) => {
      const dot = document.createElement('button');
      dot.className = `dot-btn ${idx === 0 ? 'active' : ''}`;
      dot.setAttribute('aria-label', `Read testimonial ${idx + 1}`);
      dot.addEventListener('click', () => {
        reviewIndex = idx;
        updateReviews();
      });
      reviewDotsContainer.appendChild(dot);
    });

    const updateReviews = () => {
      reviewsTrack.style.transform = `translateX(-${reviewIndex * 100}%)`;
      const dots = reviewDotsContainer.querySelectorAll('.dot-btn');
      dots.forEach((d, idx) => d.classList.toggle('active', idx === reviewIndex));
    };

    const nextReview = () => {
      reviewIndex = (reviewIndex + 1) % slides.length;
      updateReviews();
    };

    const prevReview = () => {
      reviewIndex = (reviewIndex - 1 + slides.length) % slides.length;
      updateReviews();
    };

    reviewNext.addEventListener('click', nextReview);
    reviewPrev.addEventListener('click', prevReview);

    const startReviewAutoplay = () => {
      reviewTimer = setInterval(nextReview, 6000);
    };

    const stopReviewAutoplay = () => {
      if (reviewTimer) clearInterval(reviewTimer);
    };

    const reviewsWrapper = document.querySelector('.reviews-wrapper');
    if (reviewsWrapper) {
      reviewsWrapper.addEventListener('mouseenter', stopReviewAutoplay);
      reviewsWrapper.addEventListener('mouseleave', startReviewAutoplay);
    }

    startReviewAutoplay();
  }

  /* --------------------------------------------------------------------------
     8. Gallery Lightbox
  -------------------------------------------------------------------------- */
  const galleryItems = Array.from(document.querySelectorAll('.gallery-item'));
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lightboxSpec = document.getElementById('lightboxSpec');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxBackdrop = document.getElementById('lightboxBackdrop');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');

  let activeGalleryIndex = 0;

  const openLightbox = (index) => {
    if (!lightbox || !galleryItems[index]) return;
    activeGalleryIndex = index;
    const item = galleryItems[index];

    lightboxImg.src = item.getAttribute('data-src');
    lightboxImg.alt = item.getAttribute('data-title');
    lightboxTitle.textContent = item.getAttribute('data-title');
    lightboxSpec.textContent = item.getAttribute('data-spec');

    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    lightboxClose.focus();
  };

  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.hidden = true;
    document.body.style.overflow = '';
  };

  if (galleryItems.length && lightbox) {
    galleryItems.forEach((item, index) => {
      item.addEventListener('click', () => openLightbox(index));
      item.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openLightbox(index);
        }
      });
    });

    lightboxClose.addEventListener('click', closeLightbox);
    lightboxBackdrop.addEventListener('click', closeLightbox);

    lightboxPrev.addEventListener('click', () => {
      const prevIdx = (activeGalleryIndex - 1 + galleryItems.length) % galleryItems.length;
      openLightbox(prevIdx);
    });

    lightboxNext.addEventListener('click', () => {
      const nextIdx = (activeGalleryIndex + 1) % galleryItems.length;
      openLightbox(nextIdx);
    });

    document.addEventListener('keydown', (e) => {
      if (lightbox.hidden) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') lightboxPrev.click();
      if (e.key === 'ArrowRight') lightboxNext.click();
    });
  }

  /* --------------------------------------------------------------------------
     9. FAQ Accordion
  -------------------------------------------------------------------------- */
  const accordionItems = document.querySelectorAll('.accordion-item');

  accordionItems.forEach((item) => {
    const headerBtn = item.querySelector('.accordion-header');
    const content = item.querySelector('.accordion-content');

    // Initialize pre-opened accordion item height
    if (item.classList.contains('active') && content) {
      content.style.maxHeight = `${content.scrollHeight}px`;
    }

    headerBtn.addEventListener('click', () => {
      const isCurrentlyActive = item.classList.contains('active');

      // Close all items
      accordionItems.forEach((other) => {
        other.classList.remove('active');
        other.querySelector('.accordion-header').setAttribute('aria-expanded', 'false');
        other.querySelector('.accordion-content').style.maxHeight = null;
      });

      // Open clicked item if it wasn't already open
      if (!isCurrentlyActive) {
        item.classList.add('active');
        headerBtn.setAttribute('aria-expanded', 'true');
        content.style.maxHeight = `${content.scrollHeight}px`;
      }
    });
  });

  /* --------------------------------------------------------------------------
     10. Booking Form Validation
  -------------------------------------------------------------------------- */
  const bookingForm = document.getElementById('bookingForm');
  const preferredDateInput = document.getElementById('preferredDate');

  // Prevent selecting past dates
  if (preferredDateInput) {
    const today = new Date().toISOString().split('T')[0];
    preferredDateInput.setAttribute('min', today);
  }

  if (bookingForm) {
    const fields = {
      fullName: {
        el: document.getElementById('fullName'),
        errorEl: document.getElementById('fullNameError'),
        validate: (val) => val.trim().length >= 2 || 'Please enter your full name.'
      },
      phone: {
        el: document.getElementById('phone'),
        errorEl: document.getElementById('phoneError'),
        validate: (val) =>
          /^[+]?[\d\s\-().]{7,20}$/.test(val.trim()) || 'Enter a valid contact phone number.'
      },
      email: {
        el: document.getElementById('email'),
        errorEl: document.getElementById('emailError'),
        validate: (val) =>
          /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim()) || 'Enter a valid email address.'
      },
      vehicle: {
        el: document.getElementById('vehicle'),
        errorEl: document.getElementById('vehicleError'),
        validate: (val) =>
          val.trim().length >= 3 || 'Specify your vehicle year, make, and model.'
      },
      serviceSelect: {
        el: document.getElementById('serviceSelect'),
        errorEl: document.getElementById('serviceSelectError'),
        validate: (val) => val !== '' || 'Please select a service division.'
      },
      preferredDate: {
        el: document.getElementById('preferredDate'),
        errorEl: document.getElementById('preferredDateError'),
        validate: (val) => val !== '' || 'Please choose a preferred drop-off date.'
      }
    };

    const validateField = (key) => {
      const field = fields[key];
      const result = field.validate(field.el.value);
      const group = field.el.closest('.form-group');

      if (result !== true) {
        group.classList.add('invalid');
        field.errorEl.textContent = result;
        return false;
      } else {
        group.classList.remove('invalid');
        field.errorEl.textContent = '';
        return true;
      }
    };

    // Real-time validation on blur & input
    Object.keys(fields).forEach((key) => {
      fields[key].el.addEventListener('blur', () => validateField(key));
      fields[key].el.addEventListener('input', () => {
        if (fields[key].el.closest('.form-group').classList.contains('invalid')) {
          validateField(key);
        }
      });
    });

    bookingForm.addEventListener('submit', (e) => {
      e.preventDefault();
      let isFormValid = true;

      Object.keys(fields).forEach((key) => {
        if (!validateField(key)) isFormValid = false;
      });

      const feedback = document.getElementById('formFeedback');
      if (!isFormValid) {
        feedback.className = 'form-feedback';
        feedback.textContent = '';
        return;
      }

      const clientName = fields.fullName.el.value.trim();
      const vehicleName = fields.vehicle.el.value.trim();
      const serviceChosen = fields.serviceSelect.el.value;

      feedback.className = 'form-feedback success';
      feedback.innerHTML = `<strong>Bay Request Confirmed.</strong> Thank you, ${clientName}. Our Lead Service Engineer will contact you shortly regarding your <em>${vehicleName}</em> (${serviceChosen}).`;

      bookingForm.reset();
    });
  }
});