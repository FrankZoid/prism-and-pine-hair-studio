/**
 * Prism & Pine Hair Studio - Interactive Functionality
 */

document.addEventListener('DOMContentLoaded', () => {
  // --- DOM Elements ---
  const header = document.getElementById('main-header');
  const mobileToggle = document.getElementById('mobile-menu-toggle');
  const mobileOverlay = document.getElementById('mobile-nav-overlay');
  const mobileLinks = document.querySelectorAll('.mobile-nav-link');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section');
  const statusIndicator = document.getElementById('status-indicator');
  const statusText = document.getElementById('status-text');
  
  // Lightbox DOM elements
  const lightbox = document.getElementById('lightbox-modal');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxClose = document.getElementById('lightbox-close');
  const lightboxPrev = document.getElementById('lightbox-prev');
  const lightboxNext = document.getElementById('lightbox-next');
  const lightboxCat = document.getElementById('lightbox-category');
  const lightboxTitle = document.getElementById('lightbox-title');
  const galleryItems = document.querySelectorAll('.gallery-item');

  // --- 1. Sticky Header Scroll Effect ---
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });

  // --- 2. Mobile Responsive Menu ---
  const toggleMobileMenu = () => {
    const isExpanded = mobileToggle.getAttribute('aria-expanded') === 'true';
    mobileToggle.setAttribute('aria-expanded', !isExpanded);
    mobileToggle.classList.toggle('active');
    mobileOverlay.classList.toggle('active');
    document.body.style.overflow = isExpanded ? '' : 'hidden'; // Prevent body scroll when open
  };

  mobileToggle.addEventListener('click', toggleMobileMenu);

  // Close mobile menu when clicking any link
  mobileLinks.forEach(link => {
    link.addEventListener('click', () => {
      mobileToggle.setAttribute('aria-expanded', 'false');
      mobileToggle.classList.remove('active');
      mobileOverlay.classList.remove('active');
      document.body.style.overflow = '';
    });
  });

  // --- 3. Smooth Anchored Scrolling with Offset ---
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      e.preventDefault();
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;
      
      const targetElement = document.querySelector(targetId);
      if (targetElement) {
        const headerHeight = header.offsetHeight;
        const targetPosition = targetElement.getBoundingClientRect().top + window.scrollY;
        
        window.scrollTo({
          top: targetPosition - headerHeight + 5,
          behavior: 'smooth'
        });
      }
    });
  });

  // --- 4. Scroll Spy (Highlight active nav link) ---
  const scrollSpy = () => {
    let currentSectionId = 'hero';
    const headerHeight = header.offsetHeight;
    
    sections.forEach(section => {
      const sectionTop = section.offsetTop - headerHeight - 20;
      const sectionHeight = section.offsetHeight;
      if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
        currentSectionId = section.getAttribute('id');
      }
    });

    // Update desktop links
    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${currentSectionId}`) {
        link.classList.add('active');
      }
    });
  };

  window.addEventListener('scroll', scrollSpy);
  scrollSpy(); // Initial call

  // --- 5. Interactive Gallery Lightbox ---
  let activeIndex = 0;
  const galleryData = Array.from(galleryItems).map(item => {
    const img = item.querySelector('.gallery-img');
    const category = item.querySelector('.look-category').textContent;
    const title = item.querySelector('.look-title').textContent;
    return {
      src: img.getAttribute('src'),
      alt: img.getAttribute('alt'),
      category: category,
      title: title
    };
  });

  const showLightbox = (index) => {
    activeIndex = index;
    const data = galleryData[activeIndex];
    
    lightboxImg.setAttribute('src', data.src);
    lightboxImg.setAttribute('alt', data.alt);
    lightboxCat.textContent = data.category;
    lightboxTitle.textContent = data.title;
    
    lightbox.classList.add('active');
    document.body.style.overflow = 'hidden';
  };

  const closeLightbox = () => {
    lightbox.classList.remove('active');
    document.body.style.overflow = '';
  };

  const navigateLightbox = (direction) => {
    activeIndex = (activeIndex + direction + galleryData.length) % galleryData.length;
    showLightbox(activeIndex);
  };

  galleryItems.forEach((item, index) => {
    item.addEventListener('click', () => {
      showLightbox(index);
    });
  });

  lightboxClose.addEventListener('click', closeLightbox);
  lightboxPrev.addEventListener('click', () => navigateLightbox(-1));
  lightboxNext.addEventListener('click', () => navigateLightbox(1));

  // Close lightbox on escape key or clicking backdrop
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox || e.target.classList.contains('lightbox-content')) {
      closeLightbox();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('active')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') navigateLightbox(-1);
    if (e.key === 'ArrowRight') navigateLightbox(1);
  });

  // --- 6. Live Open/Closed Business Hours Status Indicator ---
  const updateSalonStatus = () => {
    const now = new Date();
    const currentDayIndex = now.getDay(); // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
    const currentHour = now.getHours();
    const currentMinute = now.getMinutes();
    const currentTimeInMinutes = currentHour * 60 + currentMinute;

    const daysMap = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    const currentDayName = daysMap[currentDayIndex];

    // Salon business schedule (matches business.json)
    const schedule = {
      monday: null, // Closed
      tuesday: { open: '10:00 AM', close: '7:00 PM', openMin: 10*60, closeMin: 19*60 },
      wednesday: { open: '10:00 AM', close: '7:00 PM', openMin: 10*60, closeMin: 19*60 },
      thursday: { open: '10:00 AM', close: '7:00 PM', openMin: 10*60, closeMin: 19*60 },
      friday: { open: '10:00 AM', close: '6:00 PM', openMin: 10*60, closeMin: 18*60 },
      saturday: { open: '9:00 AM', close: '4:00 PM', openMin: 9*60, closeMin: 16*60 },
      sunday: null // Closed
    };

    // Highlight the row of current day in the table
    const tableRow = document.querySelector(`.hours-table tr[data-day="${currentDayName}"]`);
    if (tableRow) {
      tableRow.classList.add('active-day');
    }

    const dot = statusIndicator.querySelector('.status-dot');
    const daySchedule = schedule[currentDayName];

    if (!daySchedule) {
      // It is Monday or Sunday (Closed days)
      dot.className = 'status-dot closed';
      statusText.innerHTML = `<strong>Closed Now</strong> &bull; Opens Tuesday at 10:00 AM`;
    } else {
      // It's a business day
      const { openMin, closeMin, open, close } = daySchedule;
      
      if (currentTimeInMinutes >= openMin && currentTimeInMinutes < closeMin) {
        // Open
        dot.className = 'status-dot open';
        statusText.innerHTML = `<strong>Open Now</strong> &bull; Closes today at ${close}`;
      } else {
        // Closed (before open or after close)
        dot.className = 'status-dot closed';
        
        // Compute next opening day
        let nextOpenMsg = '';
        if (currentTimeInMinutes < openMin) {
          nextOpenMsg = `Opens today at ${open}`;
        } else {
          // It's after close time, check tomorrow
          const tomorrowIndex = (currentDayIndex + 1) % 7;
          const tomorrowDayName = daysMap[tomorrowIndex];
          const tomorrowSchedule = schedule[tomorrowDayName];
          
          if (tomorrowSchedule) {
            nextOpenMsg = `Opens tomorrow at ${tomorrowSchedule.open}`;
          } else {
            // Tomorrow is closed (e.g. Saturday night -> Sunday is closed)
            nextOpenMsg = `Opens Tuesday at 10:00 AM`;
          }
        }
        statusText.innerHTML = `<strong>Closed Now</strong> &bull; ${nextOpenMsg}`;
      }
    }
  };

  updateSalonStatus();
});
