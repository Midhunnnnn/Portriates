// Main Client-Side Scripts - Midhun Pencil Portraits

document.addEventListener('DOMContentLoaded', () => {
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

  // Active Navbar Link Tracking (handles /, /#gallery, /#pricing, /#process, /#about)
  if (navMenu && window.location.pathname === '/') {
    const navLinks = Array.from(navMenu.querySelectorAll('.nav-link'));
    const sectionIds = ['gallery', 'pricing', 'process', 'about'];
    let clickLockUntil = 0;

    const setActiveNav = (targetHref) => {
      navLinks.forEach((link) => {
        const href = link.getAttribute('href');
        link.classList.toggle('active', href === targetHref);
      });
    };

    const updateActiveFromHash = () => {
      const hash = window.location.hash;
      if (hash && sectionIds.includes(hash.slice(1))) {
        setActiveNav(`/${hash}`);
      } else {
        setActiveNav('/');
      }
    };

    updateActiveFromHash();

    navLinks.forEach((link) => {
      link.addEventListener('click', () => {
        const href = link.getAttribute('href');
        if (href === '/' || (href && href.startsWith('/#'))) {
          clickLockUntil = Date.now() + 750;
          setActiveNav(href);
        }
      });
    });

    window.addEventListener('hashchange', () => {
      clickLockUntil = Date.now() + 750;
      updateActiveFromHash();
    });

    let scrollTicking = false;
    window.addEventListener('scroll', () => {
      if (Date.now() < clickLockUntil || scrollTicking) return;
      scrollTicking = true;
      window.requestAnimationFrame(() => {
        scrollTicking = false;
        const headerOffset = 140;
        let currentHref = '/';

        const nearBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40;
        if (nearBottom && document.getElementById('about')) {
          currentHref = '/#about';
        } else {
          for (const id of sectionIds) {
            const el = document.getElementById(id);
            if (el && el.getBoundingClientRect().top <= headerOffset) {
              currentHref = `/#${id}`;
            }
          }
        }
        setActiveNav(currentHref);
      });
    }, { passive: true });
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
