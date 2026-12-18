/* Site editor — loaded only when the URL contains ?edit (see the end of script.js).
   - Edits App.content (assets/js/content.js) through forms; the page re-renders as you type.
   - Drafts autosave in this browser (localStorage, plus IndexedDB for uploaded files).
   - "发布 Publish" commits content.js and any new files to the GitHub repo in one commit,
     using a personal access token that stays in this browser. */
(function () {
  'use strict';
  const App = window.App;
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const clone = value => JSON.parse(JSON.stringify(value));
  const LS_DRAFT = 'yf-editor-draft';
  const LS_GH = 'site-editor-github'; // same key as the previous editor, so a saved token keeps working
  const LS_OPEN = 'yf-editor-open', LS_W = 'yf-editor-width', LS_FULL = 'yf-editor-full';
  const CONTENT_PATH = 'assets/js/content.js';
  const PORTFOLIO_ROOT = 'assets/images/portfolio/public';
  const fromFile = clone(App.content);
  let data = clone(App.content);
  let state = { dirty:false, savedAt:null, publishedAt:null };
  const pending = {}; // repo path -> { path, type, b64 }
  const openItems = new WeakSet();
  let root, body, currentTab = 'profile';

  /* ---------------- tiny DOM helper ---------------- */
  function h(tag, props, ...kids) {
    const el = document.createElement(tag);
    for (const [key, value] of Object.entries(props || {})) {
      if (value == null || value === false) continue;
      if (key === 'class') el.className = value;
      else if (key.startsWith('on')) el.addEventListener(key.slice(2), value);
      else if (key in el && typeof value !== 'string') el[key] = value;
      else if (key === 'value') el.value = value;
      else el.setAttribute(key, value === true ? '' : value);
    }
    for (const kid of kids.flat()) {
      if (kid == null || kid === false) continue;
      el.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
    }
    return el;
  }
  const slug = text => String(text || '').toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/[\s_-]+/g, '-').replace(/^-+|-+$/g, '');
  const isVideo = file => /\.(mp4|webm|mov|m4v)$/i.test(file || '');
  const L = value => (value && typeof value === 'object' ? value.zh || value.en : value) || '';

  /* ---------------- IndexedDB (files uploaded but not published yet) ---------------- */
  function idb(mode, fn) {
    return new Promise((resolve, reject) => {
      const open = indexedDB.open('yf-editor', 1);
      open.onupgradeneeded = () => open.result.createObjectStore('assets', { keyPath:'path' });
      open.onerror = () => reject(open.error);
      open.onsuccess = () => {
        const tx = open.result.transaction('assets', mode);
        const request = fn(tx.objectStore('assets'));
        tx.oncomplete = () => resolve(request && request.result);
        tx.onerror = () => reject(tx.error);
      };
    });
  }
  const idbAll = () => idb('readonly', store => store.getAll());
  const idbPut = value => idb('readwrite', store => store.put(value));
  const idbClear = () => idb('readwrite', store => store.clear());

  /* ---------------- drafts and live preview ---------------- */
  let saveTimer, renderTimer;
  function saveDraft() {
    state.savedAt = new Date().toISOString();
    try { localStorage.setItem(LS_DRAFT, JSON.stringify({ content:data, ...state })); }
    catch (error) { toast('草稿没能保存到浏览器：' + error.message, 'err'); }
    status();
  }
  function changed(options = {}) {
    state.dirty = true;
    status();
    clearTimeout(saveTimer); saveTimer = setTimeout(saveDraft, 300);
    clearTimeout(renderTimer); renderTimer = setTimeout(() => App.rerender(), options.now ? 0 : 200);
  }
  function replaceData(next) {
    data = next;
    App.content = data;
    App.rerender();
    drawTab();
  }

  /* ---------------- uploads ---------------- */
  const readAsDataURL = blob => new Promise((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(reader.result); reader.onerror = reject; reader.readAsDataURL(blob); });
  async function addUpload(file, dir) {
    const MAX = 25 * 1024 * 1024;
    let blob = file, type = file.type || 'application/octet-stream';
    let ext = (file.name.split('.').pop() || 'bin').toLowerCase();
    try {
      if (/^image\/(png|jpeg|webp)$/.test(type)) {
        const bitmap = await createImageBitmap(file);
        const maxW = 2400;
        if (bitmap.width > maxW || file.size > 2 * 1024 * 1024) {
          const scale = Math.min(1, maxW / bitmap.width);
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(bitmap.width * scale); canvas.height = Math.round(bitmap.height * scale);
          canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
          const keepPng = type === 'image/png' && file.size < 3 * 1024 * 1024;
          type = keepPng ? 'image/png' : 'image/jpeg';
          ext = keepPng ? 'png' : 'jpg';
          blob = await new Promise(resolve => canvas.toBlob(resolve, type, 0.9));
        }
      }
    } catch (error) { console.warn('Image resize skipped:', error); }
    if (blob.size > MAX) { toast(`文件 ${(blob.size / 1048576).toFixed(1)} MB，超过 25 MB 上限。长视频建议传到 B 站 / YouTube 后放链接。`, 'err'); return null; }
    const base = slug(file.name.replace(/\.[^.]+$/, '')).slice(0, 40) || 'file';
    const path = `${dir.replace(/\/+$/, '')}/${base}-${Date.now().toString(36).slice(-5)}.${ext}`;
    const url = await readAsDataURL(blob);
    const record = { path, type, b64:url.split(',')[1] };
    pending[path] = record;
    App.assets[path] = url;
    try { await idbPut(record); } catch { toast('文件只保存在当前标签页里，请在关闭前发布。', 'err'); }
    toast(`已添加 ${path.split('/').pop()}（${(blob.size / 1024).toFixed(0)} KB），发布时一起上传`);
    status();
    return path;
  }

  /* ---------------- form controls ---------------- */
  function field(label, control, hint) {
    return h('div', { class:'ed-field' }, label ? h('span', { class:'ed-label' }, label) : null, control, hint ? h('small', { class:'ed-hint' }, hint) : null);
  }
  function textInput(obj, key, { placeholder, multiline, onchange } = {}) {
    return h(multiline ? 'textarea' : 'input', {
      value:obj[key] ?? '', placeholder, rows:multiline ? 3 : null, spellcheck:false,
      oninput:event => { obj[key] = event.target.value; changed(); onchange?.(); }
    });
  }
  const text = (obj, key, label, options = {}) => field(label, textInput(obj, key, options), options.hint);
  function biObject(obj, key) {
    if (!obj[key] || typeof obj[key] !== 'object') obj[key] = { zh:obj[key] || '', en:obj[key] || '' };
    return obj[key];
  }
  function bi(obj, key, label, options = {}) {
    const value = biObject(obj, key);
    return field(label, h('div', { class:'ed-bi' },
      h('div', {}, h('span', { class:'ed-lang' }, '中文'), textInput(value, 'zh', options)),
      h('div', {}, h('span', { class:'ed-lang' }, 'English'), textInput(value, 'en', options))), options.hint);
  }
  // Array of strings, one per line.
  function linesArea(obj, key, { rows = 4, placeholder } = {}) {
    if (!Array.isArray(obj[key])) obj[key] = [];
    const area = h('textarea', { value:obj[key].join('\n'), rows, placeholder, spellcheck:false,
      oninput:event => { obj[key] = event.target.value.split('\n'); changed(); } });
    return area;
  }
  const lines = (obj, key, label, options = {}) => field(label, linesArea(obj, key, options), options.hint);
  function biLines(obj, key, label, options = {}) {
    const value = biObject(obj, key);
    ['zh', 'en'].forEach(lang => { if (!Array.isArray(value[lang])) value[lang] = value[lang] ? [value[lang]] : []; });
    return field(label, h('div', { class:'ed-bi' },
      h('div', {}, h('span', { class:'ed-lang' }, '中文'), linesArea(value, 'zh', options)),
      h('div', {}, h('span', { class:'ed-lang' }, 'English'), linesArea(value, 'en', options))), options.hint);
  }
  // Array of {zh, en}: two text areas side by side, line N of each belongs together.
  function biLineList(arr, label, hint) {
    const zh = h('textarea', { rows:6, spellcheck:false, value:arr.map(item => item.zh || '').join('\n') });
    const en = h('textarea', { rows:6, spellcheck:false, value:arr.map(item => item.en || '').join('\n') });
    const sync = () => {
      const z = zh.value.split('\n'), e = en.value.split('\n');
      arr.length = 0;
      for (let i = 0; i < Math.max(z.length, e.length); i++) arr.push({ zh:z[i] || '', en:e[i] || '' });
      changed();
    };
    zh.oninput = sync; en.oninput = sync;
    return field(label, h('div', { class:'ed-bi' }, h('div', {}, h('span', { class:'ed-lang' }, '中文'), zh), h('div', {}, h('span', { class:'ed-lang' }, 'English'), en)), hint);
  }
  // Image (or other file) path with preview and upload.
  //   dir:    upload folder for a full repo path (stored value = "assets/…")
  //   folder: function giving the folder when the stored value is just a file name
  function fileField(obj, key, label, { dir, folder, accept = 'image/*', hint } = {}) {
    const isImage = accept.startsWith('image');
    const full = () => { const v = obj[key] || ''; return v && folder && !v.includes('/') ? `${folder()}/${v}` : v; };
    const thumb = h('img', { class:'ed-thumb', alt:'' });
    thumb.onerror = () => thumb.classList.add('broken');
    thumb.onload = () => thumb.classList.remove('broken');
    const show = () => { const path = full(); thumb.hidden = !isImage || !path; if (path && isImage) thumb.src = App.asset(path); };
    const input = h('input', { value:obj[key] || '', placeholder:folder ? '文件名，例如 cover.jpg' : 'assets/…', spellcheck:false,
      oninput:event => { obj[key] = event.target.value.trim(); changed(); show(); } });
    const picker = h('input', { type:'file', accept, hidden:true, onchange:async event => {
      const file = event.target.files[0]; event.target.value = '';
      if (!file) return;
      const path = await addUpload(file, folder ? folder() : dir);
      if (!path) return;
      obj[key] = folder ? path.split('/').pop() : path;
      input.value = obj[key];
      changed({ now:true }); show();
    } });
    show();
    return field(label, h('div', { class:'ed-file' }, thumb, input,
      h('button', { type:'button', class:'ed-btn ghost small', onclick:() => picker.click() }, '上传'),
      h('button', { type:'button', class:'ed-btn ghost small', onclick:() => { obj[key] = ''; input.value = ''; changed(); show(); } }, '清除'),
      picker), hint);
  }
  // Collapsible list of objects with move / delete / add.
  function listEditor(arr, { summary, render, create, addLabel = '＋ 添加' }) {
    const wrap = h('div', { class:'ed-list' });
    const draw = () => {
      wrap.replaceChildren();
      arr.forEach((item, index) => {
        const details = h('details', { class:'ed-item' });
        details.open = openItems.has(item);
        details.addEventListener('toggle', () => { if (details.open) { openItems.add(item); fitAll(details); } else openItems.delete(item); });
        const title = h('span', { class:'ed-item-title' }, summary(item, index) || '（未填写）');
        const tool = (label, tip, action, disabled) => h('button', { type:'button', class:'ed-mini', title:tip, disabled,
          onclick:event => { event.preventDefault(); event.stopPropagation(); action(); } }, label);
        details.append(h('summary', {}, title, h('span', { class:'ed-item-tools' },
          tool('↑', '上移', () => { [arr[index - 1], arr[index]] = [arr[index], arr[index - 1]]; changed(); draw(); }, index === 0),
          tool('↓', '下移', () => { [arr[index + 1], arr[index]] = [arr[index], arr[index + 1]]; changed(); draw(); }, index === arr.length - 1),
          tool('✕', '删除', () => { if (confirm(`删除「${summary(item, index) || '这一项'}」？`)) { arr.splice(index, 1); changed(); draw(); } }))));
        const itemBody = h('div', { class:'ed-item-body' });
        itemBody.addEventListener('input', () => { title.textContent = summary(item, index) || '（未填写）'; });
        render(item, itemBody);
        details.append(itemBody);
        wrap.append(details);
      });
      wrap.append(h('button', { type:'button', class:'ed-btn ghost small ed-add', onclick:() => {
        const item = create(); arr.push(item); openItems.add(item); changed(); draw();
      } }, addLabel));
      requestAnimationFrame(() => fitAll(wrap));
    };
    draw();
    return wrap;
  }
  const section = (title, ...kids) => h('section', { class:'ed-section' }, h('h3', {}, title), ...kids);
  const intro = textValue => h('p', { class:'ed-intro' }, textValue);

  /* ---------------- tabs ---------------- */
  const TABS = [
    ['profile', '个人信息', 'resume'],
    ['skills', '技能', 'resume'],
    ['experience', '工作经历', 'resume'],
    ['education', '教育与荣誉', 'resume'],
    ['portfolio', '作品集', 'portfolio'],
    ['ui', '界面文字', null],
    ['publish', '发布设置', null]
  ];
  function drawTab() {
    $$('.ed-tabs button', root).forEach(button => button.classList.toggle('on', button.dataset.tab === currentTab));
    body.replaceChildren();
    ({ profile:drawProfile, skills:drawSkills, experience:drawExperience, education:drawEducation, portfolio:drawPortfolio, ui:drawUiText, publish:drawPublish })[currentTab]();
    body.scrollTop = 0;
    requestAnimationFrame(() => fitAll());
  }

  function drawProfile() {
    const p = data.profile ||= {};
    p.links ||= [];
    body.append(
      intro('左边网页会随你的输入实时更新。每个双语字段左边填中文、右边填英文；某一边留空时，网页会显示另一种语言。'),
      section('基本信息',
        h('div', { class:'ed-grid' }, text(p, 'name', '名字'), text(p, 'monogram', '头像字母（没有照片时显示）')),
        bi(p, 'role', '职位'),
        bi(p, 'location', '所在地'),
        text(p, 'email', '邮箱'),
        bi(p, 'pageTitle', '浏览器标签页标题')),
      section('图片与文件',
        fileField(p, 'photo', '头像照片', { dir:'assets/images/profile' }),
        fileField(p, 'background', '网页背景图片', { dir:'assets/images/background', hint:'建议用横向、偏暗的图片，宽度 1920 以上。清除后是纯深色背景。' }),
        fileField(p, 'wechatQr', '微信二维码', { dir:'assets/images/contact', hint:'清除后，联系页不显示微信卡片。' }),
        h('div', { class:'ed-grid' },
          fileField(biObject(p, 'resumePdf'), 'zh', '中文简历 PDF', { dir:'assets/resume', accept:'application/pdf' }),
          fileField(biObject(p, 'resumePdf'), 'en', '英文简历 PDF', { dir:'assets/resume', accept:'application/pdf' }))),
      section('链接',
        listEditor(p.links, {
          summary:link => link.label || link.url,
          create:() => ({ label:'', url:'https://' }),
          addLabel:'＋ 添加链接',
          render:(link, box) => box.append(h('div', { class:'ed-grid' }, text(link, 'label', '名称（如 ArtStation）'), text(link, 'url', '网址')))
        })));
  }

  function drawSkills() {
    const s = data.skills ||= {};
    s.specialties ||= [];
    body.append(
      intro('每行一项。'),
      section('技能',
        h('div', { class:'ed-grid' }, lines(s, 'engines', '引擎'), lines(s, 'programming', '编程')),
        biLineList(s.specialties, '专项技能', '左右两边同一行是同一项技能。'),
        lines(s, 'tools', '其他软件工具', { hint:'清空后整块隐藏。' })));
  }

  function drawExperience() {
    const jobs = data.experience ||= [];
    body.append(
      intro('从上到下就是网页上的顺序。工作内容每行一条；写成 [文字](https://链接) 会变成链接。'),
      listEditor(jobs, {
        summary:job => [L(job.title), job.company].filter(Boolean).join(' — '),
        create:() => ({ start:'', end:'', title:{ zh:'', en:'' }, company:'', logo:'', image:'', imageCaption:'', bullets:{ zh:[], en:[] } }),
        addLabel:'＋ 添加工作经历',
        render:(job, box) => box.append(
          bi(job, 'title', '职位'),
          text(job, 'company', '公司 / 项目行', { hint:'用 · 分隔，例如 FOR HONOR · UBISOFT · MONTRÉAL' }),
          h('div', { class:'ed-grid' }, text(job, 'start', '开始', { placeholder:'FEB 2023' }), text(job, 'end', '结束', { placeholder:'留空 = 至今' })),
          biLines(job, 'bullets', '工作内容', { rows:6 }),
          fileField(job, 'logo', '公司标志（可选）', { dir:'assets/images/experience' }),
          h('div', { class:'ed-grid' },
            fileField(job, 'image', '项目配图（可选）', { dir:'assets/images/experience' }),
            text(job, 'imageCaption', '配图文字')))
      }));
  }

  function drawEducation() {
    const education = data.education ||= [];
    const awards = data.awards ||= [];
    body.append(
      section('教育经历', listEditor(education, {
        summary:item => L(item.title),
        create:() => ({ start:'', end:'', title:{ zh:'', en:'' }, school:'' }),
        addLabel:'＋ 添加教育经历',
        render:(item, box) => box.append(
          bi(item, 'title', '学位 / 专业'),
          text(item, 'school', '学校行', { hint:'用 · 分隔，例如 CONCORDIA UNIVERSITY · MONTRÉAL, QC' }),
          h('div', { class:'ed-grid' }, text(item, 'start', '开始'), text(item, 'end', '结束')))
      })),
      section('荣誉与认证', listEditor(awards, {
        summary:award => L(award.title),
        create:() => ({ date:{ zh:'', en:'' }, title:{ zh:'', en:'' } }),
        addLabel:'＋ 添加荣誉',
        render:(award, box) => box.append(bi(award, 'title', '名称'), bi(award, 'date', '日期'))
      })));
  }

  function drawPortfolio() {
    const portfolio = data.portfolio ||= {};
    portfolio.categories ||= [];
    portfolio.projects ||= [];
    portfolio.nda ||= [];
    const folderOf = project => `${PORTFOLIO_ROOT}/${project.folder || project.id}`;
    body.append(
      intro('项目的图片和视频放在 assets/images/portfolio/public/<文件夹>/ 里。用「上传」按钮选文件，发布时会一起传到 GitHub。'),
      section('项目', listEditor(portfolio.projects, {
        summary:project => [project.number, L(project.title)].filter(Boolean).join('  '),
        create:() => {
          const id = 'project-' + Date.now().toString(36).slice(-5);
          return { id, number:'', folder:id, category:portfolio.categories[0]?.id || '', tag:'', title:{ zh:'', en:'' }, intro:{ zh:'', en:'' }, cover:'', media:[], references:[] };
        },
        addLabel:'＋ 添加项目',
        render:(project, box) => {
          project.media ||= [];
          project.references ||= [];
          const category = h('select', { onchange:event => { project.category = event.target.value; changed(); } },
            ...portfolio.categories.map(c => h('option', { value:c.id, selected:c.id === project.category }, L(c.label) || c.id)));
          const mediaArea = linesArea(project, 'media', { rows:5, placeholder:'1.jpg\nvideo1.mp4' });
          const strip = h('div', { class:'ed-strip' });
          const drawStrip = () => strip.replaceChildren(...project.media.filter(Boolean).map(file => isVideo(file)
            ? h('span', { class:'ed-thumb ed-video', title:file }, '▶')
            : h('img', { class:'ed-thumb', src:App.asset(`${folderOf(project)}/${file}`), title:file, alt:'' })));
          mediaArea.addEventListener('input', drawStrip);
          const picker = h('input', { type:'file', accept:'image/*,video/mp4,video/webm', multiple:true, hidden:true, onchange:async event => {
            const files = [...event.target.files]; event.target.value = '';
            for (const file of files) {
              const path = await addUpload(file, folderOf(project));
              if (path) project.media.push(path.split('/').pop());
            }
            project.media = project.media.filter(Boolean);
            mediaArea.value = project.media.join('\n');
            changed({ now:true }); drawStrip(); fitAll(box);
          } });
          drawStrip();
          box.append(
            bi(project, 'title', '标题'),
            h('div', { class:'ed-grid three' }, text(project, 'number', '编号', { placeholder:'P01' }), field('分类', category), text(project, 'tag', '标签行', { placeholder:'UNREAL · SHADER' })),
            bi(project, 'intro', '介绍', { multiline:true }),
            h('div', { class:'ed-grid' },
              text(project, 'id', 'ID（唯一，英文）'),
              text(project, 'folder', '文件夹名', { hint:'改名后，已上传的文件不会自动移动。' })),
            fileField(project, 'cover', '封面', { folder:() => folderOf(project), accept:'image/*,video/mp4' }),
            field('图片 / 视频（每行一个文件名，按顺序显示）', h('div', {}, mediaArea, strip,
              h('button', { type:'button', class:'ed-btn ghost small', onclick:() => picker.click() }, '上传图片 / 视频'), picker)),
            field('参考链接', listEditor(project.references, {
              summary:reference => reference.label || reference.url,
              create:() => ({ label:'', url:'https://' }),
              addLabel:'＋ 添加链接',
              render:(reference, refBox) => refBox.append(h('div', { class:'ed-grid' }, text(reference, 'label', '文字'), text(reference, 'url', '网址')))
            })));
          box.addEventListener('focusin', () => App.showPage('portfolio'), { once:true });
        }
      })),
      section('分类按钮', listEditor(portfolio.categories, {
        summary:category => L(category.label) || category.id,
        create:() => ({ id:'category-' + Date.now().toString(36).slice(-4), label:{ zh:'', en:'' } }),
        addLabel:'＋ 添加分类',
        render:(category, box) => box.append(bi(category, 'label', '按钮文字'), text(category, 'id', 'ID（英文，项目里的「分类」用它）'))
      })),
      section('NDA 项目卡片', listEditor(portfolio.nda, {
        summary:item => L(item.title),
        create:() => ({ image:'', title:{ zh:'', en:'' } }),
        addLabel:'＋ 添加 NDA 卡片',
        render:(item, box) => box.append(bi(item, 'title', '名称'), fileField(item, 'image', '图片', { dir:'assets/images/experience' }))
      })),
      section('其他', text(portfolio, 'eyebrow', '作品集标题上方的小字')));
  }

  const UI_NAMES = {
    showContacts:'侧栏「联系方式」按钮（手机）', email:'「邮箱」标签', location:'「所在地」标签', downloadResume:'下载简历按钮', copyEmail:'复制邮箱提示', emailCopied:'复制成功提示',
    navResume:'导航：履历', navPortfolio:'导航：作品集', navContact:'导航：联系', engines:'技能：引擎', programming:'技能：编程', specialties:'技能：专项', otherTools:'技能：其他软件工具',
    experienceHeading:'工作经历标题', educationHeading:'教育经历标题', awardsHeading:'荣誉标题', present:'「至今」', portfolioTitle:'作品集大标题（可含 <span>/</span>）',
    publicWork:'个人作品标题', publicNote:'个人作品说明', all:'筛选：全部', ndaWork:'NDA 标题', contactTitle:'联系页标题', resumeFile:'简历卡片标签', wechatTitle:'微信卡片标题',
    wechatQrPending:'二维码占位文字', addProjectImage:'项目封面占位文字', breakdownBadge:'项目详情标记', galleryMode:'查看器：图片浏览', breakdownMode:'查看器：项目详情',
    viewerImagePending:'查看器：图片占位文字', imageNumber:'查看器：「图片」', previousImage:'上一张', nextImage:'下一张'
  };
  function drawUiText() {
    const ui = data.ui ||= {};
    ui.zh ||= {}; ui.en ||= {};
    const keys = [...new Set([...Object.keys(ui.zh), ...Object.keys(ui.en)])];
    body.append(intro('网页上固定的标题、按钮和提示文字。'),
      ...keys.map(key => field(UI_NAMES[key] || key, h('div', { class:'ed-bi' },
        h('div', {}, h('span', { class:'ed-lang' }, '中文'), textInput(ui.zh, key)),
        h('div', {}, h('span', { class:'ed-lang' }, 'English'), textInput(ui.en, key))))));
  }

  /* ---------------- publish settings ---------------- */
  const ghCfg = () => {
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(LS_GH) || '{}'); } catch {}
    return { owner:'WendyFu004', repo:'YuwenFu', branch:'main', token:'', ...saved };
  };
  function drawPublish() {
    const cfg = ghCfg();
    const owner = h('input', { value:cfg.owner }), repo = h('input', { value:cfg.repo }), branch = h('input', { value:cfg.branch });
    const token = h('input', { type:'password', value:cfg.token, placeholder:'github_pat_…', autocomplete:'off' });
    const msg = h('p', { class:'ed-hint' });
    const say = (textValue, ok) => { msg.textContent = textValue; msg.className = 'ed-hint ' + (ok ? 'ok' : 'err'); };
    const read = () => ({ owner:owner.value.trim(), repo:repo.value.trim(), branch:branch.value.trim() || 'main', token:token.value.trim() });
    const link = h('a', { href:'https://github.com/settings/personal-access-tokens/new', target:'_blank', rel:'noopener' }, '创建 token ↗');
    body.append(
      intro('第一次使用时连接 GitHub 仓库。之后点右上角「发布」，改动会直接保存到线上网站（约 1 分钟后生效）。'),
      section('GitHub',
        h('div', { class:'ed-grid three' }, field('用户名', owner), field('仓库', repo), field('分支', branch)),
        field('Access token', token, h('span', {}, '只保存在这个浏览器里，不会被发布。', link, '：选 Only select repositories → 你的网站仓库，再在 Repository permissions → Contents 选 Read and write。')),
        h('div', { class:'ed-row wrap' },
          h('button', { type:'button', class:'ed-btn', onclick:async () => {
            const next = read();
            localStorage.setItem(LS_GH, JSON.stringify(next));
            say('正在测试…', true);
            try {
              const repoInfo = await gh(next, '');
              if (!repoInfo.permissions?.push) throw new Error('这个 token 只能读不能写，请给它 Contents: Read and write 权限。');
              await gh(next, `/branches/${encodeURIComponent(next.branch)}`);
              say(`已连接 ${repoInfo.full_name}（${next.branch}），可以发布了。`, true);
            } catch (error) { say(error.message, false); }
          } }, '保存并测试连接'),
          h('button', { type:'button', class:'ed-btn ghost', onclick:async () => {
            if (state.dirty && !confirm('用 GitHub 上的内容替换你还没发布的改动？')) return;
            try {
              const textValue = await gh(read(), `/contents/${CONTENT_PATH}?ref=${encodeURIComponent(read().branch)}`, { raw:true });
              replaceData(JSON.parse(textValue.slice(textValue.indexOf('{'), textValue.lastIndexOf('}') + 1)));
              state.dirty = false; saveDraft();
              toast('已载入 GitHub 上的最新内容。', 'ok');
            } catch (error) { say('载入失败：' + error.message, false); }
          } }, '从 GitHub 载入内容'),
          h('button', { type:'button', class:'ed-btn ghost danger', onclick:() => {
            const next = read(); next.token = '';
            localStorage.setItem(LS_GH, JSON.stringify(next)); token.value = '';
            say('已从这个浏览器删除 token。', true);
          } }, '删除 token')),
        msg),
      section('草稿',
        intro('改动会自动保存在这个浏览器里（Ctrl+S 立即保存），发布前不会出现在线上网站。'),
        h('div', { class:'ed-row wrap' },
          h('button', { type:'button', class:'ed-btn ghost', onclick:() => {
            const blob = new Blob([serialize()], { type:'text/javascript' });
            h('a', { href:URL.createObjectURL(blob), download:'content.js' }).click();
          } }, '下载 content.js 备份'),
          h('button', { type:'button', class:'ed-btn ghost danger', onclick:async () => {
            if (!confirm('放弃所有未发布的改动和上传的文件，恢复成网站当前的内容？')) return;
            Object.keys(pending).forEach(path => { delete pending[path]; delete App.assets[path]; });
            await idbClear().catch(() => {});
            state = { dirty:false, savedAt:null, publishedAt:null };
            localStorage.removeItem(LS_DRAFT);
            replaceData(clone(fromFile));
            status();
            toast('已恢复。');
          } }, '放弃未发布的改动'))));
  }

  /* ---------------- GitHub ---------------- */
  async function gh(cfg, path, options = {}) {
    if (!cfg.owner || !cfg.repo || !cfg.token) throw new Error('请先填写用户名、仓库和 token。');
    const response = await fetch(`https://api.github.com/repos/${encodeURIComponent(cfg.owner)}/${encodeURIComponent(cfg.repo)}${path}`, {
      method:options.method || 'GET',
      cache:'no-store',
      headers:{
        Accept:options.raw ? 'application/vnd.github.raw+json' : 'application/vnd.github+json',
        Authorization:`Bearer ${cfg.token}`,
        'X-GitHub-Api-Version':'2022-11-28',
        ...(options.body ? { 'Content-Type':'application/json' } : {})
      },
      body:options.body ? JSON.stringify(options.body) : undefined
    });
    if (!response.ok) {
      const json = await response.json().catch(() => ({}));
      const hints = { 401:'Token 无效或已过期。', 403:'Token 没有这个仓库的权限。', 404:'找不到仓库 / 分支 / 文件，请检查名字，以及 token 是否能访问这个仓库。', 409:'仓库是空的。' };
      throw new Error(`${hints[response.status] || 'GitHub 出错'}（${response.status}${json.message ? '：' + json.message : ''}）`);
    }
    return options.raw ? response.text() : response.json();
  }
  const serialize = () => '/* Site content: edit with the editor (open the site with ?edit) or by hand. */\nwindow.SITE_CONTENT = ' + JSON.stringify(data, null, 2) + ';\n';
  let publishing = false;
  async function publish() {
    if (publishing) return;
    const cfg = ghCfg();
    if (!cfg.token) { currentTab = 'publish'; drawTab(); toggle(true); toast('请先连接 GitHub 仓库（填入 token）。', 'err'); return; }
    publishing = true; status('正在发布…');
    try {
      const json = serialize();
      const uploads = Object.values(pending).filter(file => json.includes(file.path) || json.includes(JSON.stringify(file.path.split('/').pop())));
      const ref = await gh(cfg, `/git/ref/heads/${encodeURIComponent(cfg.branch)}`);
      const head = await gh(cfg, `/git/commits/${ref.object.sha}`);
      const files = [{ path:CONTENT_PATH, content:json, encoding:'utf-8' }, ...uploads.map(file => ({ path:file.path, content:file.b64, encoding:'base64' }))];
      const tree = [];
      for (let i = 0; i < files.length; i++) {
        status(`正在上传 ${i + 1}/${files.length}…`);
        const blob = await gh(cfg, '/git/blobs', { method:'POST', body:{ content:files[i].content, encoding:files[i].encoding } });
        tree.push({ path:files[i].path, mode:'100644', type:'blob', sha:blob.sha });
      }
      const newTree = await gh(cfg, '/git/trees', { method:'POST', body:{ base_tree:head.tree.sha, tree } });
      const when = new Date().toLocaleString();
      const commit = await gh(cfg, '/git/commits', { method:'POST', body:{ message:`Update site content (${when})${uploads.length ? ` + ${uploads.length} file(s)` : ''}`, tree:newTree.sha, parents:[ref.object.sha] } });
      await gh(cfg, `/git/refs/heads/${encodeURIComponent(cfg.branch)}`, { method:'PATCH', body:{ sha:commit.sha } });
      Object.keys(pending).forEach(path => delete pending[path]); // previews stay in App.assets for this session
      await idbClear().catch(() => {});
      state.dirty = false; state.publishedAt = new Date().toISOString();
      saveDraft();
      toast('发布成功！线上网站大约 1 分钟后更新。', 'ok');
    } catch (error) {
      toast('发布失败：' + error.message, 'err');
    } finally { publishing = false; status(); }
  }

  /* ---------------- status, toasts ---------------- */
  function status(busy) {
    const el = $('#edStatus');
    if (!el) return;
    const count = Object.keys(pending).length;
    el.className = 'ed-status ' + (busy ? 'busy' : state.dirty ? 'dirty' : 'clean');
    el.textContent = busy || (state.dirty ? `有未发布的改动${count ? ` · ${count} 个新文件` : ''}` : state.publishedAt ? '已全部发布' : '没有改动');
    $('#edPublish').disabled = Boolean(busy);
  }
  function toast(message, kind = '') {
    const box = $('#edToasts');
    if (!box) { alert(message); return; }
    const el = h('div', { class:'ed-toast ' + kind }, message);
    box.append(el);
    setTimeout(() => el.classList.add('out'), kind === 'err' ? 7000 : 3500);
    setTimeout(() => el.remove(), kind === 'err' ? 7600 : 4100);
  }

  /* ---------------- drawer: open/close, drag to resize, full width ---------------- */
  function toggle(open) {
    document.body.classList.toggle('ed-open', open);
    localStorage.setItem(LS_OPEN, open ? '1' : '0');
    if (open) requestAnimationFrame(() => fitAll());
  }
  const defaultW = () => Math.round(Math.max(560, innerWidth * 0.45));
  const clampW = w => Math.round(Math.min(Math.max(w, 380), Math.max(380, innerWidth - 160)));
  let drawerW = clampW(+localStorage.getItem(LS_W) || defaultW());
  const applyW = () => document.documentElement.style.setProperty('--ed-w', clampW(drawerW) + 'px');
  function setFull(on) {
    document.body.classList.toggle('ed-full', on);
    localStorage.setItem(LS_FULL, on ? '1' : '0');
    const button = $('#edFull');
    button.textContent = on ? '⤡' : '⤢';
    button.title = on ? '退出全宽' : '全宽编辑';
    requestAnimationFrame(() => fitAll());
  }
  function setupResize() {
    applyW();
    setFull(localStorage.getItem(LS_FULL) === '1');
    $('#edFull').onclick = () => setFull(!document.body.classList.contains('ed-full'));
    const grip = $('#edGrip');
    let fitTimer;
    grip.addEventListener('pointerdown', event => {
      event.preventDefault();
      grip.setPointerCapture(event.pointerId);
      document.body.classList.add('ed-resizing');
      const move = moveEvent => { drawerW = clampW(innerWidth - moveEvent.clientX); applyW(); clearTimeout(fitTimer); fitTimer = setTimeout(fitAll, 60); };
      const up = () => {
        grip.removeEventListener('pointermove', move);
        grip.removeEventListener('pointerup', up);
        grip.removeEventListener('pointercancel', up);
        document.body.classList.remove('ed-resizing');
        localStorage.setItem(LS_W, drawerW);
        fitAll();
      };
      grip.addEventListener('pointermove', move);
      grip.addEventListener('pointerup', up);
      grip.addEventListener('pointercancel', up);
    });
    grip.ondblclick = () => { drawerW = clampW(defaultW()); applyW(); localStorage.setItem(LS_W, drawerW); fitAll(); };
    addEventListener('resize', () => { applyW(); clearTimeout(fitTimer); fitTimer = setTimeout(fitAll, 100); });
  }
  // Text areas grow with their content.
  function fit(area) {
    if (!area.offsetParent) return;
    const keep = body && body.scrollTop;
    area.style.height = 'auto';
    area.style.height = Math.max(parseFloat(getComputedStyle(area).minHeight) || 0, area.scrollHeight + 2) + 'px';
    if (body) body.scrollTop = keep;
  }
  const fitAll = (scope = document) => $$('.ed-drawer textarea', scope).forEach(fit);
  document.addEventListener('input', event => { if (event.target.matches?.('.ed-drawer textarea')) fit(event.target); });

  function ui() {
    root = h('div', { class:'ed-root' });
    root.innerHTML = `
      <button class="ed-fab" id="edFab" type="button" title="打开编辑器">✎ 编辑网站</button>
      <aside class="ed-drawer" aria-label="网站编辑器">
        <div class="ed-grip" id="edGrip" title="拖动调整宽度 · 双击恢复"></div>
        <header class="ed-top">
          <div class="ed-title"><strong>网站编辑器</strong><span class="ed-status" id="edStatus"></span></div>
          <button class="ed-btn" id="edPublish" type="button">发布</button>
          <button class="ed-icon" id="edFull" type="button">⤢</button>
          <button class="ed-icon" id="edClose" type="button" title="收起编辑器">⟩</button>
        </header>
        <nav class="ed-tabs"></nav>
        <div class="ed-body" id="edBody"></div>
      </aside>
      <div class="ed-toasts" id="edToasts"></div>`;
    document.body.append(root);
    body = $('#edBody');
    const tabs = $('.ed-tabs', root);
    TABS.forEach(([id, label, page]) => tabs.append(h('button', { type:'button', 'data-tab':id, onclick:() => { currentTab = id; if (page) App.showPage(page); drawTab(); } }, label)));
    $('#edFab').onclick = () => toggle(true);
    $('#edClose').onclick = () => toggle(false);
    $('#edPublish').onclick = publish;
    setupResize();
    addEventListener('keydown', event => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') { event.preventDefault(); saveDraft(); toast('草稿已保存在这个浏览器里。'); }
    });
    toggle(localStorage.getItem(LS_OPEN) !== '0');
    drawTab();
    status();
  }

  /* ---------------- boot ---------------- */
  (async function boot() {
    let restored = false;
    try {
      const saved = JSON.parse(localStorage.getItem(LS_DRAFT) || 'null');
      // Use the local draft if it has unpublished edits, or was published in the last 15 minutes
      // (GitHub Pages may still be serving the previous content.js).
      const recent = saved?.publishedAt && Date.now() - Date.parse(saved.publishedAt) < 15 * 60 * 1000;
      if (saved?.content && (saved.dirty || recent)) {
        data = saved.content;
        state = { dirty:Boolean(saved.dirty), savedAt:saved.savedAt, publishedAt:saved.publishedAt || null };
        restored = state.dirty;
      }
    } catch {}
    try {
      for (const file of (await idbAll()) || []) { pending[file.path] = file; App.assets[file.path] = `data:${file.type};base64,${file.b64}`; }
    } catch {}
    App.content = data;
    App.rerender();
    ui();
    if (restored) toast('已恢复你在 ' + new Date(state.savedAt).toLocaleString() + ' 的未发布草稿。');
  })().catch(error => { console.error(error); App.rerender(); });
})();
