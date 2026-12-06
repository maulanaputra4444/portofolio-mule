const collections = {
  main: {
    cover: photos.robotics[7],
    teaser: 'The projects I focus on most.',
    description: 'I build these projects to learn new skills, develop ideas, and explore technology and media with my own resources.',
    items: ['anggatron', 'meshtastic', 'pipetin', 'muleserver', 'websites']
  },
  work: {
    cover: photos.campus[1],
    teaser: 'Projects for clients, organizations, and submissions.',
    description: 'A selection of event documentation and collaborative music projects.',
    items: ['campus', 'santunan', 'agony', 'seandainya']
  },
  other: {
    cover: photos.personal.at(-1),
    teaser: 'Side projects, hobbies, and experiments.',
    description: 'Street photographs and personal music work from outside my main projects.',
    items: ['street', 'personal']
  }
};
const navPaths = {
  home: 'M3 10.5 12 3l9 7.5 M5.5 9v11h5v-6h3v6h5V9',
  left: 'm15 5-7 7 7 7', right: 'm9 5 7 7-7 7'
};
function navButton(route, icon, label) {
  return `<a href="#${route}" class="nav-icon" aria-label="${label}" title="${label}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${navPaths[icon]}"/></svg></a>`;
}
function categoriesView() {
  return '<nav class="collection-picker" aria-label="Project collections">'+Object.entries(collections).map(([id,c])=>
    `<a class="collection-card" href="#${id}"><img src="assets/${c.cover}" alt=""><span class="collection-teaser">${c.teaser}</span><strong>${id}</strong></a>`
  ).join('')+'</nav>';
}
function orbitView(id) {
  const collection=collections[id];
  const tiles=collection.items.map((key,index)=>{
    const p=projects[key], image=p.cover||p.images?.[0];
    const face=image?`<img class="orbit-image" src="assets/${image}" alt="" draggable="false">`:`<span class="orbit-monogram">${p.title.slice(0,2).toUpperCase()}</span>`;
    return `<button type="button" class="orbit-item" data-orbit-item="${index}" data-key="${key}" data-clickable aria-label="${p.title}"><span class="orbit-item-inner">${face}</span></button>`;
  }).join('');
  return `<div class="orbit-container" data-draggable data-intro><svg data-orbit-svg class="orbit-path-svg" aria-hidden="true"><path data-orbit-path data-orbit-stroke d="M 170 500 A 330 230 0 1 0 830 500 A 330 230 0 1 0 170 500" transform="rotate(-15 500 500)" fill="none" stroke="#66717d"/></svg><div class="orbit-center-content"><h1>${id}</h1></div>${tiles}</div><aside class="collection-caption"><strong></strong><p>${collection.description}</p></aside>`;
}
function mountOrbit(board,id) {
  const root=board.querySelector('.orbit-container');
  const c=collections[id], caption=board.querySelector('.collection-caption');
  function preview(key) {
    const p=projects[key];
    caption.querySelector('strong').textContent=p?.title||'';
    caption.querySelector('p').textContent=p?.copy||c.description;
    root.classList.toggle('previewing',Boolean(p));
  }
  root.addEventListener('pointerover',e=>preview(e.target.closest('[data-key]')?.dataset.key));
  root.addEventListener('pointerleave',()=>preview());
  root.addEventListener('focusin',e=>preview(e.target.closest('[data-key]')?.dataset.key));
  root.addEventListener('focusout',e=>{if(!root.contains(e.relatedTarget))preview();});
  const engine=createEngine(root,{current:{
    baseWidth:1000,rotation:-15,duration:52,itemSize:116,direction:'normal',fill:true,
    pathWidth:1,pathDash:0,easing:'linear',paused:false,depth:.32,hoverScale:1.14,hoverSpeed:0,
    draggable:true,clickToFront:false,alignToPath:false,intro:true,sources:c.items,
    onItemClick(index){history.pushState({overlay:true},'','#'+id+'/'+c.items[index]);render();}
  }},()=>{});
  engine.refresh();
  return engine;
}
