#!/usr/bin/env node
/* Zero-dependency static site builder for the CMS-backed corporate portal.
   Reads template.html + content/ and outputs dist/ ready for Netlify / Cloudflare Pages. */
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const DIST = path.join(ROOT, 'dist');

function read(p) { return fs.readFileSync(path.join(ROOT, p), 'utf8'); }
function readJson(p) { return JSON.parse(read(p)); }
function e(v) {
  return String(v == null ? '' : v)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
function jsonScript(obj) {
  return JSON.stringify(obj).replace(/</g, '\\u003c');
}
function sortByOrder(arr) {
  return arr.sort((a, b) => Number(a.sort_order || 99) - Number(b.sort_order || 99));
}
function loadFolder(rel, ext) {
  const dir = path.join(ROOT, rel);
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter(f => f.endsWith(ext)).map(f => {
    const txt = fs.readFileSync(path.join(dir, f), 'utf8');
    return ext === '.json' ? JSON.parse(txt) : parseMarkdown(txt);
  });
}
function parseMarkdown(txt) {
  const m = txt.match(/^---\s*\n([\s\S]*?)\n---\s*\n?([\s\S]*)$/);
  if (!m) return { body: txt };
  const fm = {};
  m[1].split(/\r?\n/).forEach(line => {
    const i = line.indexOf(':');
    if (i < 0) return;
    const k = line.slice(0, i).trim();
    let v = line.slice(i + 1).trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
    fm[k] = v;
  });
  fm.body = m[2].trim();
  return fm;
}
function formatDate(iso) {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const parts = String(iso || '').split('-');
  if (parts.length !== 3) return String(iso || '');
  return `${Number(parts[2])} ${months[Number(parts[1]) - 1] || ''} ${parts[0]}`;
}
function replaceBlock(html, name, content) {
  const open = `<!-- BLOCK:${name} -->`;
  const close = `<!-- /BLOCK:${name} -->`;
  if (html.includes(open) && html.includes(close)) {
    const start = html.indexOf(open);
    const end = html.indexOf(close, start);
    return html.slice(0, start) + content + html.slice(end + close.length);
  }
  return html.split(open).join(content);
}

const ICONS = {
  cube: '<svg viewBox="0 0 24 24"><path d="M12 2l9 5v10l-9 5-9-5V7z"/><path d="M12 12l9-5M12 12L3 7M12 12v10"/></svg>',
  layers: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M9 9v11"/></svg>',
  box: '<svg viewBox="0 0 24 24"><path d="M4 7h16v13H4zM9 7V4h6v3M4 13h16"/></svg>',
  shield: '<svg viewBox="0 0 24 24"><path d="M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7z"/><path d="M9 12l2 2 4-4"/></svg>',
  truck: '<svg viewBox="0 0 24 24"><path d="M3 7h11v10H3zM14 10h4l3 3v4h-7z"/><circle cx="7" cy="18" r="2"/><circle cx="18" cy="18" r="2"/></svg>',
  globe: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/></svg>'
};

const SOCIALS = [
  { key: 'yt', field: 'youtube_url', name: 'YouTube', short: 'YT', descKey: 'socYt', desc: 'Factory tours & product videos', cls: 'soc-yt',
    icon: '<svg viewBox="0 0 24 24"><path d="M21.6 7.2a2.8 2.8 0 0 0-2-2C17.9 4.7 12 4.7 12 4.7s-5.9 0-7.6.5a2.8 2.8 0 0 0-2 2A29 29 0 0 0 2 12a29 29 0 0 0 .4 4.8 2.8 2.8 0 0 0 2 2c1.7.5 7.6.5 7.6.5s5.9 0 7.6-.5a2.8 2.8 0 0 0 2-2A29 29 0 0 0 22 12a29 29 0 0 0-.4-4.8zM10 15.2V8.8l5.2 3.2z"/></svg>' },
  { key: 'fb', field: 'facebook_url', name: 'Facebook', short: 'FB', descKey: 'socFb', desc: 'Company page & updates', cls: 'soc-fb',
    icon: '<svg viewBox="0 0 24 24"><path d="M14 9h3V6h-3c-2.2 0-4 1.8-4 4v2H7v3h3v6h3v-6h3l1-3h-4v-2c0-.6.4-1 1-1z"/></svg>' },
  { key: 'msg', field: 'messenger_url', name: 'Messenger', short: 'MSG', descKey: 'socMsg', desc: 'Chat live with our sales team', cls: 'soc-msg',
    icon: '<svg viewBox="0 0 24 24"><path d="M12 2C6.5 2 2 6.2 2 11.4c0 2.9 1.4 5.5 3.7 7.2V22l3.2-1.8c1 .3 2 .4 3.1.4 5.5 0 10-4.2 10-9.2S17.5 2 12 2zm1 12.3-2.6-2.7-5 2.7 5.5-5.8 2.6 2.7 5-2.7-5.5 5.8z"/></svg>' },
  { key: 'ig', field: 'instagram_url', name: 'Instagram', short: 'IG', descKey: 'socIg', desc: 'Behind the scenes & gallery', cls: 'soc-ig',
    icon: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1"/></svg>' },
  { key: 'li', field: 'linkedin_url', name: 'LinkedIn', short: 'IN', descKey: 'socLi', desc: 'Corporate news & partnerships', cls: 'soc-li',
    icon: '<svg viewBox="0 0 24 24"><path d="M6.5 8.5v10M6.5 5v.01M10 18.5v-10h3.4v1.4c.6-1 1.7-1.6 3-1.6 2.4 0 3.6 1.5 3.6 4.2v6"/></svg>' }
];

function main() {
  const site = readJson('content/site.json');
  const products = sortByOrder(loadFolder('content/products', '.json'));
  const gallery = sortByOrder(loadFolder('content/gallery', '.json'));
  const posts = loadFolder('content/posts', '.md').sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 3);
  const zh = site.zh_overrides || {};

  let html = read('template.html');

  // Simple scalar placeholders
  const scalars = {
    meta_title: site.meta_title, meta_description: site.meta_description, canonical: site.canonical,
    company_name: site.company_name, brand_sub: site.brand_sub,
    hero_eyebrow: site.hero_eyebrow, hero_title: site.hero_title, hero_desc: site.hero_desc,
    hero_cta1: site.hero_cta1, hero_cta2: site.hero_cta2,
    stat1_num: site.stat1_num, stat1_label: site.stat1_label,
    stat2_num: site.stat2_num, stat2_label: site.stat2_label,
    stat3_num: site.stat3_num, stat3_label: site.stat3_label,
    trust_label: site.trust_label, about_eyebrow: site.about_eyebrow,
    about_title: site.about_title, about_p1: site.about_p1, about_p2: site.about_p2,
    about_badge_num: site.about_badge_num, about_badge_txt: site.about_badge_txt,
    video_label: site.video_label || '', youtube_id: site.youtube_id || '',
    contact_email: site.contact_email, contact_phone: site.contact_phone,
    contact_phone_href: site.contact_phone_href, whatsapp_number: site.whatsapp_number,
    address: site.address, business_hours: site.business_hours,
    messenger_url: site.messenger_url || '',
    footer_desc: site.footer_desc
  };
  Object.keys(scalars).forEach(k => {
    html = html.split('{{' + k + '}}').join(e(scalars[k]));
  });

  const enI18n = {
    brandSub: site.brand_sub, heroEyebrow: site.hero_eyebrow, heroTitle: site.hero_title,
    heroDesc: site.hero_desc, heroCta1: site.hero_cta1, heroCta2: site.hero_cta2,
    stat1: site.stat1_label, stat2: site.stat2_label, stat3: site.stat3_label,
    trustLabel: site.trust_label, aboutEyebrow: site.about_eyebrow, aboutTitle: site.about_title,
    aboutP1: site.about_p1, aboutP2: site.about_p2,
    aboutBadgeNum: site.about_badge_num, aboutBadgeTxt: site.about_badge_txt,
    videoLabel: site.video_label || '', footDesc: site.footer_desc,
    ci4v: site.address, ciHoursV: site.business_hours, cmsCompany: site.company_name,
    chatHello: `Hi! Welcome to ${site.company_name}. Need a quotation or have a question? Leave a message and our team will get back to you.`
  };
  const zhI18n = {};
  const zhMap = {
    company_name: 'cmsCompany', hero_title: 'heroTitle', hero_desc: 'heroDesc',
    about_title: 'aboutTitle', about_p1: 'aboutP1', about_p2: 'aboutP2',
    footer_desc: 'footDesc', address: 'ci4v', business_hours: 'ciHoursV',
    stat1_label: 'stat1', stat2_label: 'stat2', stat3_label: 'stat3',
    about_badge_num: 'aboutBadgeNum', about_badge_txt: 'aboutBadgeTxt'
  };
  Object.keys(zhMap).forEach(k => { if (zh[k]) zhI18n[zhMap[k]] = zh[k]; });

  // Certifications
  html = replaceBlock(html, 'CERTS', (site.certifications || []).map(c => `<span>${e(c)}</span>`).join(''));

  // About art + points (supports two or more stacked photos, or a single image)
  const aboutPhotos = (site.about_images || []).map(item => typeof item === 'string' ? item : (item && item.image)).filter(Boolean);
  const aboutArt = aboutPhotos.length
    ? (aboutPhotos.length === 1
        ? `<div class="art-panel"><img src="${e(aboutPhotos[0])}" alt="${e(site.company_name)} facility" loading="lazy"></div>`
        : `<div class="art-panel art-panel-photos"><div class="about-photos">${aboutPhotos.map((src, i) =>
            `<img src="${e(src)}" alt="${e(site.company_name)} workshop photo ${i + 1}" loading="lazy">`).join('')}</div></div>`)
    : (site.about_image
        ? `<div class="art-panel"><img src="${e(site.about_image)}" alt="${e(site.company_name)} facility" loading="lazy"></div>`
        : `<div class="art-panel">${read('assets/about-art.svg')}</div>`);
  html = replaceBlock(html, 'ABOUT_ART', aboutArt);
  html = replaceBlock(html, 'ABOUT_POINTS', (site.about_points || []).map((p, i) => {
    const key = 'aboutLi' + (i + 1);
    enI18n[key] = p;
    if (zh['about_points'] && zh['about_points'][i]) zhI18n[key] = zh['about_points'][i];
    return `<li data-i18n="${key}">${e(p)}</li>`;
  }).join(''));

  // Products
  html = replaceBlock(html, 'PRODUCTS', products.map((p, i) => {
    const tk = 'p' + (i + 1) + 't', dk = 'p' + (i + 1) + 'd';
    enI18n[tk] = p.title; enI18n[dk] = p.description;
    if (p.title_zh) zhI18n[tk] = p.title_zh;
    if (p.description_zh) zhI18n[dk] = p.description_zh;
    const visual = p.image
      ? `<img class="card-img" src="${e(p.image)}" alt="${e(p.title)}" loading="lazy">`
      : `<div class="card-icon" aria-hidden="true">${ICONS[p.icon] || ICONS.cube}</div>`;
    return `<article class="card">${visual}<h3 data-i18n="${tk}">${e(p.title)}</h3><p data-i18n="${dk}">${e(p.description)}</p><a href="#contact" class="card-link" data-inquiry="${e(p.inquiry_topic || p.title)}" data-i18n="inquire">Request details →</a></article>`;
  }).join(''));

  // Media visual: two stacked video cards (factory + product), lazy-loaded on click
  const videoList = (Array.isArray(site.videos) && site.videos.length)
    ? site.videos
    : (site.youtube_id
        ? [{ title: site.video_label, title_zh: '观看工厂与实力介绍视频', desc: '', desc_zh: '', poster: '', src: '', youtube_id: site.youtube_id }]
        : []);
  const mediaVisual = `<div class="video-stack">${videoList.map((v, i) => {
    const tk = 'vid' + (i + 1) + 't', dk = 'vid' + (i + 1) + 'd';
    enI18n[tk] = v.title || 'Company video';
    zhI18n[tk] = v.title_zh || v.title || '企业视频';
    if (v.desc) { enI18n[dk] = v.desc; zhI18n[dk] = v.desc_zh || v.desc; }
    const src = String(v.src || '').replace(/^\//, '');
    const yt = String(v.youtube_id || '').trim();
    const poster = String(v.poster || '').replace(/^\//, '');
    const pending = !src && !yt;
    const contact = site.messenger_url || site.facebook_url || '#contact';
    return `<div class="video-card${pending ? ' is-pending' : ''}" role="button" tabindex="0" aria-label="${e(v.title || 'Company video')}" data-src="${e(src)}" data-yt="${e(yt)}" data-contact="${e(contact)}">
      ${poster ? `<img class="video-poster" src="${e(poster)}" alt="${e(v.title || 'Video cover')}" loading="lazy">` : '<div class="video-poster video-poster-empty"></div>'}
      <div class="video-play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></div>
      <div class="video-caption"><strong data-i18n="${tk}">${e(v.title || 'Company video')}</strong>${v.desc ? `<p data-i18n="${dk}">${e(v.desc)}</p>` : ''}${pending ? '<small data-i18n="vidPending">Video coming soon · click to request a copy</small>' : ''}</div>
    </div>`;
  }).join('')}</div>`;
  zhI18n.vidPending = '视频准备中 · 点击联系索取';
  html = replaceBlock(html, 'MEDIA_VISUAL', mediaVisual);

  // Social cards / mini / footer
  const activeSocials = SOCIALS.filter(s => site[s.field]);
  html = replaceBlock(html, 'SOCIAL_CARDS', activeSocials.map(s =>
    `<a class="social-card" href="${e(site[s.field])}" target="_blank" rel="noopener noreferrer"><span class="soc-icon ${s.cls}">${s.icon}</span><span><strong>${s.name}</strong><small data-i18n="${s.descKey}">${s.desc}</small></span><span class="soc-arrow">↗</span></a>`
  ).join(''));
  html = replaceBlock(html, 'MINI_SOCIALS', activeSocials.map(s =>
    `<a href="${e(site[s.field])}" target="_blank" rel="noopener noreferrer" aria-label="${s.name}">${s.short}</a>`
  ).join(''));
  html = replaceBlock(html, 'FOOTER_SOCIALS', activeSocials.map(s =>
    `<a href="${e(site[s.field])}" target="_blank" rel="noopener noreferrer" aria-label="${s.name}">${s.short}</a>`
  ).join(''));
  html = replaceBlock(html, 'FOOTER_PRODUCTS', products.slice(0, 4).map((p, i) =>
    `<a href="#products" data-inquiry="${e(p.inquiry_topic || p.title)}" data-i18n="p${i + 1}t">${e(p.title)}</a>`
  ).join(''));

  // Gallery
  html = replaceBlock(html, 'GALLERY', gallery.map((g, i) => {
    const tk = 'g' + (i + 1) + 't', dk = 'g' + (i + 1) + 'd';
    enI18n[tk] = g.title; enI18n[dk] = g.caption || '';
    if (g.title_zh) zhI18n[tk] = g.title_zh;
    if (g.caption_zh) zhI18n[dk] = g.caption_zh;
    const media = g.image
      ? `<img src="${e(g.image)}" alt="${e(g.title)}" loading="lazy"${g.fit === 'contain' ? ' class="contain"' : ''}>`
      : `<div class="gallery-placeholder">${e(g.title)}</div>`;
    return `<article class="gallery-item"><div class="gallery-media">${media}</div><div class="gallery-caption"><h3 data-i18n="${tk}">${e(g.title)}</h3><p data-i18n="${dk}">${e(g.caption || '')}</p></div></article>`;
  }).join(''));

  // Posts
  html = replaceBlock(html, 'POSTS', posts.map((p, i) => {
    const tg = 'postTag' + (i + 1), tk = 'post' + (i + 1) + 't', dk = 'post' + (i + 1) + 'd';
    enI18n[tg] = p.tag || 'INSIGHTS'; enI18n[tk] = p.title; enI18n[dk] = p.summary || '';
    if (p.tag_zh) zhI18n[tg] = p.tag_zh;
    if (p.title_zh) zhI18n[tk] = p.title_zh;
    if (p.summary_zh) zhI18n[dk] = p.summary_zh;
    const pimg = String(p.image || '').replace(/^\//, '');
    const thumb = `<div class="post-thumb ${e(p.thumb || 'thumb-1')}${pimg ? ' has-image' : ''}">${pimg ? `<img class="post-thumb-img" src="${e(pimg)}" alt="${e(p.title)}" loading="lazy">` : ''}<span data-i18n="${tg}">${e(p.tag || 'INSIGHTS')}</span></div>`;
    return `<article class="post-card">${thumb}<div class="post-body"><time datetime="${e(p.date)}">${e(formatDate(p.date))}</time><h3 data-i18n="${tk}">${e(p.title)}</h3><p data-i18n="${dk}">${e(p.summary || '')}</p></div></article>`;
  }).join(''));

  // Structured data + GA4
  const org = {
    '@context': 'https://schema.org', '@type': 'Organization',
    name: site.company_name, url: site.canonical, description: site.meta_description,
    logo: (site.canonical || '') + 'assets/img/logo.webp',
    foundingDate: '2006',
    email: site.contact_email, telephone: site.contact_phone_href || site.contact_phone,
    address: { '@type': 'PostalAddress', streetAddress: 'No. 19-1, Haomai Road, Daojiao Town', addressLocality: 'Dongguan', addressRegion: 'Guangdong', addressCountry: 'CN' },
    sameAs: activeSocials.map(s => site[s.field]),
    contactPoint: { '@type': 'ContactPoint', contactType: 'sales', email: site.contact_email, telephone: site.contact_phone_href || site.contact_phone, availableLanguage: ['English', 'Chinese'] }
  };
  html = replaceBlock(html, 'JSONLD_ORG', `<script type="application/ld+json">${jsonScript(org)}</script>`);
  html = replaceBlock(html, 'GA4', site.ga4_id
    ? `<script async src="https://www.googletagmanager.com/gtag/js?id=${e(site.ga4_id)}"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${e(site.ga4_id)}');</script>`
    : '');
  html = replaceBlock(html, 'CMS_I18N', `<script id="cms-i18n" type="application/json">${jsonScript({ en: enI18n, zh: zhI18n })}</script>`);

  // Write dist (overwrite in place; CI starts from a clean checkout)
  fs.mkdirSync(DIST, { recursive: true });
  fs.writeFileSync(path.join(DIST, 'index.html'), html, 'utf8');
  copyDir(path.join(ROOT, 'assets'), path.join(DIST, 'assets'));
  copyDir(path.join(ROOT, 'admin'), path.join(DIST, 'admin'));
  const base = String(site.canonical || '').replace(/\/$/, '');
  fs.writeFileSync(path.join(DIST, 'robots.txt'), read('robots.txt').replace(/https:\/\/www\.example\.com/g, base), 'utf8');
  fs.writeFileSync(path.join(DIST, 'sitemap.xml'), read('sitemap.xml').replace(/https:\/\/www\.example\.com\//g, site.canonical || ''), 'utf8');

  console.log(`Built dist/index.html (${Math.round(Buffer.byteLength(html) / 1024)} KB) | ${products.length} products, ${gallery.length} gallery images, ${posts.length} posts`);
}

function copyDir(src, dst) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dst, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name), d = path.join(dst, entry.name);
    if (entry.isDirectory()) copyDir(s, d);
    else if (entry.name !== '.gitkeep') fs.copyFileSync(s, d);
  }
}

main();
