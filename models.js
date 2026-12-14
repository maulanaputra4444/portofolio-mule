// The coordinates below are local to each model. Project them again after every rotation.
const hardware = {
  radio: {
    build: buildRadio, yaw: -.27, pitch: -.56,
    markers: [
      ['ESP32', [-10, -15, 3], '2.4 GHz Wi-Fi and Bluetooth · Runs Meshtastic DIY V1.'],
      ['RFM95W', [18, -15, 3], '915 MHz LoRa transceiver · Sends and receives mesh packets.']
    ]
  },
  tower: {
    build: buildTower, yaw: .58, pitch: .2,
    markers: [
      ['HP ProDesk 400 G2 MT', [0, 3, 36], 'Core i3-4160 at 3.60 GHz · 11.62 GiB usable RAM · Debian 13']
    ]
  }
};

// This GLB has one untransformed, non-shared triangle list with RGB vertex colors.
// Read its accessors directly so opening the site from disk needs no network request.
function buildRadio() {
  const bytes = Uint8Array.from(atob(meshtasticGLB), c => c.charCodeAt(0));
  const end = 20 + new DataView(bytes.buffer).getUint32(12, true);
  const gltf = JSON.parse(new TextDecoder().decode(bytes.subarray(20, end)));
  const primitive = gltf.meshes[0].primitives[0];
  function attribute(index, Type, size) {
    const accessor = gltf.accessors[index];
    const view = gltf.bufferViews[accessor.bufferView];
    const offset = end + 8 + (view.byteOffset || 0) + (accessor.byteOffset || 0);
    return new THREE.BufferAttribute(new Type(bytes.buffer, offset, accessor.count * size), size);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', attribute(primitive.attributes.POSITION, Float32Array, 3));
  geometry.setAttribute('color', attribute(primitive.attributes.COLOR_0, Float32Array, 3));
  geometry.setIndex(attribute(primitive.indices, Uint32Array, 1));
  geometry.center();
  geometry.computeVertexNormals();
  return new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({vertexColors:true, side:THREE.DoubleSide}));
}

// Reconstruct the ProDesk enclosure from the supplied front three-quarter photograph.
// All parts use the same unit cube. The fascia has real depth when seen from the side.
function buildTower() {
  const tower = new THREE.Group();
  const cube = new THREE.BoxGeometry();
  const finishes = new Map();
  function part(color, x, y, z, width, height, depth) {
    if (!finishes.has(color)) finishes.set(color, new THREE.MeshStandardMaterial({color, roughness:.55}));
    const mesh = new THREE.Mesh(cube, finishes.get(color));
    mesh.position.set(x,y,z);
    mesh.scale.set(width,height,depth);
    tower.add(mesh);
  }
  part(0x424955, 0,0,-1, 31,69,64);
  part(0x181b21, 0,0,32, 31.4,69.2,3);
  part(0x0c1015, 0,0,33.5, 29,67,1);
  for (let y=-32; y<26; y+=1.35) part(0x48515e, 0,y,34, 28,.55,.75);
  part(0x242831, 0,29,34, 27,5,1);
  part(0x0d0f14, 0,29,34.55, 25,.5,.3);
  part(0x404651, 0,-2,35, 6.5,37,1);
  part(0x1a1d22, 0,14,35.6, 4.8,2,.4);
  part(0x9be3ff, 0,14,35.85, 2,.3,.2);
  for (const y of [5,2,-1,-4]) part(0x0a0d11, 0,y,35.6, 2.6,1.3,.4);
  part(0x3c78ae, -11,-28,35, 3,4,.4);
  for (const x of [-11,11]) for (const z of [-26,26]) part(0x171b20,x,-35,z,5,2,5);
  // Draw the small circular badge at the bottom of the front strip.
  const badge = document.createElement('canvas');
  badge.width = badge.height = 128;
  const pen = badge.getContext('2d');
  pen.fillStyle = '#ccd2dc';
  pen.arc(64,64,60,0,Math.PI*2);
  pen.fill();
  pen.font = 'italic bold 82px Arial';
  pen.fillStyle = '#222832';
  pen.fillText('hp',13,87);
  const logo = new THREE.Mesh(new THREE.PlaneGeometry(4.8,4.8),
    new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(badge),transparent:true}));
  logo.position.set(0,-16,35.6);
  tower.add(logo);
  return tower;
}

