'use strict';
/*
 * Turns the portfolio records in content.js (SITE_CONTENT.portfolio.projects) into the
 * objects the project cards and viewer use. Edit projects in the editor (?edit) or in content.js.
 *
 * Record fields:
 *   id, number, category ('personal' / 'notes' / any category id), tag, title {zh,en}, intro {zh,en}
 *   folder   files live in assets/images/portfolio/public/<folder>/
 *   cover    card + first viewer image (file name in the folder), optional
 *   thumb    card-only image, optional
 *   media    file names in the folder, images and videos, in order
 *   references  [{ label, url }]
 */
window.buildPortfolioProjects = (records, asset = path => path) => {
  const root = 'assets/images/portfolio/public/';
  const isVideo = file => /\.(mp4|webm|mov|m4v)(?:$|[?#])/i.test(file || '');
  const at = (folder, file) => asset(/^(https?:|data:)/.test(file) || file.startsWith('assets/') ? file : `${root}${folder}/${file}`);
  return (records || []).filter(record => record && record.id).map(record => {
    const folder = record.folder || record.id;
    const media = (record.media || []).filter(Boolean).map(file => ({ type:isVideo(file) ? 'video' : 'image', src:at(folder, file) }));
    const cover = record.cover ? at(folder, record.cover) : '';
    const thumb = record.thumb ? at(folder, record.thumb) : '';
    return {
      id:record.id,
      number:record.number || '',
      category:record.category || '',
      tag:record.tag || '',
      title:record.title || {},
      cover:thumb || cover || media.find(item => item.type === 'image')?.src || '',
      coverInGallery:Boolean(cover),
      media,
      references:(record.references || []).filter(reference => reference && reference.url),
      breakdown:{
        intro:record.intro,
        heroMedia:cover ? [{ type:isVideo(record.cover) ? 'video' : 'image', src:cover }] : [],
        sequenceMedia:media.filter(item => item.src !== cover)
      }
    };
  });
};
