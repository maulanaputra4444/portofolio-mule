// Project A reads covers and teasers here. Project B uses the same collection keys and the ordered project IDs in items.
const collections = {
  main: {
    cover: 'main-lab.webp',
    teaser: 'The projects I focus on most.',
    description: 'I build these projects to learn new skills, develop ideas, and explore technology and media with my own resources.',
    items: ['meshtastic', 'websites', 'muleserver']
  },
  work: {
    cover: photos.campus[1],
    teaser: 'Projects for clients, organizations, and submissions.',
    description: 'Robotics, campus events, freelance editing, and volunteer work.',
    items: ['robotobo', 'pipetin', 'campus', 'mabim', 'smavo-in-action', 'freelance-edits', 'volunteer']
  },
  other: {
    cover: photos.personal.at(-1),
    teaser: 'Side projects, hobbies, and experiments.',
    description: 'Game music, bands, solo recordings, and stage productions.',
    items: ['game-composer', 'bands', 'personal', 'uiartx', 'prorientation']
  }
};
const navPaths = {
  home: 'M3 10.5 12 3l9 7.5 M5.5 9v11h5v-6h3v6h5V9',
  left: 'm15 5-7 7 7 7', right: 'm9 5 7 7-7 7'
};
// Give the icon-only link a descriptive accessible name and a real hash destination.
function navButton(route, icon, label) {
  return `<a href="#${route}" class="nav-icon" aria-label="${label}" title="${label}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${navPaths[icon]}"/></svg></a>`;
}
// Penpot text offsets, baselines, font sizes and advances in the 385-unit card.
const categoryType = {
  main: [-18, 137.67, 114.099, 336.94],
  work: [-15.31, 141.67, 120.629, 365.61],
  other: [-21.21, 145.89, 119.142, 388.40]
};
// Use the Penpot card coordinate system to preserve the intentionally cropped letterforms as the card resizes.
function categoryTitle(id) {
  const [x, baseline, size, advance] = categoryType[id];
  return `<svg class="category-title" viewBox="0 0 385 134" aria-hidden="true"><text x="${x}" y="${baseline}" font-size="${size}" dominant-baseline="ideographic" textLength="${advance}" lengthAdjust="spacingAndGlyphs">${id}</text></svg>`;
}
// Each category links to its orbit board. CSS reveals the teaser on hover or keyboard focus.
function categoriesView() {
  return '<nav class="collection-picker" aria-label="Project collections">'+Object.entries(collections).map(([id,c])=>
    `<a class="collection-card" href="#${id}" aria-label="${id}: ${c.teaser}"><img src="assets/${c.cover}" alt=""><span class="collection-teaser">${c.teaser}</span>${categoryTitle(id)}</a>`
  ).join('')+'</nav>';
}
// Create the ellipse, central title, project buttons and caption before starting the motion engine.
function orbitView(id) {
  const collection=collections[id];
  const tiles=collection.items.map((key,index)=>{
    const p=projects[key], image=p.cover||p.images?.[0];
    // The two hardware cards share a renderer and retain their still covers without WebGL.
    const face=p.model ? `<canvas data-model="${p.model}" width="320" height="320" style="background-image:url(assets/${image})"></canvas>` : image?`<img class="orbit-image" src="assets/${image}" alt="" draggable="false">`:`<span class="orbit-monogram">${p.title.slice(0,2).toUpperCase()}</span>`;
    return `<button type="button" class="orbit-item" data-orbit-item="${index}" data-key="${key}" data-clickable aria-label="${p.title}"><span class="orbit-item-inner">${face}</span></button>`;
  }).join('');
  return `<div class="orbit-container" data-draggable data-intro><svg data-orbit-svg class="orbit-path-svg" aria-hidden="true"><path data-orbit-path data-orbit-stroke d="M 170 500 A 330 145 0 1 0 830 500 A 330 145 0 1 0 170 500" transform="rotate(-15 500 500)" fill="none" stroke="#66717d"/></svg><div class="orbit-center-content"><h1>${id}</h1></div>${tiles}</div><aside class="collection-caption"><strong></strong><p>${collection.description}</p></aside>`;
}
// Bind the engine to this board only. The router destroys it when the visitor leaves.
function mountOrbit(board,id) {
  const root=board.querySelector('.orbit-container');
  const c=collections[id], caption=board.querySelector('.collection-caption');
  // Show the active project description, then restore the collection introduction when the pointer or focus leaves.
  function preview(key) {
    const p=projects[key];
    caption.querySelector('strong').textContent=p?.title||'';
    caption.querySelector('p').textContent=p ? (p.summary || p.copy || '') : c.description;
    root.classList.toggle('previewing',Boolean(p));
  }
  root.addEventListener('pointerover',e=>preview(e.target.closest('[data-key]')?.dataset.key));
  root.addEventListener('pointerleave',()=>preview());
  root.addEventListener('focusin',e=>preview(e.target.closest('[data-key]')?.dataset.key));
  root.addEventListener('focusout',e=>{if(!root.contains(e.relatedTarget))preview();});
  const engine=createEngine(root,{current:{
    baseWidth:1000,rotation:-15,duration:52,itemSize:136,direction:'normal',fill:true,
    pathWidth:1,pathDash:0,easing:'linear',paused:false,depth:.95,hoverScale:1.14,hoverSpeed:0,
    draggable:true,clickToFront:false,alignToPath:false,intro:true,sources:c.items,
    onItemClick(index){playButtonSound();history.pushState({overlay:true},'','#'+id+'/'+c.items[index]);render();}
  }},()=>{});
  engine.refresh();
  const stopModels = animateModels(root);
  return { destroy() { stopModels(); engine.destroy(); } };
}
