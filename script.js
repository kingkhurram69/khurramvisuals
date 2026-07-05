/* ===================== 3D TILT CARDS (Software section) ===================== */
(function () {
  const cards = document.querySelectorAll('.tilt-card');
  if (!cards.length) return;

  const MAX_TILT = 10; // degrees
  const isTouch = window.matchMedia('(hover: none)').matches;
  if (isTouch) return; // skip tilt math on touch devices, keep it simple/fast

  cards.forEach((card) => {
    let rafId = null;
    let targetX = 0, targetY = 0, currentX = 0, currentY = 0;

    function loop() {
      currentX += (targetX - currentX) * 0.12;
      currentY += (targetY - currentY) * 0.12;
      card.style.transform = `rotateX(${currentY}deg) rotateY(${currentX}deg) translateZ(0)`;
      if (Math.abs(targetX - currentX) > 0.01 || Math.abs(targetY - currentY) > 0.01) {
        rafId = requestAnimationFrame(loop);
      } else {
        rafId = null;
      }
    }

    function kick() {
      if (!rafId) rafId = requestAnimationFrame(loop);
    }

    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;   // 0 -> 1
      const py = (e.clientY - rect.top) / rect.height;   // 0 -> 1

      targetX = (px - 0.5) * 2 * MAX_TILT;        // rotateY
      targetY = -(py - 0.5) * 2 * MAX_TILT;       // rotateX

      card.style.setProperty('--mx', `${px * 100}%`);
      card.style.setProperty('--my', `${py * 100}%`);
      kick();
    });

    card.addEventListener('mouseleave', () => {
      targetX = 0;
      targetY = 0;
      kick();
    });
  });
})();

/* ===================== SCROLL REVEAL ===================== */
const revealTargets = document.querySelectorAll('.wood-panel, .contact-card, .portfolio-cat');

const io = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'translateY(0)';
      io.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });

function armReveal(el){
  el.style.opacity = '0';
  el.style.transform = 'translateY(16px)';
  el.style.transition = 'opacity .4s ease, transform .4s ease';
  io.observe(el);
}
revealTargets.forEach(armReveal);

/* ===================== SMOOTH ANCHOR SCROLL ===================== */
document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener('click', (e) => {
    const id = link.getAttribute('href');
    if (id.length > 1) {
      const target = document.querySelector(id);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  });
});

/* ===================== PORTFOLIO — CATEGORIES + SUB-CATEGORIES ===================== */
(function () {
  const data = typeof PORTFOLIO_DATA !== 'undefined' ? PORTFOLIO_DATA : {};
  const categoriesEl = document.getElementById('portfolioCategories');
  if (!categoriesEl) return;

  const ASSET_BASE = 'assets/portfolio/';
  let currentImages = []; // {src, alt} for lightbox nav

  function totalImagesInCat(catSlug) {
    return Object.values(data[catSlug].subs).reduce((n, s) => n + s.images.length, 0);
  }

  function sampleSubImages(catSlug, subSlug, n) {
    const sub = data[catSlug].subs[subSlug];
    return sub.images.slice(0, n).map((f) => `${ASSET_BASE}${catSlug}/${subSlug}/${f}`);
  }

  function renderCategories() {
    categoriesEl.innerHTML = '';

    Object.keys(data).forEach((catSlug) => {
      const cat = data[catSlug];
      const block = document.createElement('div');
      block.className = 'portfolio-cat';
      block.innerHTML = `
        <div class="portfolio-cat__head">
          <span class="portfolio-cat__icon">${cat.icon || '📁'}</span>
          <div class="portfolio-cat__heading">
            <h3 class="portfolio-cat__name">${cat.label}</h3>
            <span class="portfolio-cat__meta">${Object.keys(cat.subs).length} collections · ${totalImagesInCat(catSlug)} designs</span>
          </div>
        </div>
        <div class="portfolio-cat__subs"></div>
      `;

      const subsEl = block.querySelector('.portfolio-cat__subs');
      Object.keys(cat.subs).forEach((subSlug) => {
        const sub = cat.subs[subSlug];
        const cover = sampleSubImages(catSlug, subSlug, 1)[0];
        const tile = document.createElement('button');
        tile.className = 'sub-tile';
        tile.innerHTML = `
          <div class="sub-tile__cover">
            ${cover ? `<img src="${cover}" alt="${sub.label} preview" loading="lazy">` : ''}
          </div>
          <div class="sub-tile__body">
            <span class="sub-tile__name">${sub.label}</span>
            <span class="sub-tile__meta">${sub.images.length} designs</span>
          </div>
        `;
        tile.addEventListener('click', () => openGallery(catSlug, subSlug));
        subsEl.appendChild(tile);
        armReveal(tile);
      });

      categoriesEl.appendChild(block);
      armReveal(block);
    });
  }

  renderCategories();

  /* ===================== GALLERY MODAL (glass effect) ===================== */
  const galleryModal = document.getElementById('galleryModal');
  const galleryGrid = document.getElementById('galleryGrid');
  const galleryCat = document.getElementById('galleryCat');
  const galleryTitle = document.getElementById('galleryTitle');
  const galleryClose = document.getElementById('galleryClose');
  const galleryBackdrop = document.getElementById('galleryBackdrop');

  function openGallery(catSlug, subSlug) {
    const cat = data[catSlug];
    const sub = cat.subs[subSlug];
    const basePath = `${ASSET_BASE}${catSlug}/${subSlug}/`;

    currentImages = sub.images.map((fname) => ({
      src: basePath + fname,
      alt: `${cat.label} — ${sub.label}`
    }));

    galleryCat.textContent = cat.label;
    galleryTitle.textContent = sub.label;
    galleryGrid.innerHTML = '';

    currentImages.forEach((img, idx) => {
      const tile = document.createElement('button');
      tile.className = 'image-tile';
      tile.innerHTML = `<img src="${img.src}" alt="${img.alt}" loading="lazy">`;
      tile.addEventListener('click', () => openLightbox(idx));
      galleryGrid.appendChild(tile);
    });

    galleryModal.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeGallery() {
    galleryModal.hidden = true;
    if (lightbox.hidden) document.body.style.overflow = '';
  }

  galleryClose.addEventListener('click', closeGallery);
  galleryBackdrop.addEventListener('click', closeGallery);
  document.addEventListener('keydown', (e) => {
    if (galleryModal.hidden) return;
    if (e.key === 'Escape' && lightbox.hidden) closeGallery();
  });

  /* ===================== LIGHTBOX ===================== */
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');
  let lightboxIndex = 0;

  function openLightbox(idx) {
    if (!currentImages.length) return;
    lightboxIndex = idx;
    updateLightbox();
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
  }
  function closeLightbox() {
    lightbox.hidden = true;
    document.body.style.overflow = '';
  }
  function updateLightbox() {
    const img = currentImages[lightboxIndex];
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
    lightboxCaption.textContent = `${img.alt} — ${lightboxIndex + 1} / ${currentImages.length}`;
  }
  function showPrev() {
    lightboxIndex = (lightboxIndex - 1 + currentImages.length) % currentImages.length;
    updateLightbox();
  }
  function showNext() {
    lightboxIndex = (lightboxIndex + 1) % currentImages.length;
    updateLightbox();
  }

  lightboxClose.addEventListener('click', closeLightbox);
  lightboxPrev.addEventListener('click', showPrev);
  lightboxNext.addEventListener('click', showNext);
  lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });
  document.addEventListener('keydown', (e) => {
    if (lightbox.hidden) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') showPrev();
    if (e.key === 'ArrowRight') showNext();
  });
})();
