// Sprylo — light interaction (no framework)
(function () {
  // Mobile drawer
  const drawer = document.getElementById('drawer');
  const toggle = document.querySelector('.nav-toggle');
  const close  = document.querySelector('.drawer-close');

  function setDrawer(open) {
    if (!drawer || !toggle) return;
    drawer.classList.toggle('is-open', open);
    drawer.setAttribute('aria-hidden', String(!open));
    toggle.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  }
  toggle && toggle.addEventListener('click', () => setDrawer(!drawer.classList.contains('is-open')));
  close  && close.addEventListener('click', () => setDrawer(false));
  drawer && drawer.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setDrawer(false)));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawer && drawer.classList.contains('is-open')) setDrawer(false);
  });

  // Category tabs (just visual switch)
  document.querySelectorAll('.tabs').forEach((tablist) => {
    tablist.querySelectorAll('.tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        tablist.querySelectorAll('.tab').forEach((t) => {
          t.classList.remove('is-active');
          t.setAttribute('aria-selected', 'false');
        });
        tab.classList.add('is-active');
        tab.setAttribute('aria-selected', 'true');
      });
    });
  });

  // Shop search
  const shopGrid = document.querySelector('.shop-grid');
  if (shopGrid) {
    const params = new URLSearchParams(window.location.search);
    const query = (params.get('q') || '').trim().toLowerCase();
    const cards = Array.from(shopGrid.querySelectorAll('.product-card'));
    const toolbarCount = document.querySelector('.shop-toolbar .count');

    if (query) {
      let visible = 0;

      cards.forEach((card) => {
        const text = card.textContent.toLowerCase();
        let keywords = '';

        if (/galaxy|samsung|note|s24/.test(text)) keywords += ' smartphone phone mobile samsung android';
        if (/ipad/.test(text)) keywords += ' tablet apple';
        if (/macbook/.test(text)) keywords += ' laptop desktop computer apple';
        if (/canon|eos|dslr/.test(text)) keywords += ' camera photography canon';
        if (/watch/.test(text)) keywords += ' wearable smart watch apple';
        if (/beats|buds/.test(text)) keywords += ' headphones earbuds audio beats';
        if (/homepod/.test(text)) keywords += ' speaker smart home audio apple';
        if (/controller/.test(text)) keywords += ' gaming accessories controller';

        const matches = `${text} ${keywords}`.includes(query);
        card.hidden = !matches;
        if (matches) visible += 1;
      });

      if (toolbarCount) {
        toolbarCount.textContent = `${visible} result${visible === 1 ? '' : 's'} for "${params.get('q').trim()}"`;
      }

      if (!visible) {
        const empty = document.createElement('div');
        empty.className = 'search-empty';
        empty.setAttribute('role', 'status');
        empty.textContent = 'No products matched your search.';
        shopGrid.after(empty);
      }
    }
  }

  // Product gallery thumbnails
  const thumbs = document.querySelectorAll('.gallery-thumbs button');
  const mainImg = document.querySelector('.gallery-main img');
  thumbs.forEach((t) => {
    t.addEventListener('click', () => {
      thumbs.forEach((x) => x.classList.remove('is-active'));
      t.classList.add('is-active');
      const src = t.querySelector('img')?.src;
      if (src && mainImg) mainImg.src = src.replace(/w=\d+/, 'w=900');
    });
  });

  // Share current page link
  const shareButton = document.querySelector('[data-share-link]');
  const shareToast = (() => {
    let toast = document.getElementById('share-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'share-toast';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      document.body.appendChild(toast);
    }
    return toast;
  })();

  function showShareToast(message) {
    shareToast.textContent = message;
    shareToast.classList.add('is-visible');
    clearTimeout(showShareToast.timer);
    showShareToast.timer = setTimeout(() => shareToast.classList.remove('is-visible'), 2200);
  }

  function copyTextFallback(text) {
    const fallback = document.createElement('textarea');
    fallback.value = text;
    document.body.appendChild(fallback);
    fallback.select();
    document.execCommand('copy');
    fallback.remove();
  }

  shareButton && shareButton.addEventListener('click', async () => {
    const currentUrl = `${window.location.origin}${window.location.pathname}${window.location.search}${window.location.hash}`;

    try {
      const response = await fetch(`/share/?url=${encodeURIComponent(currentUrl)}`);
      const data = await response.json();
      const shareUrl = data.share_url || currentUrl;

      if (navigator.share) {
        await navigator.share({
          title: document.title,
          text: 'Here is a temporary link to this Sprylo page.',
          url: shareUrl
        });
        showShareToast('Temporary link shared.');
      } else if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(shareUrl);
        showShareToast('Temporary link copied.');
      } else {
        copyTextFallback(shareUrl);
        showShareToast('Temporary link copied.');
      }
    } catch (error) {
      if (error && error.name === 'AbortError') return;
      copyTextFallback(currentUrl);
      showShareToast('Link copied to clipboard.');
    }
  });

  // Qty +/- buttons
  document.querySelectorAll('.qty').forEach((q) => {
    const input = q.querySelector('input');
    const minus = q.querySelector('[data-act="-"]');
    const plus  = q.querySelector('[data-act="+"]');
    minus && minus.addEventListener('click', () => { input.value = Math.max(1, parseInt(input.value || 1) - 1); });
    plus  && plus.addEventListener('click', () => { input.value = parseInt(input.value || 1) + 1; });
  });

  // Color swatches & option pills (visual switch)
  document.querySelectorAll('.color-swatches, .option-pills').forEach((group) => {
    group.querySelectorAll('button').forEach((b) => {
      b.addEventListener('click', () => {
        group.querySelectorAll('button').forEach((x) => x.classList.remove('is-active'));
        b.classList.add('is-active');
      });
    });
  });
})();
