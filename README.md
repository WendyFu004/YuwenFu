# Yuwen Fu — Technical Artist Portfolio

Live site: https://wendyfu004.github.io/YuwenFu/

A static, bilingual (中文 / English) portfolio. No build step: GitHub Pages publishes whatever is on `main`.
The layout is based on the MIT-licensed [vCard personal portfolio](https://github.com/codewithsadee/vcard-personal-portfolio) template (see `LICENSE`).

## Editing the site (编辑网站)

Open **https://wendyfu004.github.io/YuwenFu/?edit** — an editor panel opens beside the page.

- Tabs: 个人信息 · 技能 · 工作经历 · 教育与荣誉 · 作品集 · 界面文字 · 发布设置. Every bilingual field has 中文 on the left and English on the right; if one side is empty the page shows the other language.
- The page updates as you type. Changes are saved as a draft in that browser (Ctrl+S saves at once) and are not public until you click **发布**.
- **上传** buttons add images, videos or PDFs; they are uploaded together with the text when you publish.
- Experience bullets: one per line. Write `[text](https://link)` for a link.
- First time only: in **发布设置**, paste a GitHub fine-grained token (Only select repositories → this repo; Repository permissions → Contents: Read and write) and click **保存并测试连接**. The token stays in that browser.
- After publishing, the live site updates in about a minute.
- Drag the panel's left edge to resize it; ⤢ makes it full width.

Without the editor you can also edit `assets/js/content.js` by hand — it holds all the page text, lists and image paths.

## Files

| What | File |
| --- | --- |
| All content (text, skills, experience, projects, image paths, UI labels) | `assets/js/content.js` |
| Page layout | `index.html` |
| Rendering and the project viewer | `assets/js/script.js`, `assets/js/projects.js` |
| Editor | `assets/js/editor.js`, `assets/css/editor.css` (loaded only with `?edit`) |
| Theme | `assets/css/site.css` (base template styles in `style.css`) |
| Resume PDFs (switch with the language) | `resume-en.pdf`, `resume-zh.pdf` |

## Images to add

Profile photo, For Honor image, WeChat QR, project covers and media — upload them in the editor, or put the files at the paths listed in `content.js`.
A missing image is hidden automatically, so the page still looks complete before you add it.

## Language and China access

The page opens in the visitor's browser language and remembers their choice; links can force one with `?lang=zh` or `?lang=en`.
Fonts (Poppins) and icons (Ionicons SVGs in `assets/icons/`) are served from this repo, so nothing loads from Google or unpkg.
