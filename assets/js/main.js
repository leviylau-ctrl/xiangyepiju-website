/* Dongguan Xiangye Leather portal interactions — vanilla JS, no dependencies */
(function () {
  'use strict';

  /* ---------- Bilingual dictionary (EN default is in index.html) ---------- */
  const zh = {
    skip: '跳转到正文', topNote: '始于 2006 年 · 东莞直连皮具制造工厂',
    navHome: '首页', navAbout: '关于我们', navProducts: '产品与方案', navQuality: '品质管控',
    navMedia: '走进祥业', navNews: '行业洞察', navContact: '联系我们', navCta: '获取报价',
    brandSub: '皮具制造专家',
    heroEyebrow: '始于 2006 · OEM / ODM 皮具制造商',
    heroTitle: '为全球品牌精心打造皮具产品。',
    heroDesc: '从头层牛皮，PU，PVC，印花，刺绣，UV印刷手袋，银包到商务公文包与编织旅行包，卡通包，我们集独立版房、7 条现代化生产线与严格质检体系于一体，为中高端品牌与跨境电商客户提供稳定可靠的 OEM/ODM 定制生产。',
    heroCta1: '提交询盘', heroCta2: '了解生产能力',
    stat1: '年皮具制造经验', stat2: '年产手袋与钱包', stat3: '现代化生产线',
    chipResponse: '始于 2006 · 工厂直连', chipCert: '验厂认证皮具工厂',
    trustLabel: '验厂与合规资质',
    aboutBadgeNum: '10,000+ 平方米', aboutBadgeTxt: '两大生产基地',
    aboutEyebrow: '关于我们', aboutTitle: '从版房打样到成品出货，您的直连皮具工厂。',
    aboutP1: '东莞市祥业皮具有限公司成立于 2006 年，专注中高端外贸皮具研发与生产。现拥有东莞工厂 4000 平方米（约 200 人）与广西工厂 6000 平方米（约 300 人）两大生产基地，配备 7 条现代化生产线及专业版房、打样车间与品控团队。',
    aboutP2: '产品涵盖奢侈级真皮手袋、钱包、商务高端公文包等，材质包括头层牛皮、进口 PU、PVC、帆布、牛仔布与防水尼龙，符合欧美日韩市场环保质量标准。月产能达 7 万个手袋 + 3 万个钱包，PP 板批核后 30–60 天交货。',
    aboutLi1: '独立版房与打样车间，支持定制设计开发', aboutLi2: '物料进仓 100% 质检，车间中查与成品尾查',
    aboutLi3: '长期服务 Samsonite、Versace、BIMBA Y LOLA、MANGO、ALDO、NUCELLE', aboutLink: '与我们的团队沟通 →',
    prodEyebrow: '我们的产品', prodTitle: '按您的工艺单定制皮具系列',
    inquire: '了解详情 →',
    qEyebrow: '合作流程', qTitle: '从设计图到成品出货，每一步清晰可控',
    qSub: '每个里程碑均与您确认后再进入下一阶段。',
    s1t: '设计与规格', s1d: '发送设计图、工艺单或参考样，版房评估可行性与选材方案。',
    s2t: '版型与报价', s2d: '透明报价，并提供材质、五金与特殊工艺建议，匹配您的市场定位。',
    s3t: 'PP 板确认', s3d: '寄送原型与大货前样品，供您确认版型、手感、车缝与配色。',
    s4t: '大货与质检', s4d: 'PP 板批核后 30–60 天交货，执行来料 100% 检验、中查与尾查。',
    s5t: '包装与出货', s5d: '按您的要求定制包装、装箱标识，并准备完整出口单证。',
    qb1: '20+', qb1s: '年皮具制造经验', qb2: '100%', qb2s: '来料质检',
    qb3: '7', qb3s: '现代化生产线', qb4: '直连', qb4s: '工厂沟通',
    mEyebrow: '产能与标准', mTitle: '为满足国际品牌标准而建',
    m1: '年产 100 万件+', m1d: '手袋与钱包年产能；月产 7 万个手袋 + 3 万个钱包',
    m2: '100% 来料检验', m2d: '裁料前全检，加制程中查与出货前尾查',
    m3: '30–60 天交期', m3d: 'PP 板批核后交货，灵活配合季节上新节奏',
    m4: '欧盟环保标准', m4d: '真皮、PU、帆布、牛仔布与防水尼龙均通过环保检测',
    mediaEyebrow: '走进祥业', mediaTitle: '工厂与产品视频 · 社交平台',
    showcaseTitle: '走进东莞车间', showcaseDesc: '7 条现代化生产线、独立版房打样、来料与成品全流程质检。',
    showcaseCta: '索取工厂视频 →',
    videoLabel: '观看工厂与实力介绍视频', videoNote: '点击后从 YouTube 加载',
    socYt: '工厂巡览与产品视频', socFb: '公司主页与最新动态', socMsg: '与外贸团队在线沟通',
    socIg: '生产幕后与产品图集', socLi: '企业新闻与合作伙伴',
    gEyebrow: '企业图库', gTitle: '车间、团队与资质证书', gSub: '东莞总部、生产线、质检区及验厂证书实拍。',
    nEyebrow: '行业洞察', nTitle: '皮具采购实用指南', nSub: '选材、打样交期与验厂合规的专业解读。',
    fEyebrow: '常见问题', fTitle: '海外买家最常问的问题',
    fSub: '还有其他疑问？提交询盘，或通过 WhatsApp / Messenger 直接联系团队。', fCta: '提出问题',
    q1: '通常的最小起订量（MOQ）是多少？', a1: 'MOQ 视款式、材料与定制程度而定。把工艺单或参考图片发给我们，我们会确认最适合您订单的方案。',
    q2: '是否提供 OEM / ODM 皮具开发？', a2: '支持。独立版房可根据设计图、工艺单或参考包开发 PP 板，覆盖手袋、银包、公文包与定制材质。',
    q3: '大货生产周期多久？', a3: 'PP 板批核后一般 30–60 天，视款式复杂度与烫石、绣花等工艺而定。月产能为 7 万个手袋 + 3 万个钱包。',
    q4: '如何管控品质与合规？', a4: '所有物料进仓 100% 检验，车间中查与成品尾查全覆盖；2026 年 4 月通过 Intertek SMETA 4-Pillar 验厂，并获得 Higg FEM 2025 验证。',
    q5: '合作过哪些品牌？', a5: '长期服务 Samsonite、Versace、BIMBA Y LOLA、MANGO、ALDO 与 NUCELLE 等国内外知名品牌。',
    cEyebrow: '联系我们', cTitle: '告诉我们您的项目需求',
    cSub: '提交询盘，或通过邮件、电话、WhatsApp、Messenger 直接联系团队。',
    ci1: '电子邮箱', ci2: '电话', ci4: '办公与工厂地址', ci4v: '广东省东莞市道滘镇豪迈路19号之一',
    ci6: '关注我们',
    ciHours: '工作时间', ciHoursV: '周一至周五 上午 8:00–12:00，下午 13:30–17:30（GMT+8）',
    lfName: '您的姓名 *', phName: '例如 John Smith', lfEmail: '商务邮箱 *', phEmail: 'john@company.com',
    lfCompany: '公司名称', phCompany: '请填写公司名称', lfCountry: '国家 / 地区', phCountry: '例如 Germany',
    lfSubject: '询盘主题', phSubject: '产品或项目', lfMessage: '需求描述 *',
    phMessage: '请说明款式、材质、数量与期望交期……',
    formNote: '您的信息仅用于回复本次询盘，不会发送垃圾邮件或共享给第三方。',
    sendBtn: '发送询盘',
    footDesc: '扎根东莞的外贸皮具制造工厂，自 2006 年起为全球品牌提供手袋、银包与商务包定制生产。',
    footCol1: '公司', footMarkets: '全球市场', footCol2: '产品与方案', footCol3: '服务支持',
    footGallery: '企业图库', footFaq: '常见问题', footEmail: '邮件联系',
    footRights: '保留所有权利。', footPrivacy: '隐私政策', footTerms: '使用条款',
    chatTitle: '在线客服', chatHello: '您好，欢迎来到东莞市祥业皮具有限公司！需要报价或有任何问题？留言给我们，团队会尽快回复。',
    chatOpt1: '提交询盘 →', chatOpt2: 'WhatsApp 沟通 →', chatOptMsg: 'Messenger 在线沟通 →', chatOpt3: '直接发邮件 →',
    chatFoot: '通常回复时间：24 小时以内',
    mbEmail: '邮件', mbInquiry: '询盘'
  };

  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));

  /* ---------- CMS-managed copy overrides ---------- */
  let cmsI18n = { en: {}, zh: {} };
  try {
    const node = document.getElementById('cms-i18n');
    if (node) cmsI18n = JSON.parse(node.textContent || '{}');
  } catch (e) { /* ignore invalid json */ }

  /* ---------- Snapshot the original English copy rendered in HTML ----------
     Switching back to EN must restore these template defaults, not only the
     CMS-generated entries in #cms-i18n. Otherwise static sections stay Chinese. */
  const enText = {}, enPlaceholder = {};
  $$('[data-i18n]').forEach(el => { enText[el.getAttribute('data-i18n')] = el.textContent; });
  $$('[data-i18n-placeholder]').forEach(el => {
    enPlaceholder[el.getAttribute('data-i18n-placeholder')] = el.getAttribute('placeholder');
  });

  /* ---------- Language switch ---------- */
  function applyLang(lang) {
    const isZh = lang === 'zh';
    const dict = Object.assign({}, isZh ? zh : enText, cmsI18n[lang] || {});
    const phDict = Object.assign({}, isZh ? zh : enPlaceholder, cmsI18n[lang] || {});
    document.documentElement.lang = isZh ? 'zh-CN' : 'en';
    $$('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      if (Object.prototype.hasOwnProperty.call(dict, key)) el.textContent = dict[key];
    });
    $$('[data-i18n-placeholder]').forEach(el => {
      const key = el.getAttribute('data-i18n-placeholder');
      if (Object.prototype.hasOwnProperty.call(phDict, key)) el.setAttribute('placeholder', phDict[key]);
    });
    $$('.lang-btn').forEach(btn => btn.classList.toggle('is-active', btn.dataset.lang === lang));
    try { localStorage.setItem('meridian-lang', lang); } catch (e) { /* ignore */ }
  }
  $$('.lang-btn').forEach(btn => btn.addEventListener('click', () => applyLang(btn.dataset.lang)));
  let savedLang = 'en';
  try { savedLang = localStorage.getItem('meridian-lang') || 'en'; } catch (e) { /* ignore */ }
  applyLang(savedLang === 'zh' ? 'zh' : 'en');

  /* ---------- Mobile navigation ---------- */
  const toggle = $('#menuToggle');
  const nav = $('#mainNav');
  function closeNav() {
    nav.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
  }
  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
  });
  $$('#mainNav a').forEach(a => a.addEventListener('click', closeNav));
  document.addEventListener('click', e => {
    if (!nav.contains(e.target) && !toggle.contains(e.target)) closeNav();
  });

  /* ---------- Header shadow + back to top ---------- */
  const header = $('#siteHeader');
  const backTop = $('#backToTop');
  function onScroll() {
    const y = window.scrollY || document.documentElement.scrollTop;
    header.classList.toggle('scrolled', y > 12);
    backTop.classList.toggle('visible', y > 400);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  backTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  /* ---------- Video cards (lazy load on click for fast overseas first paint) ---------- */
  $$('.video-card').forEach(el => {
    function play() {
      if (el.classList.contains('is-playing') || el.querySelector('.video-tip')) return;
      const src = el.dataset.src || '';
      const yt = el.dataset.yt || '';
      const isZh = document.documentElement.lang === 'zh-CN';
      if (!src && !yt) {
        const tip = document.createElement('div');
        tip.className = 'video-tip';
        const text = document.createElement('span');
        text.textContent = isZh ? '该视频准备中，可联系我们索取完整版本。' : 'This video is coming soon — contact us for a copy.';
        const link = document.createElement('a');
        link.href = el.dataset.contact || '#contact';
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = isZh ? '联系索取 →' : 'Request video →';
        link.addEventListener('click', ev => ev.stopPropagation());
        tip.appendChild(text);
        tip.appendChild(link);
        el.appendChild(tip);
        return;
      }
      el.classList.add('is-playing');
      if (yt) {
        const frame = document.createElement('iframe');
        frame.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(yt) + '?autoplay=1&rel=0';
        frame.title = el.getAttribute('aria-label') || 'Company video';
        frame.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
        frame.allowFullscreen = true;
        el.appendChild(frame);
      } else {
        const video = document.createElement('video');
        video.src = src;
        video.controls = true;
        video.autoplay = true;
        video.playsInline = true;
        video.preload = 'metadata';
        el.appendChild(video);
        video.play().catch(() => {});
      }
    }
    el.addEventListener('click', play);
    el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); play(); } });
  });

  /* ---------- Inquiry subject prefill ---------- */
  $$('[data-inquiry]').forEach(a => a.addEventListener('click', () => {
    const field = $('#fSubject');
    if (field && a.dataset.inquiry) field.value = a.dataset.inquiry;
  }));

  /* ---------- Contact form (client validation, then Netlify Forms) ---------- */
  const form = $('#contactForm');
  const status = $('#formStatus');
  form.addEventListener('submit', async e => {
    const isZh = document.documentElement.lang === 'zh-CN';
    const name = $('#fName').value.trim();
    const email = $('#fEmail').value.trim();
    const msg = $('#fMessage').value.trim();
    e.preventDefault();
    if (!name || !email || !msg) {
      status.className = 'form-status err';
      status.textContent = isZh ? '请填写姓名、商务邮箱和需求描述。' : 'Please complete your name, business email and message.';
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      status.className = 'form-status err';
      status.textContent = isZh ? '请输入有效的邮箱地址。' : 'Please enter a valid email address.';
      return;
    }
    status.className = 'form-status ok';
    status.textContent = isZh ? '正在发送询盘……' : 'Sending your inquiry...';
    try {
      const body = new URLSearchParams(new FormData(form)).toString();
      const res = await fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body
      });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      form.reset();
      status.className = 'form-status ok';
      status.textContent = isZh ? '询盘已发送，我们会尽快回复。' : 'Inquiry sent. We will get back to you shortly.';
    } catch (err) {
      status.className = 'form-status err';
      status.textContent = isZh ? '发送失败，请改用 WhatsApp 或邮件联系我们。' : 'Could not send. Please contact us via WhatsApp or email.';
    }
  });

  /* ---------- Live chat panel demo ---------- */
  const chatPanel = $('#chatPanel');
  const chatToggle = $('#chatToggle');
  function toggleChat(force) {
    const open = typeof force === 'boolean' ? force : !chatPanel.classList.contains('open');
    chatPanel.classList.toggle('open', open);
    chatPanel.setAttribute('aria-hidden', String(!open));
  }
  chatToggle.addEventListener('click', () => toggleChat());
  $('#chatClose').addEventListener('click', () => toggleChat(false));
  $$('#chatPanel a').forEach(a => a.addEventListener('click', () => toggleChat(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { toggleChat(false); closeNav(); } });

  /* ---------- Year ---------- */
  $('#year').textContent = String(new Date().getFullYear());
})();
