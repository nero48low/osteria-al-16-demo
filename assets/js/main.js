(() => {
  const cfgCandidates = [
    new URL('config.json', window.location.href),
    new URL('../config.json', window.location.href)
  ];
  const modal = document.getElementById('paywall-modal');
  const paymentLink = document.getElementById('paywall-payment-link');
  const contactLink = document.getElementById('paywall-contact-link');
  const contactText = document.getElementById('paywall-contact-text');
  const body = document.body;
  let lastFocus = null;

  async function loadConfig() {
    for (const cfgUrl of cfgCandidates) {
      try {
        const res = await fetch(cfgUrl, { cache: 'no-store' });
        if (!res.ok) continue;
        const cfg = await res.json();
        document.querySelectorAll('[data-config]').forEach((el) => {
          const key = el.getAttribute('data-config');
          if (cfg[key]) el.textContent = cfg[key];
        });
        document.querySelectorAll('[data-config-href]').forEach((el) => {
          const key = el.getAttribute('data-config-href');
          if (cfg[key]) el.setAttribute('href', cfg[key]);
        });
        if (cfg.payment_link && paymentLink) paymentLink.href = cfg.payment_link;
        if (cfg.payment_label && paymentLink) paymentLink.textContent = cfg.payment_label;
        if (cfg.contact_cta && contactText) contactText.textContent = cfg.contact_cta;
        if (cfg.contact_cta && contactLink) {
          if (cfg.contact_cta.toLowerCase().includes('whatsapp')) contactLink.href = cfg.whatsapp_business || cfg.payment_link;
          else if (cfg.contact_cta.includes('@')) contactLink.href = 'mailto:' + cfg.contact_cta.replace(/^email:\s*/i,'').trim();
        }
        const banner = document.querySelector('[data-config="preview_banner"]');
        if (banner && cfg.preview_banner) banner.textContent = cfg.preview_banner;
        const gc = document.querySelector('script[data-goatcounter]');
        if (gc && cfg.goatcounter_url) gc.setAttribute('data-goatcounter', cfg.goatcounter_url);
        return;
      } catch (e) { /* try next */ }
    }
  }

  function openModal(feature) {
    if (!modal) return;
    lastFocus = document.activeElement;
    modal.setAttribute('aria-hidden', 'false');
    body.style.overflow = 'hidden';
    const close = modal.querySelector('.js-close-paywall');
    if (close) close.focus();
    if (window.goatcounter && typeof window.goatcounter.count === 'function') {
      window.goatcounter.count({ path: 'blocked-' + (feature || 'feature'), title: 'Blocked: ' + (feature || 'feature'), event: true });
    }
  }
  function closeModal() {
    if (!modal) return;
    modal.setAttribute('aria-hidden', 'true');
    body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  document.addEventListener('click', (e) => {
    const opener = e.target.closest('.js-open-paywall');
    if (opener) {
      e.preventDefault();
      openModal(opener.getAttribute('data-feature') || 'feature');
      return;
    }
    if (e.target.closest('.js-close-paywall')) {
      e.preventDefault();
      closeModal();
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal && modal.getAttribute('aria-hidden') === 'false') closeModal();
  });

  loadConfig();
})();