// Reuse a single WebGL context for both orbit buttons and the active detail view.
let studio;
function getStudio() {
  if (studio !== undefined) return studio;
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('webgl2',{alpha:true,antialias:true});
  if (!context) return studio = null;
  const renderer = new THREE.WebGLRenderer({canvas,context,alpha:true,antialias:true});
  const camera = new THREE.OrthographicCamera(-50,50,50,-50,1,500);
  camera.position.z = 200;
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xffffff,0xcad8ff,1.55));
  const key = new THREE.DirectionalLight(0xfff7ed,2.1);
  key.position.set(-3,5,5);
  const rim = new THREE.DirectionalLight(0x9ebfff,2.7);
  rim.position.set(4,2,-3);
  scene.add(key,rim);
  const models = {};
  // An orthographic camera keeps both hardware models legible on narrow displays.
  studio = (target, id, yaw, pitch, zoom, pins = []) => {
    const model = models[id] ??= hardware[id].build();
    model.rotation.set(pitch,yaw,0,'YXZ');
    const {width,height} = target;
    if (canvas.width !== width || canvas.height !== height) renderer.setSize(width,height,false);
    const unit = (id === 'tower' ? 54 : 50) / (Math.min(width,height) * zoom);
    camera.right = width*unit;
    camera.left = -camera.right;
    camera.top = height*unit;
    camera.bottom = -camera.top;
    camera.updateProjectionMatrix();
    scene.add(model);
    renderer.render(scene,camera);
    const pen = target.getContext('2d');
    pen.clearRect(0,0,width,height);
    pen.drawImage(canvas,0,0);
    target.style.backgroundImage = 'none';
    pins.forEach((button,i) => {
      const point = new THREE.Vector3(...hardware[id].markers[i][1]);
      model.localToWorld(point).project(camera);
      button.style.left = (point.x+1)*50+'%';
      button.style.top = (1-point.y)*50+'%';
    });
    scene.remove(model);
  };
  return studio;
}

// The orbit supplies the floating motion. Slowly turn each thumbnail until a dialog opens.
function animateModels(root) {
  const cards = [...root.querySelectorAll('canvas[data-model]')];
  if (!cards.length || !getStudio()) return () => {};
  function paint() {
    if (document.hidden || (modal.open && cards.every(card => card.dataset.ready))) return;
    for (const card of cards) {
      const id = card.dataset.model;
      const {yaw,pitch} = hardware[id];
      const turn = reduced.matches ? 0 : Math.sin(performance.now()/1700)*.33;
      studio(card,id,yaw+turn,pitch,1);
      card.dataset.ready = 'true';
    }
  }
  paint();
  const timer = reduced.matches ? null : setInterval(paint,65);
  return () => clearInterval(timer);
}

