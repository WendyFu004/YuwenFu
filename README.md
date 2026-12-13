# Yuwen Fu — Technical Artist Portfolio

Live site: https://wendyfu004.github.io/YuwenFu/

A static, bilingual (中文 / English) portfolio. No build step: edit the files and push to `main`; GitHub Pages publishes them.
The layout is based on the MIT-licensed [vCard personal portfolio](https://github.com/codewithsadee/vcard-personal-portfolio) template (see `LICENSE`).

## Where things are

| What | File |
| --- | --- |
| Page structure, skills, timeline, contact cards | `index.html` |
| All Chinese / English text (resume bullets, labels) | `assets/js/script.js` → `translations.zh` / `translations.en` |
| Portfolio projects | `assets/js/projects.js` (instructions at the top of the file) |
| Theme colours and layout tweaks | `assets/css/site.css` (base template styles in `style.css`) |
| Resume PDFs (switch with the language) | `resume-en.pdf`, `resume-zh.pdf` |

Text in `index.html` with `data-i18n="key"` is replaced by `translations[lang][key]`, so change wording in `script.js`, not in the HTML.

## Images to replace

| Image | Path |
| --- | --- |
| Profile photo (the "YF" monogram shows until it exists) | `assets/images/profile/portrait.jpg` |
| For Honor experience / NDA card art | `assets/images/experience/ForHonor.jpg` |
| WeChat QR code (optional) | `assets/images/contact/wechat-qr.png` |
| Page background | `assets/images/background/Background.png` |
| Project covers and media | `assets/images/portfolio/public/<folder>/` |

A missing image is hidden automatically, so the page still looks complete before you add it.

## Language

The page opens in the visitor's browser language and remembers their choice. Links can force one: `?lang=zh` or `?lang=en`.

## Works in mainland China

Fonts (Poppins) and icons (Ionicons SVGs in `assets/icons/`) are served from this repo, so nothing loads from Google or unpkg.
To use a new icon, copy its SVG from the ionicons package into `assets/icons/` and write `<ion-icon name="…">`.
