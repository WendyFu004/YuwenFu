'use strict';

const translations = {
  zh: {
    role:'高级技术美术', showContacts:'联系方式', email:'邮箱', location:'所在地', locationValue:'加拿大 · 蒙特利尔', downloadResume:'下载简历 PDF', copyEmail:'复制邮箱', emailCopied:'已复制',
    navResume:'履历', navPortfolio:'作品集', navContact:'联系', otherTools:'其他软件工具', engines:'引擎', programming:'编程', specialties:'专项技能',
    characterPipeline:'角色管线', assetValidation:'资产验证', customizationSystem:'角色定制系统（MTX）', perfOptimization:'性能优化', toolDev:'生产工具与脚本开发', mapReview:'地图技术审查', engineIntegration:'引擎资产集成', documentation:'技术文档', training:'培训与指导', crossTeam:'跨部门协作',
    experienceHeading:'工作经历', educationHeading:'教育经历', present:'至今', seniorTA:'高级技术美术', softwareIntern:'初级软件工程师（实习）',
    bachelorDegree:'计算机科学学士 · 计算机游戏方向', cgDiploma:'文凭 · 3D 高级计算机图形',
    awardsHeading:'荣誉与认证', awardGameCert:'育碧 Game Creators Odyssey 第一、二幕游戏证书', awardDateGameCert:'2021.03',
    forHonorExperience:'<li>担任角色管线技术美术，作为团队中唯一的技术美术，负责从概念到游戏内最终验收的完整生产流程，并负责游戏内整体资产产出的验证与审查。</li><li>维护商城内容（MTX）的自定义表现系统，包括动态盔甲换色、涂装图案应用和模块化饰品装备系统；管理游戏内所有角色相关资产。</li><li>职责扩展至支持活动组（地图组）的地图制作，为季节活动地图进行技术审查和性能优化。</li><li>开发并维护生产工具和脚本，既与工具程序员协作，也独立开发解决方案——例如一个用于简化贴图美术工作流程的 Photoshop JavaScript 工具。</li><li>与关卡美术、灯光、道具、角色和关卡设计等部门跨组协作，支持世界构建和内容制作管线，专注于性能优化与技术验证。</li><li>为团队成员提供工具、管线和制作方法方面的培训与指导，并编写技术文档和培训资料。</li>',
    rollerExperience:'<li>对角色组的资产进行美术技术验证，确保符合制作规范和技术标准，并与美术师协作，高效产出符合要求的美术资产。</li><li>在 Unity 引擎中集成资产并进行性能分析，保证游戏性能处于最佳状态。</li>',
    hornetlabsExperience:'<li>在 Linux 环境下使用 C 和 SQL 设计、编写并调试 PostgreSQL 数据库系统。</li><li>管理 Jira 工作流，进行缺陷修复、代码分析和需求评审，以优化软件。</li><li>支持和维护公司软件功能并编写文档——<a href="https://www.highgo.ca/2021/02/24/postgresql-logical-replication-advantage-and-step-by-step-set-up/" target="_blank" rel="noopener noreferrer">我的 PostgreSQL 开发博客 ↗</a></li>',
    portfolioTitle:'作品集 <span>/</span> Portfolio', publicWork:'个人作品', publicNote:'技术美术 · 个人项目 · 技术文章', all:'全部', personalProjects:'个人项目', techNotes:'技术文章',
    ndaWork:'NDA 项目', ndaProject01:'荣耀战魂', ndaProject02:'Roller Champions',
    contactTitle:'联系与资料', resumeFile:'简历文件', profileLabel:'Yuwen Fu', wechatTitle:'微信二维码', wechatQrPending:'二维码图片待补',
    addProjectImage:'放入项目图片', breakdownBadge:'项目详情', galleryMode:'图片浏览', breakdownMode:'项目详情', viewerImagePending:'作品图片待补', imageNumber:'图片', previousImage:'上一张', nextImage:'下一张'
  },
  en: {
    role:'Senior Technical Artist', showContacts:'Show Contacts', email:'Email', location:'Location', locationValue:'Montréal, QC, Canada', downloadResume:'Download Resume', copyEmail:'Copy email', emailCopied:'Copied',
    navResume:'Resume', navPortfolio:'Portfolio', navContact:'Contact', otherTools:'Additional software', engines:'Engines', programming:'Programming', specialties:'Specialties',
    characterPipeline:'Character pipeline', assetValidation:'Asset validation', customizationSystem:'Customization system (MTX)', perfOptimization:'Performance optimization', toolDev:'Production tools & scripting', mapReview:'Map technical review', engineIntegration:'Engine asset integration', documentation:'Technical documentation', training:'Training & mentoring', crossTeam:'Cross-team collaboration',
    experienceHeading:'Experience', educationHeading:'Education', present:'Present', seniorTA:'Senior Technical Artist', softwareIntern:'Junior Software Engineer Intern',
    bachelorDegree:'Bachelor of Computer Science — Computer Games', cgDiploma:'Diploma — 3D Advanced Computer Graphics',
    awardsHeading:'Awards & Certifications', awardGameCert:'Ubisoft Game Creators Odyssey — Act 1 & 2 Game Certificate', awardDateGameCert:'MAR 2021',
    forHonorExperience:'<li>Technical Artist for the character pipeline, managing the full production cycle from concept to final in-game validation as the sole tech artist on the team, responsible for validating and reviewing overall asset production in game.</li><li>Maintained the custom expression system for MTX content, including dynamic armor color changes, paint pattern applications and a modular ornament equipment system; managed all character-related assets in game.</li><li>Expanded role to support the Events team (Map team) with map realization, conducting technical reviews and performance optimization for seasonal event maps.</li><li>Created and maintained production tools and scripts, collaborating with tool programmers and developing independent solutions — for example a Photoshop JavaScript tool for streamlined texture artist workflows.</li><li>Collaborated across departments (level art, lighting, props, character and level design) to support world-building and the content creation pipeline, focusing on performance optimization and technical validation.</li><li>Trained and mentored team members in tools, pipelines and production methods while creating technical documentation and training materials.</li>',
    rollerExperience:'<li>Conducted art technical validation for Character team assets, ensuring adherence to guidelines and technical standards, and cooperated with artists to efficiently produce qualified art assets for production.</li><li>Integrated assets in the Unity engine and performed performance analysis to maintain optimal game performance.</li>',
    hornetlabsExperience:'<li>Designed, coded and debugged a PostgreSQL database system on Linux with C and SQL.</li><li>Managed Jira workflows, performing bug fixes, code analysis and requirement reviews for software optimization.</li><li>Supported, maintained and documented company software functionality — <a href="https://www.highgo.ca/2021/02/24/postgresql-logical-replication-advantage-and-step-by-step-set-up/" target="_blank" rel="noopener noreferrer">my PostgreSQL development blog ↗</a></li>',
    portfolioTitle:'Portfolio <span>/</span> Selected Work', publicWork:'Personal Work', publicNote:'Technical Art · Personal Projects · Technical Notes', all:'All', personalProjects:'Personal Projects', techNotes:'Technical Notes',
    ndaWork:'NDA Projects', ndaProject01:'For Honor', ndaProject02:'Roller Champions',
    contactTitle:'Contact & Downloads', resumeFile:'Resume file', profileLabel:'Yuwen Fu', wechatTitle:'WeChat QR code', wechatQrPending:'QR image to be added',
    addProjectImage:'ADD PROJECT IMAGE', breakdownBadge:'PROJECT DETAILS', galleryMode:'Gallery', breakdownMode:'Project Details', viewerImagePending:'Artwork image to be added', imageNumber:'IMAGE', previousImage:'Previous image', nextImage:'Next image'
  }
};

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

