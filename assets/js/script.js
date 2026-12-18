'use strict';
/*
 * Renders the page from assets/js/content.js (window.SITE_CONTENT).
 * The editor (open the site with ?edit) changes App.content, calls App.rerender() for a live preview,
 * and publishes content.js to GitHub.
 */
const App = window.App = {
  content: window.SITE_CONTENT || {},
  assets: {}, // repo path -> data URL, for files uploaded in the editor but not published yet
  rerender: () => render()
};
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[ch]));
App.esc = esc;
// Repo-relative path ("assets/…") → URL the browser can load (an unpublished upload's data URL if there is one).
const asset = path => {
  if (!path) return '';
  if (/^(https?:|data:|blob:)/.test(path)) return path;
  const clean = path.replace(/^\.?\//, '');
  return App.assets[clean] || './' + clean.split('/').map(encodeURIComponent).join('/');
};
App.asset = asset;

let language = 'zh';
// Localised value: {zh, en} → current language, falling back to the other one.
const L = value => {
  if (value == null) return '';
  if (typeof value !== 'object') return String(value);
  return value[language] || value[language === 'zh' ? 'en' : 'zh'] || '';
};
const t = key => App.content.ui?.[language]?.[key] ?? App.content.ui?.en?.[key] ?? '';
// Plain text with [label](https://…) links.
const richText = text => esc(text).replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, (match, label, url) => `<a href="${url}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`);
const separated = text => esc(text).split(/\s*·\s*/).join(' <span>·</span> ');

/* Starting language: ?lang=zh|en link → the visitor's last choice → browser language. */
function initialLanguage() {
  const fromUrl = new URLSearchParams(location.search).get('lang');
  if (fromUrl === 'zh' || fromUrl === 'en') return fromUrl;
  try {
    const saved = localStorage.getItem('lang');
    if (saved === 'zh' || saved === 'en') return saved;
  } catch {}
  return (navigator.languages || [navigator.language || '']).some(code => /^zh/i.test(code)) ? 'zh' : 'en';
}

// Hide images that are not there yet (placeholders) instead of showing a broken icon.
function markMissingImage(image) {
  image.classList.add('image-missing');
  if (image.closest('.experience-art')) {
    image.closest('.experience-art').classList.add('no-artwork');
    image.closest('.timeline-item')?.classList.add('no-experience-art');
  }
}
function setImage(image, path) {
  if (!image) return;
  image.onload = () => image.classList.remove('image-missing');
  image.onerror = () => markMissingImage(image);
  if (!path) { image.removeAttribute('src'); markMissingImage(image); return; }
  image.classList.remove('image-missing');
  image.src = asset(path);
  if (image.complete && image.naturalWidth === 0) markMissingImage(image);
}
function watchImages(root) {
  $$('img', root).forEach(image => {
    image.addEventListener('error', () => markMissingImage(image), { once:true });
    if (image.complete && image.naturalWidth === 0) markMissingImage(image);
  });
}

const languageToggle = document.getElementById('language-toggle');
let currentFilter = 'all';

function renderProfile() {
  const p = App.content.profile || {};
  $$('[data-profile="name"]').forEach(el => { el.textContent = p.name || ''; });
  $$('[data-profile="role"]').forEach(el => { el.textContent = L(p.role); });
  $$('[data-profile="location"]').forEach(el => { el.textContent = L(p.location); });
  $$('[data-profile="email"]').forEach(el => { el.textContent = p.email || ''; el.href = 'mailto:' + (p.email || ''); });
  $$('[data-profile="email-strong"]').forEach(el => { el.innerHTML = `<strong>${esc(p.email)}</strong>`; el.href = 'mailto:' + (p.email || ''); });
  document.getElementById('profile-monogram').textContent = p.monogram || '';
  const background = p.background ? new URL(asset(p.background), location.href).href : '';
  document.documentElement.style.setProperty('--site-bg', background ? `url("${background}")` : 'none');
  const photo = document.getElementById('profile-photo');
  photo.alt = p.name || '';
  setImage(photo, p.photo);
  $$('[data-profile-links]').forEach(box => {
    box.innerHTML = (p.links || []).filter(link => link && link.url).map(link =>
      `<a href="${esc(link.url)}" target="_blank" rel="noopener noreferrer" class="profile-link">${esc(link.label || link.url)} <span>↗</span></a>`).join('');
  });
  const wechatCard = document.getElementById('wechat-card');
  wechatCard.hidden = !p.wechatQr;
  setImage(document.getElementById('wechat-qr'), p.wechatQr);
  const pdf = L(p.resumePdf);
  const fileName = `${(p.name || 'Resume').replace(/\s+/g, '-')}-Resume-${language.toUpperCase()}.pdf`;
  $$('[data-resume-download]').forEach(link => {
    link.hidden = !pdf;
    link.href = asset(pdf);
    link.download = fileName;
  });
  document.title = L(p.pageTitle) || p.name || '';
}

