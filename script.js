// Custom cursor
const cursor = document.getElementById('cursor');
const ring = document.getElementById('cursorRing');
document.addEventListener('mousemove', e => {
  cursor.style.left = e.clientX + 'px';
  cursor.style.top = e.clientY + 'px';
  ring.style.left = e.clientX + 'px';
  ring.style.top = e.clientY + 'px';
});
document.querySelectorAll('a, button').forEach(el => {
  el.addEventListener('mouseenter', () => ring.classList.add('hovered'));
  el.addEventListener('mouseleave', () => ring.classList.remove('hovered'));
});

// Navbar scroll
window.addEventListener('scroll', () => {
  document.getElementById('navbar').classList.toggle('scrolled', window.scrollY > 40);
});

// Mobile Nav Toggle
const navToggle = document.getElementById('navToggle');
const navbar = document.getElementById('navbar');
if(navToggle) {
  navToggle.addEventListener('click', () => {
    navbar.classList.toggle('is-open');
  });
}

// Typewriter Roles Updated for Tech & Design
const roles = ['Front-End Developer', 'UI/UX Designer', 'Graphic Designer', 'Web Creator'];
let ri = 0, ci = 0, deleting = false;
const twEl = document.getElementById('twText');

(function initTypewriter(){
  if (!twEl) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) { twEl.textContent = roles[0]; return; }

  const TYPING_SPEED = 90;
  const DELETING_SPEED = 50;
  const PAUSE_FULL = 1400;

  function step() {
    const currentWord = roles[ri];
    if (!deleting) {
      ci++;
      twEl.textContent = currentWord.slice(0, ci);
      if (ci >= currentWord.length) {
        deleting = true;
        setTimeout(step, PAUSE_FULL);
        return;
      }
      setTimeout(step, TYPING_SPEED);
    } else {
      ci--;
      twEl.textContent = currentWord.slice(0, ci);
      if (ci <= 0) {
        deleting = false;
        ri = (ri + 1) % roles.length;
        setTimeout(step, 220);
        return;
      }
      setTimeout(step, DELETING_SPEED);
    }
  }
  
  ci = 0; deleting = false; ri = 0;
  setTimeout(step, 500);
})();

// Modern CSS Scroll Snap Carousel
(function initModernCarousel() {
  const track = document.querySelector('.expertise-track');
  const slides = Array.from(document.querySelectorAll('.expertise-card'));
  const dotsContainer = document.getElementById('expertiseDots');
  if (!track || slides.length === 0) return;

  let currentIndex = 0;
  let autoPlayInterval;
  const DURATION = 3000; 

  // Setup Progress Bars & Dots
  dotsContainer.innerHTML = '';
  const dots = slides.map((slide, i) => {
    if (!slide.querySelector('.progress')) {
      const p = document.createElement('div');
      p.className = 'progress';
      p.innerHTML = '<i></i>';
      slide.appendChild(p);
    }
    const dot = document.createElement('button');
    dot.className = 'dot';
    dot.setAttribute('aria-label', `Slide ${i + 1}`);
    dot.addEventListener('click', () => scrollToSlide(i));
    dotsContainer.appendChild(dot);
    return dot;
  });

  function updateActiveState(index) {
    currentIndex = index;
    slides.forEach((slide, i) => {
      const isActive = (i === index);
      slide.classList.toggle('active', isActive);
      const progressBar = slide.querySelector('.progress i');
      if (progressBar) {
        progressBar.style.animation = 'none';
        void progressBar.offsetWidth; 
        if (isActive) progressBar.style.animation = `progressFill ${DURATION}ms linear forwards`;
      }
    });
    dots.forEach((dot, i) => dot.classList.toggle('active', i === index));
  }

  function scrollToSlide(index) {
    const slideWidth = slides[0].offsetWidth + 24; 
    track.scrollTo({ left: index * slideWidth, behavior: 'smooth' });
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const index = slides.indexOf(entry.target);
        updateActiveState(index);
      }
    });
  }, { root: track, threshold: 0.6 });

  slides.forEach(slide => observer.observe(slide));

  function startAutoplay() {
    stopAutoplay();
    autoPlayInterval = setInterval(() => {
      let nextIndex = (currentIndex + 1) % slides.length;
      scrollToSlide(nextIndex);
    }, DURATION);
  }

  function stopAutoplay() { clearInterval(autoPlayInterval); }

  track.addEventListener('mouseenter', stopAutoplay);
  track.addEventListener('mouseleave', startAutoplay);
  track.addEventListener('touchstart', stopAutoplay, { passive: true });
  track.addEventListener('touchend', startAutoplay);

  startAutoplay();
})();