let language = 'zh';
const languageToggle = document.getElementById('language-toggle');
function setLanguage(next) {
  language = next;
  document.documentElement.lang = next === 'zh' ? 'zh-CN' : 'en';
  document.documentElement.classList.toggle('lang-en', next === 'en');
  document.documentElement.classList.toggle('lang-zh', next === 'zh');
  languageToggle.textContent = next === 'zh' ? 'EN' : '中文';
  document.querySelectorAll('[data-i18n]').forEach(element => {
    const value = translations[next][element.dataset.i18n];
    if (value !== undefined) element.textContent = value;
  });
  document.querySelectorAll('[data-i18n-html]').forEach(element => {
    const value = translations[next][element.dataset.i18nHtml];
    if (value !== undefined) element.innerHTML = value;
  });
  document.querySelectorAll('[data-copy-email]').forEach(button => { button.title = translations[next].copyEmail; button.setAttribute('aria-label', translations[next].copyEmail); });
  document.title = next === 'zh' ? 'Yuwen Fu — 技术美术作品集' : 'Yuwen Fu — Technical Artist';
  try { localStorage.setItem('lang', next); } catch {}
  updateResumeLinks();
  renderPublicProjects();
  if (activeViewer) {
    updateViewerLabels();
    if (activeViewer.mode === 'breakdown') renderCaseStudy();
  }
}