function renderResume() {
  const c = App.content;
  const s = c.skills || {};
  const filled = items => (items || []).filter(item => L(item).trim());
  const chips = (id, items) => { document.getElementById(id).innerHTML = filled(items).map(item => `<li>${esc(L(item))}</li>`).join(''); };
  chips('skills-engines', s.engines);
  chips('skills-programming', s.programming);
  chips('skills-specialties', s.specialties);
  chips('skills-tools', s.tools);
  document.getElementById('tools-section').hidden = !filled(s.tools).length;

  const experience = document.getElementById('experience-list');
  experience.innerHTML = (c.experience || []).map(job => {
    const current = !job.end;
    const title = `<h4 class="h4 timeline-item-title">${esc(L(job.title))}</h4>`;
    const pick = list => (list || []).filter(line => String(line).trim());
    const bullets = pick(job.bullets?.[language]).length ? pick(job.bullets[language]) : pick(job.bullets?.[language === 'zh' ? 'en' : 'zh']);
    return `<li class="timeline-item${current ? ' current-role' : ''}${job.image ? '' : ' no-experience-art'}">
      <div class="timeline-date"><span>${current ? esc(t('present')) : esc(job.end)}</span><span>${esc(job.start)}</span></div>
      <div class="timeline-body">
        ${job.logo ? `<div class="timeline-title-row"><img class="ubisoft-logo" src="${esc(asset(job.logo))}" alt="">${title}</div>` : title}
        <p class="company-line">${separated(job.company)}</p>
        ${bullets.length ? `<ul class="experience-points">${bullets.filter(Boolean).map(b => `<li>${richText(b)}</li>`).join('')}</ul>` : ''}
      </div>
      ${job.image ? `<figure class="experience-art"><img src="${esc(asset(job.image))}" alt="${esc(job.imageCaption || '')}"><figcaption>${esc(job.imageCaption || '')}</figcaption></figure>` : ''}
    </li>`;
  }).join('');
  watchImages(experience);
  experience.querySelectorAll('.ubisoft-logo').forEach(logo => logo.addEventListener('error', () => { logo.hidden = true; }, { once:true }));

  document.getElementById('education-list').innerHTML = (c.education || []).map(item => `
    <li class="timeline-item no-experience-art">
      <div class="timeline-date"><span>${item.end ? esc(item.end) : esc(t('present'))}</span><span>${esc(item.start)}</span></div>
      <div class="timeline-body"><h4 class="h4 timeline-item-title">${esc(L(item.title))}</h4><p class="company-line">${separated(item.school)}</p></div>
    </li>`).join('');

  document.getElementById('awards-list').innerHTML = (c.awards || []).map(award => `
    <li class="award-item"><time class="award-date">${esc(L(award.date))}</time><div class="award-detail"><strong>${esc(L(award.title))}</strong></div></li>`).join('');
  document.getElementById('awards-section').hidden = !(c.awards || []).length;
}