// Smooth scroll links
document.querySelectorAll('a.btn-secondary, a.btn-primary').forEach(btn => {
  btn.addEventListener('click', e => {
    const href = btn.getAttribute('href');
    if (href && href.startsWith('#')) {
      e.preventDefault();
      const target = document.querySelector(href);
      if (target) target.scrollIntoView({ behavior: 'smooth' });
    }
  });
});

document.querySelectorAll('a[href="#home"]').forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
});

/* Resume modal */
(function initResumeModal(){
  const btns = document.querySelectorAll('#resumeBtn, #resumeOpenBtn');
  const modal = document.getElementById('resumeModal');
  const backdrop = document.getElementById('resumeBackdrop');
  const closeBtn = document.getElementById('resumeClose');
  const zoomIn = document.getElementById('zoomIn');
  const zoomOut = document.getElementById('zoomOut');
  const resumeInner = document.getElementById('resumeInner');
  const download = document.getElementById('downloadResume');
  if (!btns || btns.length === 0 || !modal) return;

  let prevActiveEl = null;
  let firstFocusable = null;
  let lastFocusable = null;
  let trapHandler = null;
  let scale = 1;
  const minScale = 0.6, maxScale = 2.2, step = 0.12;

  function setScale(s) {
    scale = Math.min(maxScale, Math.max(minScale, s));
    if (resumeInner) {
      resumeInner.style.transform = `scale(${scale})`;
      resumeInner.style.width = `${100 / scale}%`;
    }
  }

  function openModal() {
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    setScale(1);
    
    prevActiveEl = document.activeElement;
    setTimeout(() => {
      const focusable = Array.from(modal.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'))
        .filter(el => el.offsetParent !== null);
      firstFocusable = focusable[0];
      lastFocusable = focusable[focusable.length - 1];
      if (firstFocusable) firstFocusable.focus();
      
      trapHandler = function(e) {
        if (e.key !== 'Tab') return;
        if (focusable.length === 0) { e.preventDefault(); return; }
        if (e.shiftKey) {
          if (document.activeElement === firstFocusable) { e.preventDefault(); lastFocusable.focus(); }
        } else {
          if (document.activeElement === lastFocusable) { e.preventDefault(); firstFocusable.focus(); }
        }
      };
      modal.addEventListener('keydown', trapHandler);
    }, 150);
  }

  function closeModal() {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (trapHandler) modal.removeEventListener('keydown', trapHandler);
    if (prevActiveEl) prevActiveEl.focus();
  }

  btns.forEach(b => b.addEventListener('click', (e) => { e.preventDefault && e.preventDefault(); openModal(); }));
  backdrop && backdrop.addEventListener('click', closeModal);
  closeBtn && closeBtn.addEventListener('click', closeModal);

  zoomIn && zoomIn.addEventListener('click', () => setScale(scale + step));
  zoomOut && zoomOut.addEventListener('click', () => setScale(scale - step));

  window.addEventListener('keydown', (e) => {
    if (!modal.classList.contains('open')) return;
    if (e.key === 'Escape') closeModal();
    if (e.key === '+' || e.key === '=' ) { e.preventDefault(); setScale(scale + step); }
    if (e.key === '-') { e.preventDefault(); setScale(scale - step); }
  });

  if (download) {
    download.setAttribute('href', 'Baylen-CV.pdf');
    download.setAttribute('download', 'Baylen-CV.pdf');
  }
})();

/* Project modal — embedded previews */
(function initProjectModal(){
  const modal = document.getElementById('projectModal');
  const backdrop = document.getElementById('projectBackdrop');
  const closeBtn = document.getElementById('projectClose');
  const frame = document.getElementById('projectFrame');
  const titleEl = document.getElementById('projectModalTitle');
  const tagsEl = document.getElementById('projectModalTags');
  const techEl = document.getElementById('projectModalTech');
  const descEl = document.getElementById('projectModalDesc');
  const featuresEl = document.getElementById('projectModalFeatures');
  const roleEl = document.getElementById('projectModalRole');
  if (!modal) return;

  let prevActive = null;
  let trapHandler = null;

  function openModalFromCard(card, hrefOverride){
    const src = hrefOverride || card.dataset.src || (card.querySelector('.project-btn') && card.querySelector('.project-btn').getAttribute('href')) || 'about:blank';
    const title = card.querySelector('.project-title')?.textContent || card.dataset.title || 'Project';
    const tags = card.querySelector('.project-tags')?.textContent || card.dataset.category || '';
    const tech = card.dataset.tech || '';
    const desc = card.dataset.overview || card.dataset.desc || '';
    const features = card.dataset.features || '';
    const role = card.dataset.role || '';

    // populate
    if (frame) frame.setAttribute('src', src);
    if (titleEl) titleEl.textContent = title;
    if (tagsEl) tagsEl.textContent = tags;
    if (techEl) techEl.textContent = tech;
    if (descEl) descEl.textContent = desc;
    if (roleEl) roleEl.textContent = role ? `Role: ${role}` : '';
    if (featuresEl) {
      featuresEl.innerHTML = '';
      if (features) {
        const list = document.createElement('ul');
        list.style.marginTop = '8px';
        list.style.paddingLeft = '18px';
        features.split('|').forEach(f => {
          const li = document.createElement('li');
          li.textContent = f.trim();
          list.appendChild(li);
        });
        featuresEl.appendChild(list);
      }
    }

    prevActive = document.activeElement;
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    setTimeout(() => {
      const focusable = Array.from(modal.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'))
        .filter(el => el.offsetParent !== null);
      const firstFocusable = focusable[0];
      const lastFocusable = focusable[focusable.length - 1];
      if (firstFocusable) firstFocusable.focus();
      trapHandler = function(e){
        if (e.key !== 'Tab') return;
        if (focusable.length === 0) { e.preventDefault(); return; }
        if (e.shiftKey) {
          if (document.activeElement === firstFocusable) { e.preventDefault(); lastFocusable.focus(); }
        } else {
          if (document.activeElement === lastFocusable) { e.preventDefault(); firstFocusable.focus(); }
        }
      };
      modal.addEventListener('keydown', trapHandler);
    }, 120);
  }

  function closeModal(){
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (trapHandler) modal.removeEventListener('keydown', trapHandler);
    if (frame) frame.setAttribute('src', 'about:blank');
    if (prevActive) prevActive.focus();
  }

  // Attach handlers to cards
  const cards = Array.from(document.querySelectorAll('.project-card'));
  cards.forEach(card => {
    card.addEventListener('click', (e) => {
      // avoid when clicking a link that should be handled separately
      const btn = card.querySelector('.project-btn');
      const href = btn ? btn.getAttribute('href') : null;
      openModalFromCard(card, href === '#' ? card.dataset.src || href : href || card.dataset.src);
    });
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const btn = card.querySelector('.project-btn');
        const href = btn ? btn.getAttribute('href') : null;
        openModalFromCard(card, href === '#' ? card.dataset.src || href : href || card.dataset.src);
      }
    });
    const btn = card.querySelector('.project-btn');
    if (btn) {
      btn.addEventListener('click', (ev) => { ev.preventDefault(); openModalFromCard(card, btn.getAttribute('href')); });
    }
  });

  backdrop && backdrop.addEventListener('click', closeModal);
  closeBtn && closeBtn.addEventListener('click', closeModal);

  window.addEventListener('keydown', (e) => {
    if (!modal.classList.contains('open')) return;
    if (e.key === 'Escape') closeModal();
  });

})();