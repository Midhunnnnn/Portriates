// Main Client-Side Scripts - Midhun Pencil Portraits

// On page refresh from anywhere, scroll to the bottom of the page
(function () {
  const navEntries = performance.getEntriesByType && performance.getEntriesByType('navigation');
  const isReload =
    (navEntries && navEntries[0] && navEntries[0].type === 'reload') ||
    (performance.navigation && performance.navigation.type === 1);

  if (isReload) {
    if ('scrollRestoration' in history) {
      history.scrollRestoration = 'manual';
    }
    window.addEventListener('load', () => {
      window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'auto' });
    });
  }
})();

document.addEventListener('DOMContentLoaded', () => {
  // Light / Dark Mode Toggle
  const themeToggleBtn = document.getElementById('themeToggleBtn');
  const themeToggleIcon = document.getElementById('themeToggleIcon');

  const syncThemeToggleUi = (isLight) => {
    if (!themeToggleBtn || !themeToggleIcon) return;
    themeToggleIcon.className = isLight ? 'fa-solid fa-moon' : 'fa-solid fa-sun';
    themeToggleBtn.setAttribute('title', isLight ? 'Switch to Dark Mode' : 'Switch to Light Mode');
    themeToggleBtn.setAttribute('aria-pressed', String(isLight));
  };

  syncThemeToggleUi(document.documentElement.getAttribute('data-theme') === 'light');

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      const currentlyLight = document.documentElement.getAttribute('data-theme') === 'light';
      const nextLight = !currentlyLight;
      if (nextLight) {
        document.documentElement.setAttribute('data-theme', 'light');
      } else {
        document.documentElement.setAttribute('data-theme', 'dark');
      }
      try {
        localStorage.setItem('studio_theme', nextLight ? 'light' : 'dark');
      } catch (e) {}
      syncThemeToggleUi(nextLight);
    });
  }

  // Mobile Navigation Toggle
  const mobileBtn = document.getElementById('mobileMenuBtn');
  const navMenu = document.getElementById('navMenu');

  if (mobileBtn && navMenu) {
    mobileBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      navMenu.classList.toggle('show');
    });

    // Close mobile menu on link click
    navMenu.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('show');
      });
    });

    // Close when clicking outside
    document.addEventListener('click', (e) => {
      if (!navMenu.contains(e.target) && !mobileBtn.contains(e.target)) {
        navMenu.classList.remove('show');
      }
    });
  }

  // User Dropdown Toggle
  const userToggle = document.getElementById('userMenuToggle');
  const userDropdown = document.getElementById('userDropdownMenu');

  if (userToggle && userDropdown) {
    userToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      userDropdown.classList.toggle('show');
    });

    document.addEventListener('click', (e) => {
      if (!userDropdown.contains(e.target) && !userToggle.contains(e.target)) {
        userDropdown.classList.remove('show');
      }
    });
  }

  // Smooth Sliding Navbar Indicator (including smooth cross-page glide)
  if (navMenu) {
    const navLinks = Array.from(navMenu.querySelectorAll('.nav-link'));
    const navIndicator = document.getElementById('navIndicator');

    const moveIndicatorTo = (linkEl, instant = false) => {
      if (!navIndicator || !linkEl || window.innerWidth <= 1024) {
        if (navIndicator) navIndicator.style.opacity = '0';
        return;
      }
      if (instant) {
        navIndicator.style.transition = 'none';
      }
      navIndicator.style.width = `${linkEl.offsetWidth}px`;
      navIndicator.style.transform = `translate3d(${linkEl.offsetLeft}px, 0, 0)`;
      navIndicator.style.opacity = '1';
      if (instant) {
        navIndicator.getBoundingClientRect();
        navIndicator.style.transition = '';
      }
    };

    const syncIndicatorToActive = () => {
      const activeEl = navMenu.querySelector('.nav-link.active');
      if (activeEl) {
        moveIndicatorTo(activeEl);
      } else if (navIndicator) {
        navIndicator.style.opacity = '0';
      }
    };

    // Initialize from previous page's indicator position so navigation glides smoothly
    const activeElOnLoad = navMenu.querySelector('.nav-link.active');
    if (navIndicator && activeElOnLoad && window.innerWidth > 1024) {
      let prevPos = null;
      try {
        const raw = sessionStorage.getItem('prevNavIndicator');
        if (raw) {
          prevPos = JSON.parse(raw);
          sessionStorage.removeItem('prevNavIndicator');
        }
      } catch (e) {}

      if (prevPos && typeof prevPos.left === 'number' && typeof prevPos.width === 'number') {
        navIndicator.style.transition = 'none';
        navIndicator.style.width = `${prevPos.width}px`;
        navIndicator.style.transform = `translate3d(${prevPos.left}px, 0, 0)`;
        navIndicator.style.opacity = '1';
        navIndicator.getBoundingClientRect();
        navIndicator.style.transition = '';
        window.requestAnimationFrame(() => moveIndicatorTo(activeElOnLoad));
      } else {
        moveIndicatorTo(activeElOnLoad, true);
      }
    }

    // Hover preview glide, prefetch target page on hover, & save position on click
    const prefetched = new Set();
    navLinks.forEach((link) => {
      link.addEventListener('mouseenter', () => {
        moveIndicatorTo(link);
        const href = link.getAttribute('href');
        if (href && href.startsWith('/') && !prefetched.has(href)) {
          prefetched.add(href);
          const pf = document.createElement('link');
          pf.rel = 'prefetch';
          pf.href = href;
          document.head.appendChild(pf);
        }
      });
      link.addEventListener('click', () => {
        const currentActive = navMenu.querySelector('.nav-link.active') || link;
        try {
          sessionStorage.setItem(
            'prevNavIndicator',
            JSON.stringify({ left: currentActive.offsetLeft, width: currentActive.offsetWidth })
          );
        } catch (e) {}
      });
    });
    navMenu.addEventListener('mouseleave', syncIndicatorToActive);
    window.addEventListener('resize', syncIndicatorToActive);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(syncIndicatorToActive);
    }
  }

  // Close modal when clicking backdrop or close button
  const modal = document.getElementById('artworkModal');
  const modalClose = document.getElementById('modalCloseBtn');

  if (modal) {
    if (modalClose) {
      modalClose.addEventListener('click', () => {
        modal.classList.remove('show');
      });
    }

    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.classList.remove('show');
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('show')) {
        modal.classList.remove('show');
      }
    });
  }
});

