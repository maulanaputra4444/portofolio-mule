// Project keys are used in URLs and collection lists. Media filenames here are relative to assets/.
const projects = {
  korea: { title: 'Korea', group: 'milestones', images: photos.korea, document: 'scientific-achievement.pdf', copy: 'Scientific Achievement Award · Global Gifted Problem Solving Skill Improvement Camp · June 2023.' },
  robotics: { title: 'Robotics workshop', group: 'milestones', images: photos.robotics, copy: 'Building, wiring and testing small robots together.' },
  putrajaya: { title: 'Putrajaya Robotik Games', group: 'milestones', document: 'putrajaya.pdf', cover: 'putrajaya-cover.webp', copy: 'Speed Sumo · Malaysia' },
  // Gallery images, external links, recordings and model IDs are optional for each project.
  robotobo: {
    title: 'Robotobo', images: ['robotobo.webp', 'robotobo-otto.webp'],
    copy: 'Robotobo was a collaboration between TOBO, SPICE and OXLAB. I worked on programming, CAD design and engineering.',
    links: [['View schematic', 'assets/robotobo.pdf']]
  },
  'freelance-edits': {
    title: 'Freelance Edits', images: photos.freelance,
    copy: 'A selection of freelance edits I made for clients.'
  },
  mabim: {
    title: 'Mabim 2026', images: ['mabim.webp'],
    copy: 'I worked on the documentation team for MabimVoks UI 2026.',
    links: [['View photos on Google Drive', 'https://drive.google.com/drive/folders/1ZmKL_fExEDSBTL0eoEEnQhD505ogtCw3?usp=drive_link']]
  },
  'game-composer': {
    title: 'Game Composer (Again, Pan)', images: ['again-pan.webp'],
    copy: 'I composed music for Again, Pan for GameJam+.',
    recordings: [['Menu', 'menu.wav'], ['Menu 1', 'menu1.wav'], ['Slash', 'slash.wav']],
    links: [['View pitch deck', 'assets/again-pan.pdf']]
  },
  bands: {
    title: 'Bands (Quincent, The Jorts)', images: photos.quincent,
    copy: 'My band side projects, Quincent and The Jorts.',
    recordings: [['Quincent — Agony', 'agony.mp3'], ['Quincent — Seandainya', 'seandainya.mp3']],
    links: [['The Jorts on Instagram', 'https://www.instagram.com/curiousjorts/']]
  },
  anggatron: { title: 'Anggatron', group: 'tech', mark: 'Anggatron', copy: 'Robotics and IoT project.' },
  meshtastic: {
    title: 'LoRa Meshtastic', group: 'tech', model: 'radio', cover: 'radio.webp',
    images: ['main-lab.webp'], summary: 'A 915 MHz mesh node for off-grid messaging.',
    copy: 'I built a mesh node with an ESP32 and a 915 MHz RFM95W radio running Meshtastic DIY V1 firmware. The nodes pass text messages between them without relying on cell towers.'
  },
  pipetin: {
    title: 'Pipetin', group: 'tech', images: ['pipetin.webp', 'pipetin-logo.webp'],
    copy: 'I worked on an IoT device for monitoring temperatures in a lab.'
  },
  muleserver: {
    title: 'Home Server', group: 'tech', model: 'tower', cover: 'tower.webp',
    images: ['prodesk.webp', 'server-dashboard.webp', 'server-terminal.webp'],
    copy: 'I use an HP ProDesk 400 G2 MT running Debian 13 to host file syncing, media streaming and game servers at home.'
  },
  websites: {
    title: 'Web Design', group: 'tech', images: ['portfolio-home.webp', 'portfolio-menu.webp'],
    copy: 'I designed this portfolio in Penpot and built it as a single interactive page.',
    links: [['Open portfolio', './index.html#home']]
  },
  campus: {
    title: 'Jelajah Kampus', group: 'photography', cover: 'campus-logo.webp', images: photos.campus,
    copy: 'I worked on the documentation team for Jelajah Kampus.',
    links: [['View post on Instagram', 'https://www.instagram.com/p/DFom8ebzwc5/']]
  },
  santunan: { title: 'Santunan', group: 'photography', images: photos.santunan, copy: 'A selection from the Santunan event.' },
  street: { title: 'Street photography', group: 'photography', images: photos.street, copy: 'A street gathering documented across three frames.' },
  personal: { title: 'Solo Project (Music and Audio)', group: 'audio', images: photos.personal, copy: 'My personal music project.', links: [['Listen on YouTube', 'https://www.youtube.com/channel/UCJpAYtJVcbcpwzwUlyt1acA']] },
  agony: { title: 'Agony', group: 'audio', cover: photos.quincent.at(-1), images: [photos.quincent.at(-1)], track: 'agony.mp3', copy: 'A single by Quincent.' },
  seandainya: { title: 'Seandainya', group: 'audio', images: photos.quincent.slice(0,-1), track: 'seandainya.mp3', copy: 'A cover by Quincent.' }
};
const groups = { tech: 'Tech', photography: 'Photography and Editing', audio: 'Audio and Music' };
// Board IDs stay stable for bookmarked URLs, even when their visible menu labels change.
const mainLinks = ['about','milestones','projects','cv'];
const valid = new Set(['home','menu',...mainLinks,...Object.keys(groups),...Object.keys(collections)]);
const stage = document.querySelector('#stage');
const modal = document.querySelector('#detail');
const story = document.querySelector('#story');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let board = null;
let current = '';
let activeProject = '';
let closeTimer;
let lastCard;
const link = (id,label,cls='') => `<a href="#${id}" class="${cls}">${label}</a>`;
const portrait = '<span class="portrait-frame"><img class="portrait" src="assets/portrait.webp" alt="Black-and-white portrait of Maulana Putra Wibawa"></span>';
const socialLinks = [
 // Each row supplies the icon filename prefix, accessible label, destination and visible text.
 ['linkedin','LinkedIn','https://www.linkedin.com/in/maulana-putra-223973207','Maulana Putra Wibawa'],
 ['instagram','Instagram','https://www.instagram.com/maulanaputra4444/','maulanaputra4444'],
 ['whatsapp','WhatsApp','https://wa.me/6281389303662','+62 813 8930 3662'],
 ['mail','Email','mailto:maulanaputra4444@gmail.com','maulanaputra4444@gmail.com']
];
const boardNames={about:'about me',milestones:'experience',cv:'cv'};
let orbitEngine;
let stopBoardBackground;
// Choose navigation destinations from the current board and its sibling boards.
function controls(id) {
 const nested=Object.hasOwn(collections,id)||Object.hasOwn(groups,id);
 const siblings=Object.hasOwn(collections,id)?Object.keys(collections):Object.hasOwn(groups,id)?Object.keys(groups):mainLinks;
 const next=siblings[(siblings.indexOf(id)+1)%siblings.length];
 const back=nested?'projects':(siblings[siblings.indexOf(id)-1]||'menu');
 return `<nav class="controls icon-nav" aria-label="Board navigation">${navButton('menu','home','Dashboard')}${navButton(back,'left','Back to '+(boardNames[back]||back))}${navButton(next,'right','Next: '+(boardNames[next]||next))}</nav>`;
}
// Cards use a photo when one exists and a typographic cover when it does not.
function tile(href,title,image,mark='') {
 const visual = image ? `<img src="assets/${image}" alt="">` : `<span aria-hidden="true" class="typecover">${mark.replaceAll('<','&lt;')}</span>`;
 return link(href, visual+`<span class="caption">${title}</span>`,'card');
}
// The original discipline galleries select projects by their group field.
function records(group) { return Object.entries(projects).filter(([,p])=>p.group===group); }
// Include both the group and project key so a gallery detail can be bookmarked.
function projectTile(id,p) { return tile(p.group+'/'+id,p.title,p.cover||p.images?.[0],p.mark||p.title); }
const bendsCanvas = '<canvas class="effect bends" aria-hidden="true"></canvas>';
// Photos are display-only. Only the separate certificate links open a document.
const experiences = [
 {title:'VONTASTIC Founding Member', description:'VONTASTIC is the robotics club of SMAN 2 Cibinong, founded in <strong>2023</strong>.', image:'assets/experience-vontastic.webp', alt:'Wiring two small wheeled robots at a workbench'},
 {title:'APEC Workshop in South Korea', description:'Joined <strong>APEC Summer Camp</strong> as part of a problem-solving workshop using robotics <strong>(2023)</strong>.', certificate:'scientific-achievement.pdf', image:'assets/experience-apec.webp', alt:'Students at the 2023 Global Gifted Problem Solving Camp'},
 {title:'International Robotic Competition', description:'Won <strong>3 gold medals</strong> at the Putrajaya Robotic Games in Malaysia <strong>(2023)</strong>.', certificate:'putrajaya.pdf', image:'assets/experience-prg.webp', alt:'Gold award presentation at the Putrajaya Robotic Games'},
 {title:'IPB Music Of Vocation Member', description:'Music Division staff member <strong>(2024–2025)</strong>.', image:'assets/experience-mov.webp', alt:'Music of Vocation logo'}
];
// Keep the accessible title inside the photo panel and the description and certificate below it.
function experienceContent() {
 const cards=experiences.map(({title,description,certificate,image,alt},index)=>
  `<li class="experience-card" style="--order:${index}">
   <div class="experience-image"><img src="${image}" alt="${alt}" draggable="false"><h2>${title}</h2></div>
   <div class="experience-copy"><p>${description}</p>
   ${certificate?`<a class="experience-certificate" href="assets/${certificate}" target="_blank" rel="noopener" aria-label="View certificates for ${title}">View Certificates</a>`:''}</div>
  </li>`).join('');
 return `<canvas class="dark-veil-canvas" aria-hidden="true"></canvas>${controls('milestones')}<div class="experience-layout"><h1>Experience</h1><ul class="experience-grid">${cards}</ul></div>`;
}
// The profile owns its biography, skill names and labeled tool icons. Icon files live in assets/tools/.
function aboutContent() {
 const skills = ['Creative Media', 'Sysadmin', 'CAD Modelling', 'Robotics', 'Music & Audio Producer'];
 const tools = [
  ['Adobe Premiere', 'adobe-premiere-pro'], ['Canva', 'canva'], ['Adobe Illustrator', 'adobe-illustrator'],
  ['CapCut', 'capcut'], ['DaVinci Resolve', 'davinci-resolve'], ['Figma', 'figma'],
  ['FreeCAD', 'freecad'], ['Antigravity', 'google-antigravity'], ['Open Code', 'opencode'],
  ['Ollama', 'ollama'], ['Cubase', 'cubase'], ['VS Code', 'visual-studio-code']
 ];
 return `<article class="profile">
  <header class="profile-intro"><h1>about me</h1>
   <p>I'm <strong>Maulana Putra Wibawa</strong>, a Media Production student at Universitas Indonesia. Driven by curiosity, I spend my time bridging tech and art: building gadgets, coding web apps, disassembling electronics, shooting photos, editing, and making music.</p>
  </header>
  <section class="profile-skills"><h2>Skills</h2><ul>${skills.map(skill=>`<li>${skill}</li>`).join('')}</ul></section>
  <section class="profile-tools"><h2>Tools</h2><ul>${tools.map(([label,icon])=>`<li><img src="assets/tools/${icon}.svg" alt=""><span>${label}</span></li>`).join('')}</ul></section>
  ${link('projects','explore my projects →','profile-projects')}
 </article>`;
}
// Build the HTML for one board. Effects are mounted later, once their canvases have measurable dimensions.
function content(id) {
 if(id==='home') return `<button class="entry" aria-label="Enter portfolio">${portrait}<span class="identity"><strong class="warp-title"><b>Portofolio</b><canvas class="effect" aria-hidden="true"></canvas></strong><span>Maulana Putra Wibawa</span></span><span class="prompt">click anything to continue...</span></button>`;
 if(id==='menu') return bendsCanvas+('<nav class="controls icon-nav" aria-label="Home navigation">'+navButton('home','home','Back to home')+'</nav>')+`<div class="socials">${socialLinks.map(([icon,label,url,text])=>`<a href="${url}" aria-label="${label}: ${text}" ${icon==='mail'?'':'target="_blank" rel="noopener"'}><img src="assets/${icon}-mark.svg" alt="">${text}</a>`).join('')}</div><nav class="menu" aria-label="Main menu">${mainLinks.map(x=>link(x,boardNames[x]||x)).join('')}</nav>`;
 if(id==='about') return bendsCanvas+controls(id)+portrait+aboutContent();
 if(id==='projects') return controls(id)+categoriesView();
 if(Object.hasOwn(collections,id)) return '<canvas class="threads-canvas" aria-hidden="true"></canvas>'+controls(id)+orbitView(id);
 if(id==='milestones') return experienceContent();
 // Keep the page preview static. Both actions use the same original résumé.
 if(id==='cv') return controls(id)+`<div class="inner">
  <h1>cv</h1>
  <img class="cv-preview" src="assets/maulana-cv.png" alt="Maulana Putra Wibawa’s CV. Open the PDF to read the full document or zoom in.">
  <div class="cv-actions">
   <a href="assets/maulana-cv.pdf" target="_blank" rel="noopener">Open PDF ↗</a>
   <a class="download" href="assets/maulana-cv.pdf" download="Maulana Putra Wibawa-resume.pdf">Download CV ↓</a>
  </div>
 </div>`;
 return controls(id)+`<div class="field"><h1 aria-label="${groups[id]}">${({tech:'tech',photography:'dokum',audio:'audio'})[id]}</h1>${records(id).map(([key,p],i)=>`<div class="float" style="--delay:-${i*.8}s">${projectTile(key,p)}</div>`).join('')}</div>`;
}
// Stop audio immediately, then clear the dialog and restore focus after the exit animation.
let releaseViewer;
function closeDetail(){
 if(!modal.open||modal.classList.contains('leaving')) return;
 modal.querySelector('audio')?.pause();
 releaseViewer?.();
 modal.classList.add('leaving');
 closeTimer=setTimeout(()=>{modal.close();modal.classList.remove('leaving');story.replaceChildren();if(lastCard?.isConnected)lastCard.focus({preventScroll:true});},reduced.matches?0:210);
}
// Populate the persistent dialog from one project record, including only the media that record supplies.
function showDetail(key){
 clearTimeout(closeTimer);modal.classList.remove('leaving');
 const p=projects[key];
 lastCard=board.querySelector(`[data-key="${key}"]`)||board.querySelector(`a[href="#${current}/${key}"]`);
 releaseViewer?.();
 const links = p.links || (p.document ? [['View certificate', 'assets/'+p.document]] : []);
 story.innerHTML = `<h2 id="detail-title">${p.title}</h2>` +
  (p.copy ? `<p>${p.copy}</p>` : '') +
  links.map(([label,url]) => `<a class="certificate" href="${url}" target="_blank" rel="noopener">${label} ↗</a>`).join('');
 // One player per project keeps clips mutually exclusive and loads audio only on demand.
 if (p.recordings || p.track) {
  const tracks = p.recordings || [[p.title, p.track]];
  if (tracks.length > 1) {
   story.insertAdjacentHTML('beforeend', `<label>Recording <select class="track-picker">${tracks.map(([name,file]) =>
    `<option value="${file}">${name}</option>`).join('')}</select></label>`);
  }
  const audio = document.createElement('audio');
  audio.controls = true;
  audio.preload = 'none';
  audio.src = 'assets/' + tracks[0][1];
  audio.setAttribute('aria-label', p.title);
  story.append(audio);
  const picker = story.querySelector('select');
  if (picker) picker.onchange = () => { audio.src = 'assets/' + picker.value; };
 }
 if(!modal.open)modal.showModal();
 releaseViewer = showGallery(story, p);
 modal.scrollTop=0;
}
// Read #board/project. A board change replaces the section; a project-only change updates the dialog in place.
function render(){
 const [raw,key]=location.hash.slice(1).split('/');
 const id=valid.has(raw)?raw:'home';
 const project=Object.hasOwn(projects,key)&&(projects[key].group===id||collections[id]?.items.includes(key))?key:'';
 if(id!==current){
  const old=board;
  const releaseOldBackground=stopBoardBackground;
  stopBoardBackground=null;
  orbitEngine?.destroy(); orbitEngine=null;
  board=document.createElement('section'); board.className='board '+(id==='menu'?'dashboard':id);board.tabIndex=-1;board.setAttribute('aria-label',groups[id]||id);board.innerHTML=content(id);
  stage.append(board);
  mountEffect(board,id);
  if(id==='milestones'){
   stopBoardBackground=mountDarkVeil(board,{
    color:'#6c7e9a',speed:0.35,scale:1.1,glow:0.5,grain:0.07,
    mouseInteraction:false,mouseStrength:0.55
   });
  }
  if(Object.hasOwn(collections,id)){
   orbitEngine=mountOrbit(board,id);
   // Project B uses the Silk preset on all three collections.
   stopBoardBackground=mountThreads(board, {
     color: getComputedStyle(board).getPropertyValue('--collection-'+id).trim(),
     lineCount: 40, thickness: 1.3, softness: 1.2,
     amplitude: 1.4, distance: 0.15, waves: 1.65,
     speed: 0.25, split: 0, fray: 0.5,
     angle: -20, taper: 1, brightness: 1.45,
     parting: 0, fade: 0, opacity: 0.2,
     seed: 0, enableMouseInteraction: false
   });
  }
  // Disable input on the outgoing board immediately, but keep its background alive until the crossfade finishes.
  if(old){
   old.inert=true;old.setAttribute('aria-hidden','true');
   const duration=reduced.matches?0:400;
   board.animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration,easing:'ease-out'});
   old.animate([{opacity:1},{opacity:0}],{duration}).finished.then(()=>{releaseOldBackground?.();old.remove();});
  }
  current=id;board.focus({preventScroll:true});
  document.title=(groups[id]||({home:'Portofolio',menu:'Dashboard',cv:'CV'})[id]||id)+' — Maulana Putra Wibawa';
 }
 if(project){if(project!==activeProject||!modal.open)showDetail(project);}
 else closeDetail();
 activeProject=project;
}
// Go back when the visitor opened an overlay here. For a direct detail URL, replace it with the parent board URL.
function dismiss(){
 if(history.state?.overlay)history.back();
 else {history.replaceState(null,'','#'+current);render();}
}
// Reuse one short audio clip. Restart it on rapid presses so clicks stay in sync with navigation.
const buttonSound = new Audio('assets/notch.wav');
buttonSound.preload = 'auto';
function playButtonSound() {
 buttonSound.currentTime = 0;
 buttonSound.play().catch(() => {}); // Navigation still works if the browser blocks audio.
}
// Home uses its own sound for both pointer and keyboard entry. Play during the gesture to allow browser audio.
const introSound = new Audio('assets/introporto.wav');
introSound.preload = 'auto';
function enterPortfolio() {
 if (location.hash === '#menu') return;
 introSound.currentTime = 0;
 introSound.play().catch(() => {});
 location.hash = 'menu';
}
// Delegate hover feedback so links and buttons added during navigation work immediately.
const hoverSound = new Audio('assets/666herohero-click-21156.mp3');
hoverSound.preload = 'auto';
document.addEventListener('pointerover', event => {
 if (event.pointerType === 'touch' || event.buttons) return;
 const control = event.target.closest('a[href], button:enabled');
 // Moving from an icon to its label is still the same hover.
 if (!control || (event.relatedTarget instanceof Node && control.contains(event.relatedTarget))) return;
 hoverSound.currentTime = 0;
 hoverSound.play().catch(() => {}); // Browsers may require a user gesture before allowing audio.
});
// Native links and buttons emit one click for mouse, touch or keyboard activation.
// Orbit buttons play from their activation callback so dragging an item does not make a sound.
document.addEventListener('click', event => {
 const control = event.target.closest('a[href], button:enabled');
 if (control && !control.matches('.entry, [data-orbit-item]')) playButtonSound();
});
// Delegate clicks to the persistent stage so newly rendered cards do not need separate click listeners.
stage.addEventListener('click',event=>{
 if(current==='home'){event.preventDefault();enterPortfolio();return;}
 const card=event.target.closest('a[href*="/"]');
 if(card?.hash.startsWith('#'+current+'/')&&!event.ctrlKey&&!event.metaKey){
  event.preventDefault();history.pushState({overlay:true},'',card.hash);render();
 }
});
document.addEventListener('keydown',e=>{if(current==='home'&&!e.repeat){e.preventDefault();enterPortfolio();}});
modal.addEventListener('cancel',e=>{e.preventDefault();dismiss();});
modal.addEventListener('click',e=>{if(e.target===modal)dismiss();});
document.querySelector('#dismiss').addEventListener('click',dismiss);
// Handle direct hash links as well as browser Back and Forward navigation.
window.addEventListener('hashchange',render);
window.addEventListener('popstate',render);
render();