document.querySelector('[data-sidebar-btn]').addEventListener('click', () => {
  document.querySelector('[data-sidebar]').classList.toggle('active');
});

const navButtons = [...document.querySelectorAll('[data-nav-link]')];
const pages = [...document.querySelectorAll('[data-page]')];
navButtons.forEach(button => button.addEventListener('click', () => {
  const destination = button.dataset.pageTarget;
  navButtons.forEach(item => item.classList.toggle('active', item === button));
  pages.forEach(page => page.classList.toggle('active', page.dataset.page === destination));
  window.scrollTo({ top: 0, behavior: 'smooth' });
}));

const projectFilters = [...document.querySelectorAll('[data-filter-btn]')];
function filterProjects(category) {
  document.querySelectorAll('[data-filter-item]').forEach(project => {
    project.classList.toggle('active', category === 'all' || project.dataset.category === category || project.dataset.kind === category);
  });
}
projectFilters.forEach(button => button.addEventListener('click', () => {
  const category = button.dataset.categoryFilter;
  projectFilters.forEach(item => item.classList.toggle('active', item === button));
  filterProjects(category);
}));

const publicProjects = window.portfolioProjects || [];
const publicProjectList = document.getElementById('public-projects');
function normalizeGalleryMedia(item, fallbackType='image') {
  const media = typeof item === 'string' ? { src:item } : { ...item };
  const source = media.src || '';
  const inferredType = /\.(mp4|webm|mov|m4v)(?:$|[?#])/i.test(source) ? 'video' : fallbackType;
  return { ...media, type:media.type || inferredType };
}
function renderPublicProjects() {
  if (!publicProjectList) return;
  const filteredCategory = document.querySelector('[data-filter-btn].active')?.dataset.categoryFilter || 'all';
  publicProjectList.innerHTML = publicProjects.map(project => {
    const coverIsVideo = /\.(mp4|webm|mov|m4v)(?:$|[?#])/i.test(project.cover || '');
    return `
    <li class="project-item active" data-filter-item data-category="${project.category}" data-kind="${project.kind || ''}">
      <button class="project-open" type="button" data-project-id="${project.id}" aria-label="Open ${project.title.en}">
        <figure class="project-img art-thumb art-${project.number}">
          ${coverIsVideo ? `<span class="video-cover-mark" aria-hidden="true"><ion-icon name="play-circle-outline"></ion-icon><b>VIDEO</b></span>` : `<img src="${project.cover}" alt="${project.title[language]}" loading="lazy"><span class="image-placeholder">${translations[language].addProjectImage}</span>`}
          <span class="project-code">${project.number}</span>
          <span class="project-open-icon"><ion-icon name="expand-outline"></ion-icon></span>
        </figure>
        <h3 class="project-title">${project.title[language]}</h3><p class="project-category">${project.tag}</p>
      </button>
    </li>`;
  }).join('');
  publicProjectList.querySelectorAll('.art-thumb img').forEach(image => {
    image.addEventListener('load', () => image.closest('.art-thumb').classList.add('has-artwork'), { once: true });
    image.addEventListener('error', () => image.classList.add('image-missing'), { once: true });
  });
  publicProjectList.querySelectorAll('[data-project-id]').forEach(button => button.addEventListener('click', () => {
    const project = publicProjects.find(item => item.id === button.dataset.projectId);
    if (project) {
      const contentMedia = project.media
        ? project.media.map(item => normalizeGalleryMedia(item))
        : [...(project.images || []).map(item => normalizeGalleryMedia(item)), ...(project.videos || []).map(item => normalizeGalleryMedia(item, 'video'))];
      const galleryMedia = [
        ...(project.cover && project.coverInGallery !== false ? [normalizeGalleryMedia(project.cover)] : []),
        ...contentMedia
      ].filter((item, index, all) => item.src && all.findIndex(other => other.src === item.src) === index);
      openViewer({ title:project.title, category:project.tag, cover:project.cover, images:galleryMedia.length ? galleryMedia : [project.cover], breakdown:project.breakdown, references:project.references, private:false });
    }
  }));
  filterProjects(filteredCategory);
}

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
    return `<button type="button" aria-label="${translations[language].imageNumber} ${index+1}">${thumbnail}${media.type === 'video' ? '<span class="video-thumb-mark">▶</span>' : ''}</button>`;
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

// Hide images that are not there yet (placeholders), including ones that failed before this script ran.
function markMissingImage(image) {
  image.classList.add('image-missing');
  if (image.closest('.experience-art')) {
    image.closest('.experience-art').classList.add('no-artwork');
    image.closest('.timeline-item')?.classList.add('no-experience-art');
  }
}
document.querySelectorAll('.profile-avatar img,.experience-art img,.wechat-qr img,.nda-thumb img').forEach(image => {
  if (image.complete && image.naturalWidth === 0) markMissingImage(image);
  else image.addEventListener('error', () => markMissingImage(image), { once:true });
});

const emailAddress = 'fuyuwendy@gmail.com';
document.querySelector('[data-copy-email]').addEventListener('click', async event => {
  const button = event.currentTarget;
  try {
    await navigator.clipboard.writeText(emailAddress);
  } catch {
    const field = document.createElement('textarea');
    field.value = emailAddress;
    field.style.position = 'fixed'; field.style.opacity = '0';
    document.body.appendChild(field); field.select(); document.execCommand('copy'); field.remove();
  }
  const originalLabel = translations[language].copyEmail;
  button.setAttribute('aria-label', translations[language].emailCopied);
  button.title = translations[language].emailCopied;
  button.classList.add('copied');
  button.innerHTML = '<ion-icon name="checkmark-outline"></ion-icon>';
  window.setTimeout(() => {
    button.setAttribute('aria-label', originalLabel); button.title = originalLabel;
    button.classList.remove('copied'); button.innerHTML = '<ion-icon name="copy-outline"></ion-icon>';
  }, 1600);
});

function updateResumeLinks() {
  const resume = language === 'zh'
    ? { href:'./resume-zh.pdf', filename:'Yuwen-Fu-Resume-ZH.pdf' }
    : { href:'./resume-en.pdf', filename:'Yuwen-Fu-Resume-EN.pdf' };
  document.querySelectorAll('[data-resume-download]').forEach(link => {
    link.href = resume.href;
    link.download = resume.filename;
  });
}

languageToggle.addEventListener('click', () => setLanguage(language === 'zh' ? 'en' : 'zh'));
setLanguage(initialLanguage());