function renderPortfolioFrame() {
  const portfolio = App.content.portfolio || {};
  document.getElementById('portfolio-eyebrow').innerHTML = separated(portfolio.eyebrow || '');
  const categories = portfolio.categories || [];
  if (currentFilter !== 'all' && !categories.some(category => category.id === currentFilter)) currentFilter = 'all';
  document.getElementById('portfolio-filters').innerHTML = [{ id:'all', label:t('all') }, ...categories].map(category =>
    `<li class="filter-item"><button class="${category.id === currentFilter ? 'active' : ''}" data-filter-btn data-category-filter="${esc(category.id)}">${esc(L(category.label))}</button></li>`).join('');
  const nda = (portfolio.nda || []).filter(item => item && (item.image || L(item.title)));
  document.getElementById('nda-section').hidden = !nda.length;
  const ndaList = document.getElementById('nda-gallery');
  ndaList.innerHTML = nda.map(item => `
    <li class="nda-card"><figure class="nda-thumb">${item.image ? `<img src="${esc(asset(item.image))}" alt="${esc(L(item.title))}" loading="lazy">` : ''}<span class="nda-lock"><ion-icon name="lock-closed-outline"></ion-icon><b>NDA</b></span><figcaption class="nda-name">${esc(L(item.title))}</figcaption></figure></li>`).join('');
  watchImages(ndaList);
}

function render() {
  document.documentElement.lang = language === 'zh' ? 'zh-CN' : 'en';
  document.documentElement.classList.toggle('lang-en', language === 'en');
  document.documentElement.classList.toggle('lang-zh', language === 'zh');
  languageToggle.textContent = language === 'zh' ? 'EN' : '中文';
  $$('[data-i18n]').forEach(element => { element.textContent = t(element.dataset.i18n); });
  $$('[data-i18n-html]').forEach(element => { element.innerHTML = t(element.dataset.i18nHtml); });
  $$('[data-copy-email]').forEach(button => { button.title = t('copyEmail'); button.setAttribute('aria-label', t('copyEmail')); });
  renderProfile();
  renderResume();
  renderPortfolioFrame();
  renderPublicProjects();
  if (activeViewer) {
    updateViewerLabels();
    if (activeViewer.mode === 'breakdown') renderCaseStudy();
  }
}
function setLanguage(next) {
  language = next;
  try { localStorage.setItem('lang', next); } catch {}
  render();
}
App.setLanguage = setLanguage;
App.language = () => language;

document.querySelector('[data-sidebar-btn]').addEventListener('click', () => {
  document.querySelector('[data-sidebar]').classList.toggle('active');
});

const navButtons = [...document.querySelectorAll('[data-nav-link]')];
const pages = [...document.querySelectorAll('[data-page]')];
function showPage(destination) {
  navButtons.forEach(item => item.classList.toggle('active', item.dataset.pageTarget === destination));
  pages.forEach(page => page.classList.toggle('active', page.dataset.page === destination));
}
App.showPage = showPage;
navButtons.forEach(button => button.addEventListener('click', () => {
  showPage(button.dataset.pageTarget);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}));

function filterProjects(category) {
  document.querySelectorAll('[data-filter-item]').forEach(project => {
    project.classList.toggle('active', category === 'all' || project.dataset.category === category || project.dataset.kind === category);
  });
}
document.getElementById('portfolio-filters').addEventListener('click', event => {
  const button = event.target.closest('[data-filter-btn]');
  if (!button) return;
  currentFilter = button.dataset.categoryFilter;
  $$('[data-filter-btn]').forEach(item => item.classList.toggle('active', item === button));
  filterProjects(currentFilter);
});

