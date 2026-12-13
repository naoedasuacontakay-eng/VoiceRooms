(() => {
  'use strict';
  const config = window.VR_ADS;
  const slot = document.getElementById('sponsorSlot');
  if (!slot || config?.enabled !== true) return;
  const s = config.sponsor;
  if (!s || typeof s.name !== 'string' || !s.name.trim() || typeof s.description !== 'string') return;
  let url;
  try { url = new URL(s.url); } catch { return; }
  if (url.protocol !== 'https:' || url.username || url.password) return;
  const title = document.getElementById('sponsorName');
  const description = document.getElementById('sponsorDescription');
  const link = document.getElementById('sponsorLink');
  title.textContent = s.name.trim().slice(0, 100);
  description.textContent = s.description.trim().slice(0, 300);
  link.href = url.href;
  document.getElementById('sponsorLabel').textContent = 'Publicidade · Patrocinado';
  link.hidden = false;
})();