// Keep the spec panel outside the canvas so markers work with touch and keyboards.
function mountHardware(host, project) {
  const id = project.model;
  const config = hardware[id];
  const draw = getStudio();
  host.innerHTML = `<div class="model-stage"><canvas tabindex="0" aria-label="${project.title}. Drag or use arrow keys to rotate."></canvas></div>
    <div class="model-tools"><button aria-label="Zoom out">−</button><button>Reset</button><button aria-label="Zoom in">+</button></div>
    <div class="model-info" aria-live="polite"></div>`;
  const stage = host.querySelector('.model-stage');
  const canvas = stage.querySelector('canvas');
  const info = host.querySelector('.model-info');
  const tools = host.querySelector('.model-tools');
  const hint = draw ? 'Drag to rotate · Select a marker for specs' : 'Select a marker for specs';
  info.textContent = hint;
  let {yaw,pitch} = config;
  let zoom = 1;
  const pins = config.markers.map(([name,,spec],index) => {
    const button = document.createElement('button');
    button.className = 'model-pin';
    button.textContent = index+1;
    button.setAttribute('aria-label',name+' specifications');
    button.setAttribute('aria-pressed','false');
    button.onclick = () => {
      const open = button.getAttribute('aria-pressed') !== 'true';
      pins.forEach(pin => pin.setAttribute('aria-pressed','false'));
      button.setAttribute('aria-pressed',String(open));
      info.textContent = open ? name+' · '+spec : hint;
    };
    stage.append(button);
    return button;
  });
  if (!draw) {
    canvas.replaceWith(Object.assign(new Image(),{src:'assets/'+project.cover,alt:project.title}));
    tools.replaceChildren(...pins);
    return;
  }
  function redraw() {
    if (!stage.clientHeight || !stage.clientWidth) return;
    const scale = Math.min(devicePixelRatio,2);
    const width = Math.round(stage.clientWidth*scale);
    const height = Math.round(stage.clientHeight*scale);
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    draw(canvas,id,yaw,pitch,zoom,pins);
  }
  // Pointer capture keeps the drag continuous when a finger leaves the object.
  let previous;
  canvas.onpointerdown = event => {
    if (!event.isPrimary) return;
    previous = event;
    canvas.setPointerCapture(event.pointerId);
  };
  canvas.onpointermove = event => {
    if (!event.isPrimary || !canvas.hasPointerCapture(event.pointerId)) return;
    yaw += (event.clientX-previous.clientX)*.012;
    pitch = clamp(pitch+(event.clientY-previous.clientY)*.012,-1.52,1.52);
    previous = event;
    redraw();
  };
  canvas.onkeydown = event => {
    if (!event.key.startsWith('Arrow')) return;
    event.preventDefault();
    yaw += (Number(event.key==='ArrowRight')-Number(event.key==='ArrowLeft'))*.16;
    pitch = clamp(pitch+(Number(event.key==='ArrowDown')-Number(event.key==='ArrowUp'))*.16,-1.52,1.52);
    redraw();
  };
  tools.firstElementChild.onclick = () => { zoom = Math.max(.6,zoom-.15); redraw(); };
  tools.lastElementChild.onclick = () => { zoom = Math.min(1.8,zoom+.15); redraw(); };
  tools.children[1].onclick = () => {
    yaw = config.yaw;
    pitch = config.pitch;
    zoom = 1;
    redraw();
  };
  const observer = new ResizeObserver(redraw);
  observer.observe(stage);
  redraw();
  return () => observer.disconnect();
}

// Hardware appears as the first slide. Photos and screenshots use the same wrapping controls.
function showGallery(container, project) {
  const images = project.images || (project.cover ? [project.cover] : []);
  const slides = project.model ? [null,...images] : images;
  if (!slides.length) return;
  const figure = document.createElement('figure');
  figure.className = 'viewer';
  figure.innerHTML = '<div class="media-frame"></div><figcaption></figcaption>';
  container.append(figure);
  const frame = figure.firstElementChild;
  const caption = figure.lastElementChild;
  let index = 0;
  let dispose;
  if (slides.length > 1) {
    caption.innerHTML = '<button aria-label="Previous slide">‹</button><span aria-live="polite"></span><button aria-label="Next slide">›</button>';
    caption.firstElementChild.onclick = () => display(index-1);
    caption.lastElementChild.onclick = () => display(index+1);
  }
  function display(next) {
    dispose?.();
    index = (next+slides.length)%slides.length;
    const src = slides[index];
    frame.classList.toggle('hardware',!src);
    if (src) {
      const image = new Image();
      image.src = 'assets/'+src;
      image.alt = project.title+', image '+(images.indexOf(src)+1);
      frame.replaceChildren(image);
    } else {
      dispose = mountHardware(frame,project);
    }
    if (slides.length>1) caption.children[1].textContent = (src ? '' : '3D · ')+(index+1)+' / '+slides.length;
  }
  display(0);
  return () => dispose?.();
}