let publicProjects = [];
const publicProjectList = document.getElementById('public-projects');
function normalizeGalleryMedia(item, fallbackType='image') {
  const media = typeof item === 'string' ? { src:item } : { ...item };
  const source = media.src || '';
  const inferredType = /\.(mp4|webm|mov|m4v)(?:$|[?#])/i.test(source) ? 'video' : fallbackType;
  return { ...media, type:media.type || inferredType };
}
function renderPublicProjects() {
  if (!publicProjectList) return;
  publicProjects = window.buildPortfolioProjects(App.content.portfolio?.projects, asset);
  publicProjectList.innerHTML = publicProjects.map(project => {
    const coverIsVideo = /\.(mp4|webm|mov|m4v)(?:$|[?#])/i.test(project.cover || '');
    return `
    <li class="project-item active" data-filter-item data-category="${esc(project.category)}">
      <button class="project-open" type="button" data-project-id="${esc(project.id)}" aria-label="${esc(L(project.title))}">
        <figure class="project-img art-thumb">
          ${coverIsVideo ? `<span class="video-cover-mark" aria-hidden="true"><ion-icon name="play-circle-outline"></ion-icon><b>VIDEO</b></span>` : `${project.cover ? `<img src="${esc(project.cover)}" alt="${esc(L(project.title))}" loading="lazy">` : ''}<span class="image-placeholder">${esc(t('addProjectImage'))}</span>`}
          <span class="project-code">${esc(project.number)}</span>
          <span class="project-open-icon"><ion-icon name="expand-outline"></ion-icon></span>
        </figure>
        <h3 class="project-title">${esc(L(project.title))}</h3><p class="project-category">${esc(project.tag)}</p>
      </button>
    </li>`;
  }).join('');
  publicProjectList.querySelectorAll('.art-thumb img').forEach(image => {
    image.addEventListener('load', () => image.closest('.art-thumb').classList.add('has-artwork'), { once: true });
    image.addEventListener('error', () => image.classList.add('image-missing'), { once: true });
  });
  publicProjectList.querySelectorAll('[data-project-id]').forEach(button => button.addEventListener('click', () => openProject(button.dataset.projectId)));
  filterProjects(currentFilter);
}
function openProject(id) {
  const project = publicProjects.find(item => item.id === id);
  if (!project) return;
  const galleryMedia = [
    ...(project.cover && project.coverInGallery !== false ? [normalizeGalleryMedia(project.cover)] : []),
    ...project.media.map(item => normalizeGalleryMedia(item))
  ].filter((item, index, all) => item.src && all.findIndex(other => other.src === item.src) === index);
  openViewer({ title:project.title, category:project.tag, cover:project.cover, images:galleryMedia.length ? galleryMedia : [project.cover || 'missing'], breakdown:project.breakdown, references:project.references, private:false });
}
App.openProject = openProject;

const viewer = document.getElementById('project-viewer');
const viewerImage = document.getElementById('viewer-image');
const viewerVideo = document.getElementById('viewer-video');
const viewerPending = document.getElementById('viewer-image-pending');
const viewerTitle = document.getElementById('viewer-title');
const viewerCategory = document.getElementById('viewer-category');
const viewerCounter = document.getElementById('viewer-counter');
const viewerThumbs = document.getElementById('viewer-thumbnails');
const viewerGallery = document.getElementById('viewer-gallery');
const viewerBreakdown = document.getElementById('viewer-breakdown');
const viewerModeSwitch = document.getElementById('viewer-mode-switch');
const viewerModeButtons = [...document.querySelectorAll('[data-viewer-mode]')];
const viewerImageZoom = document.getElementById('viewer-image-zoom');
const viewerZoomImage = document.getElementById('viewer-image-zoom-img');
const viewerZoomCaption = document.getElementById('viewer-image-zoom-caption');
let activeViewer = null;
function updateViewerLabels() {
  if (!activeViewer) return;
  viewerTitle.textContent = typeof activeViewer.title === 'object' ? activeViewer.title[language] : activeViewer.title;
  viewerCategory.textContent = activeViewer.category;
}
function showViewerImage(index) {
  if (!activeViewer) return;
  activeViewer.index = (index + activeViewer.images.length) % activeViewer.images.length;
  const currentMedia = activeViewer.images[activeViewer.index];
  const media = typeof currentMedia === 'string' ? { src:currentMedia, type:'image' } : { type:'image', ...currentMedia };
  viewerImage.classList.remove('image-missing');
  viewerPending.hidden = true;
  viewerVideo.pause();
  viewerVideo.removeAttribute('src');
  viewerVideo.load();
  if (media.type === 'video') {
    viewerImage.hidden = true;
    viewerVideo.hidden = false;
    viewerVideo.poster = media.poster || '';
    viewerVideo.src = media.src;
    viewerVideo.load();
  } else {
    viewerVideo.hidden = true;
    viewerImage.hidden = false;
    viewerImage.onload = () => { viewerImage.classList.remove('image-missing'); viewerPending.hidden = true; };
    viewerImage.onerror = () => { viewerImage.classList.add('image-missing'); viewerPending.hidden = false; };
    viewerImage.src = media.src;
  }
  viewerCounter.textContent = `${String(activeViewer.index + 1).padStart(2,'0')} / ${String(activeViewer.images.length).padStart(2,'0')}`;
  viewerThumbs.querySelectorAll('button').forEach((button,buttonIndex) => button.classList.toggle('active',buttonIndex===activeViewer.index));
  activeViewer.galleryInitialized = true;
}
function renderCaseStudy() {
  if (!activeViewer?.breakdown) return;
  const languageKey = language;
  const localize = value => typeof value === 'string' ? value : value?.[languageKey] || '';
  const story = activeViewer.breakdown;
  viewerBreakdown.querySelectorAll('video').forEach(video => video.pause());
  viewerBreakdown.replaceChildren();

  const header = document.createElement('header');
  header.className = 'breakdown-header';
  const eyebrow = document.createElement('p');
  eyebrow.className = 'eyebrow';
    eyebrow.textContent = language === 'zh' ? '项目详情' : 'PROJECT DETAILS';
  const title = document.createElement('h2');
  title.textContent = localize(activeViewer.title);
  const intro = document.createElement('p');
  intro.className = 'breakdown-intro';
  intro.textContent = localize(story.intro);
  header.append(eyebrow, title);
  if (intro.textContent) header.append(intro);
  viewerBreakdown.append(header);

  if (story.heroMedia?.length) appendBreakdownMedia(viewerBreakdown, story.heroMedia, 'breakdown-hero-media', localize(activeViewer.title));
  if (story.leadingMedia?.length) appendBreakdownMedia(viewerBreakdown, story.leadingMedia, 'breakdown-media breakdown-leading-media', localize(activeViewer.title));

  (story.sections || []).forEach((item, index) => {
    const section = document.createElement('section');
    section.className = 'breakdown-section';
    const headingBlock = document.createElement('div');
    headingBlock.className = 'breakdown-section-heading';
    const kicker = document.createElement('span');
    kicker.className = 'breakdown-section-kicker';
    const sectionNumber = item.number || String(index + 1).padStart(2, '0');
    kicker.textContent = `${sectionNumber}  /  ${localize(item.kicker) || 'TECHNICAL NOTE'}`;
    const heading = document.createElement('h3');
    heading.textContent = localize(item.title) || sectionNumber;
    headingBlock.append(kicker, heading);
    section.append(headingBlock);
    const body = localize(item.body || item.text);
    body.split(/\n\s*\n/).filter(Boolean).forEach(paragraph => {
      const text = document.createElement('p');
      text.textContent = paragraph;
      section.append(text);
    });
    if (item.points?.length) {
      const points = document.createElement('ul');
      points.className = 'breakdown-points';
      item.points.forEach(point => {
        const entry = document.createElement('li');
        const label = document.createElement('strong');
        label.textContent = localize(point.label);
        const detail = document.createElement('p');
        detail.textContent = localize(point.text);
        entry.append(label, detail);
        points.append(entry);
      });
      section.append(points);
    }
    const itemMediaClass = `breakdown-media${item.mediaLayout === 'pair' ? ' breakdown-media-pair' : ''}`;
    appendBreakdownMedia(section, item.media || [], itemMediaClass, localize(item.title));
    (item.afterMedia || []).forEach(value => {
      const text = document.createElement('p');
      text.className = 'breakdown-after-media';
      text.textContent = localize(value);
      if (text.textContent) section.append(text);
    });
    (item.mediaGroups || []).forEach(group => {
      const groupTitle = document.createElement('h4');
      groupTitle.className = 'breakdown-media-group-title';
      groupTitle.textContent = localize(group.title);
      section.append(groupTitle);
      appendBreakdownMedia(section, group.media || [], `breakdown-media${group.compact ? ' breakdown-media-compact' : ''}`, localize(group.title));
    });
    viewerBreakdown.append(section);
  });

  if (story.sequenceMedia?.length) appendBreakdownMedia(viewerBreakdown, story.sequenceMedia, 'breakdown-media breakdown-sequence', localize(activeViewer.title));
  if (activeViewer.references?.length) {
    const references = document.createElement('nav');
    references.className = 'breakdown-references';
    references.setAttribute('aria-label', language === 'zh' ? '参考链接' : 'References');
    activeViewer.references.forEach(reference => {
      const link = document.createElement('a');
      link.href = reference.url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = reference.label || 'Reference';
      references.append(link);
    });
    viewerBreakdown.append(references);
  }
}
function appendBreakdownMedia(container, items, className, fallbackAlt='') {
  if (!items.length) return;
  const mediaGrid = document.createElement('div');
  mediaGrid.className = className;
  items.forEach(mediaItem => {
    const media = typeof mediaItem === 'string' ? { type:'image', src:mediaItem } : mediaItem;
    const figure = document.createElement('figure');
    if (media.layout === 'center') figure.classList.add('media-centered');
    if (media.type === 'video') {
      figure.classList.add('media-video');
      const video = document.createElement('video');
      video.controls = true;
      video.playsInline = true;
      video.preload = 'metadata';
      video.src = media.src;
      if (media.poster) video.poster = media.poster;
      video.addEventListener('loadedmetadata', () => figure.classList.toggle('media-portrait', video.videoHeight > video.videoWidth), { once:true });
      figure.append(video);
    } else {
      const image = document.createElement('img');
      image.src = media.src;
      image.alt = typeof media.alt === 'object' ? media.alt[language] || fallbackAlt : media.alt || fallbackAlt;
      image.loading = 'lazy';
      image.tabIndex = 0;
      image.setAttribute('role', 'button');
      image.setAttribute('aria-label', language === 'zh' ? '点击放大图片' : 'Click to enlarge image');
      const classifyImage = () => figure.classList.toggle('media-portrait', image.naturalHeight > image.naturalWidth * 1.08);
      image.addEventListener('load', classifyImage, { once:true });
      figure.append(image);
      if (image.complete && image.naturalWidth) classifyImage();
    }
    const captionText = typeof media.caption === 'object' ? media.caption[language] : media.caption;
    if (captionText) {
      const figcaption = document.createElement('figcaption');
      figcaption.textContent = captionText;
      figure.append(figcaption);
    }
    mediaGrid.append(figure);
  });
  if (mediaGrid.childElementCount) container.append(mediaGrid);
}
function setViewerMode(mode) {
  if (!activeViewer) return;
  activeViewer.mode = mode;
  const showBreakdown = mode === 'breakdown' && Boolean(activeViewer.breakdown);
  if (!showBreakdown) viewerBreakdown.querySelectorAll('video').forEach(video => video.pause());
  viewerGallery.hidden = showBreakdown;
  viewerBreakdown.hidden = !showBreakdown;
  viewerModeButtons.forEach(button => {
    const selected = button.dataset.viewerMode === mode;
    button.classList.toggle('active', selected);
    button.setAttribute('aria-pressed', String(selected));
  });
  if (showBreakdown) {
    viewerVideo.pause();
    renderCaseStudy();
  } else if (!activeViewer.galleryInitialized) {
    showViewerImage(activeViewer.index || 0);
  }
}
function openViewer({ title, category, cover, images, breakdown, references, private: isPrivate }) {
  activeViewer = { title, category, cover, images:images.filter(Boolean), breakdown, references, index:0, private:isPrivate, mode:breakdown ? 'breakdown' : 'gallery', galleryInitialized:false };
  if (!activeViewer.images.length) return;
  updateViewerLabels();
  viewerModeSwitch.hidden = !breakdown;
  viewerBreakdown.hidden = true;
  viewerGallery.hidden = false;
  viewerThumbs.innerHTML = activeViewer.images.length > 1 ? activeViewer.images.map((item,index) => {
    const media = typeof item === 'string' ? { src:item, type:'image' } : { type:'image', ...item };
    const thumbnail = media.type === 'video'
      ? media.poster ? `<img loading="lazy" src="${media.poster}" alt="">` : '<span class="video-thumb-fallback"><ion-icon name="videocam-outline"></ion-icon></span>'
      : `<img loading="lazy" src="${media.src}" alt="">`;
    return `<button type="button" aria-label="${t('imageNumber')} ${index+1}">${thumbnail}${media.type === 'video' ? '<span class="video-thumb-mark">▶</span>' : ''}</button>`;
  }).join('') : '';
  document.getElementById('viewer-prev').hidden=activeViewer.images.length<2;
  document.getElementById('viewer-next').hidden=activeViewer.images.length<2;
  viewerThumbs.querySelectorAll('button').forEach((button,index) => button.addEventListener('click',()=>showViewerImage(index)));
  setViewerMode(activeViewer.mode);
  viewer.hidden = false;
  document.body.classList.add('viewer-open');
}
viewerModeButtons.forEach(button => button.addEventListener('click', () => setViewerMode(button.dataset.viewerMode)));
viewerBreakdown.addEventListener('click', event => {
  const image = event.target.closest('.breakdown-media img,.breakdown-hero-media img');
  if (!image) return;
  viewerZoomImage.src = image.currentSrc || image.src;
  viewerZoomImage.alt = image.alt;
  viewerZoomCaption.textContent = image.closest('figure')?.querySelector('figcaption')?.textContent || '';
  viewerImageZoom.hidden = false;
});
viewerBreakdown.addEventListener('keydown', event => {
  if (event.key !== 'Enter' && event.key !== ' ') return;
  if (!event.target.matches('.breakdown-media img,.breakdown-hero-media img')) return;
  event.preventDefault();
  event.target.click();
});
document.querySelectorAll('[data-zoom-close]').forEach(button => button.addEventListener('click', () => { viewerImageZoom.hidden = true; }));
function closeViewer() {
  viewerVideo.pause();
  viewerBreakdown.querySelectorAll('video').forEach(video => video.pause());
  viewerImageZoom.hidden = true;
  viewer.hidden = true;
  document.body.classList.remove('viewer-open');
  activeViewer = null;
}
document.querySelectorAll('[data-viewer-close]').forEach(button => button.addEventListener('click',closeViewer));
document.getElementById('viewer-prev').addEventListener('click',()=>activeViewer&&showViewerImage(activeViewer.index-1));
document.getElementById('viewer-next').addEventListener('click',()=>activeViewer&&showViewerImage(activeViewer.index+1));
document.addEventListener('keydown',event=>{
  if (!activeViewer) return;
  if (event.key==='Escape') {
    if (!viewerImageZoom.hidden) viewerImageZoom.hidden = true;
    else closeViewer();
  }
  if (activeViewer.mode === 'gallery' && event.key==='ArrowLeft') showViewerImage(activeViewer.index-1);
  if (activeViewer.mode === 'gallery' && event.key==='ArrowRight') showViewerImage(activeViewer.index+1);
});

document.querySelector('[data-copy-email]').addEventListener('click', async event => {
  const button = event.currentTarget;
  const emailAddress = App.content.profile?.email || '';
  try {
    await navigator.clipboard.writeText(emailAddress);
  } catch {
    const field = document.createElement('textarea');
    field.value = emailAddress;
    field.style.position = 'fixed'; field.style.opacity = '0';
    document.body.appendChild(field); field.select(); document.execCommand('copy'); field.remove();
  }
  const originalLabel = t('copyEmail');
  button.setAttribute('aria-label', t('emailCopied'));
  button.title = t('emailCopied');
  button.classList.add('copied');
  button.innerHTML = '<ion-icon name="checkmark-outline"></ion-icon>';
  window.setTimeout(() => {
    button.setAttribute('aria-label', originalLabel); button.title = originalLabel;
    button.classList.remove('copied'); button.innerHTML = '<ion-icon name="copy-outline"></ion-icon>';
  }, 1600);
});

languageToggle.addEventListener('click', () => setLanguage(language === 'zh' ? 'en' : 'zh'));
language = initialLanguage();

// Editor: open the site with ?edit. It is loaded only then, so normal visitors never download it.
if (new URLSearchParams(location.search).has('edit')) {
  const css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = './assets/css/editor.css';
  document.head.appendChild(css);
  const script = document.createElement('script');
  script.src = './assets/js/editor.js';
  document.body.appendChild(script); // the editor restores any saved draft, then renders
} else {
  render();
}