// Open Artwork Quick View Modal
async function openArtworkModal(artworkId) {
  const modal = document.getElementById('artworkModal');
  const content = document.getElementById('modalContent');
  if (!modal || !content) return;

  content.innerHTML = '<div style="padding: 40px; text-align: center;"><i class="fa-solid fa-spinner fa-spin" style="font-size: 28px; color: #c6a45c;"></i><p style="margin-top: 10px;">Loading artwork details...</p></div>';
  modal.classList.add('show');

  try {
    const res = await fetch(`/api/artwork/${artworkId}`);
    const data = await res.json();

    if (data.success && data.artwork) {
      const art = data.artwork;
      content.innerHTML = `
        <div class="modal-artwork-layout">
          <img src="${art.image_url}" alt="${art.title}" class="modal-art-image">
          <div class="modal-art-details">
            <span class="section-tag">${art.category}</span>
            <h2 style="font-size: 24px; margin-bottom: 8px; color: #ffffff;">${art.title}</h2>
            <div style="font-size: 13px; color: #94a3b8; margin-bottom: 16px;">
              <p style="margin-bottom: 4px;"><i class="fa-solid fa-pencil" style="color: #c6a45c;"></i> Medium: <strong>${art.medium}</strong></p>
              <p><i class="fa-solid fa-ruler-combined" style="color: #c6a45c;"></i> Dimension: <strong>${art.size}</strong></p>
            </div>
            <p style="font-size: 14px; color: #cbd5e1; line-height: 1.6; margin-bottom: 24px;">${art.description || 'Authentic handcrafted pencil sketch drawn with professional graphite and charcoal on heavy archival board.'}</p>
            <div style="margin-top: auto; padding-top: 16px; border-top: 1px solid #272f3d; display: flex; align-items: center; justify-content: space-between;">
              <div>
                <small style="display: block; font-size: 11px; color: #64748b;">Commission starting at</small>
                <span style="font-size: 24px; font-weight: 800; color: #c6a45c;">₹${Number(art.price).toLocaleString('en-IN')}</span>
              </div>
              <a href="/orders/give-order?medium=${encodeURIComponent(art.medium)}&size=${encodeURIComponent(art.size)}" class="btn btn-gold btn-sm">
                <i class="fa-solid fa-paintbrush"></i> Commission This
              </a>
            </div>
          </div>
        </div>
      `;
    } else {
      content.innerHTML = '<div style="padding: 30px; text-align: center;"><p>Could not load artwork details.</p></div>';
    }
  } catch (err) {
    content.innerHTML = `<div style="padding: 30px; text-align: center;"><p>Error: ${err.message}</p></div>`;
  }
}
