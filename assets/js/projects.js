/*
 * Portfolio projects — one makeProject({...}) record per card.
 *
 * Where to put files:  assets/images/portfolio/public/<folder>/
 *   cover:  the card image (and the first image in the viewer), e.g. 'cover.jpg'
 *   thumb:  optional card-only image, not repeated in the viewer
 *   media:  makeMedia('<folder>', ['1.jpg','2.png','video1.mp4', ...]) — images and videos, in order
 *
 * Fields:
 *   id        unique slug, also used in portfolioDisplayOrder
 *   number    small code on the card, e.g. 'P01'
 *   category  'personal' or 'notes' — must match a data-category-filter button in index.html
 *   tag       short uppercase line under the title
 *   title     { zh:'…', en:'…' }
 *   intro     { zh:'…', en:'…' } — paragraph shown in the project viewer
 *   references  optional [{ label:'…', url:'…' }] — links shown in the viewer
 *
 * The two records below are starters taken from the resume; replace or delete them.
 */
const assetRoot = './assets/images/portfolio/public/';
const makeMedia = (folder, files) => files.map(file => {
  const src = `${assetRoot}${folder}/${file}`;
  return { type:/\.(mp4|webm|mov|m4v)$/i.test(file) ? 'video' : 'image', src };
});
const makeProject = ({ id, number, folder, category, title, intro, cover, thumb, media = [], tag, story, references }) => {
  const resolvedCover = cover ? `${assetRoot}${folder}/${cover}` : thumb ? `${assetRoot}${folder}/${thumb}` : media.find(item => item.type === 'image')?.src || media[0]?.src || '';
  const coverNamedAsThumb = /^thumb\./i.test(cover || '');
  const thumbnailOnly = Boolean(thumb) || coverNamedAsThumb;
  const cardCover = thumb ? `${assetRoot}${folder}/${thumb}` : resolvedCover;
  const displayCover = cover && !coverNamedAsThumb ? `${assetRoot}${folder}/${cover}` : thumbnailOnly ? '' : resolvedCover;
  const coverType = /\.(mp4|webm|mov|m4v)$/i.test(displayCover) ? 'video' : 'image';
  return {
    id, number, category, tag, title, cover:cardCover, coverInGallery:Boolean(cover && !coverNamedAsThumb) || !thumbnailOnly, media, references,
    breakdown:story ? { ...story, intro:story.intro || intro } : {
      intro,
      heroMedia:displayCover ? [{ type:coverType, src:displayCover, caption:title }] : [],
      sequenceMedia:media.filter(item => item.src !== displayCover)
    }
  };
};

// Card order on the page (by id). Projects not listed here go to the end.
const portfolioDisplayOrder = ['unity-ai-ar-vr','postgresql-logical-replication'];
const portfolioDisplayRank = new Map(portfolioDisplayOrder.map((id,index) => [id,index]));
const rankOf = id => (portfolioDisplayRank.has(id) ? portfolioDisplayRank.get(id) : portfolioDisplayOrder.length);

window.portfolioProjects = [
  makeProject({
    id:'unity-ai-ar-vr', number:'P01', folder:'01-unity-ai-ar-vr', category:'personal',
    tag:'UNITY · AI · AR · VR', // add cover:'cover.jpg' once the image is in the folder
    title:{ zh:'Unity 应用：AI 赛车、AR 与 VR 演示', en:'Unity Applications — AI Race, AR & VR Demos' },
    intro:{
      zh:'游戏设计与编程练习，包括 AI 管理与 AI NPC 行为；基于 ARCore 的安卓 AR 应用，可在识别到的平面上生成 3D 物体并进行移动、旋转和缩放；基于 Oculus XR 插件的 VR 场景，支持用 VR 手部与模型交互、连续移动以及带目标预览的传送。',
      en:'Game design and programming including AI management and AI NPC behaviors; an Android AR app built with ARCore that spawns 3D objects on detected flat surfaces with move, rotate and scale manipulation; and a VR scene using the Oculus XR plugin with VR-hand interaction, continuous movement and destination-preview teleportation.'
    },
    references:[
      { label:'3D AI Race Demo', url:'https://drive.google.com/file/d/1zInK7OWcIODfY4pLpxi5t9i2F09PTjB0/view?usp=sharing' },
      { label:'AR Demo', url:'https://youtube.com/shorts/TuxqPowOQ20' },
      { label:'VR Demo', url:'https://youtu.be/XgzmbaefqVMx' }
    ]
  }),
  makeProject({
    id:'postgresql-logical-replication', number:'N01', folder:'02-postgresql-notes', category:'notes',
    tag:'POSTGRESQL · DATABASE · ARTICLE',
    title:{ zh:'PostgreSQL 逻辑复制：优势与搭建步骤', en:'PostgreSQL Logical Replication — Advantages & Setup' },
    intro:{
      zh:'在 Hornetlabs 实习期间撰写的技术文章，介绍 PostgreSQL 逻辑复制的优势，并逐步讲解搭建过程。（英文原文）',
      en:'A technical article written during my internship at Hornetlabs, covering the advantages of PostgreSQL logical replication and a step-by-step setup.'
    },
    references:[
      { label:'Read the article', url:'https://www.highgo.ca/2021/02/24/postgresql-logical-replication-advantage-and-step-by-step-set-up/' }
    ]
  })
].sort((a, b) => rankOf(a.id) - rankOf(b.id));
