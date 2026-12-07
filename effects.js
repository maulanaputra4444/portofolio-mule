// The same canvas host drives both React Bits shaders and releases its context on navigation.
function mountEffect(board, view) {
  const canvas = board.querySelector('.effect');
  if (!canvas || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, depth: false });
  if (!gl) return;
  const title = view === 'home';
  const program = gl.createProgram();
  const vertex = `#version 300 es
    out vec2 vUv;
    void main() {
      vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
      vUv = p;
      gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
    }`;
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, title ? warpFragment : bendsFragment]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  const release = () => gl.getExtension('WEBGL_lose_context')?.loseContext();
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { release(); return; }
  gl.useProgram(program);
  const uniforms = {};
  for (let i = 0; i < gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS); i++) {
    const name = gl.getActiveUniform(program, i).name;
    uniforms[name.split('[')[0]] = gl.getUniformLocation(program, name);
  }
  const about = view === 'about';
  // Shader uniforms are inputs shared by all pixels in a frame. Choose the title, About Me or dashboard settings here.
  const settings = title
    ? {uSpeed: .6, uLens: 1, uWarpStrength: .17, uWarpScale: 1, uPointerInfluence: .55, uPointerStrength: .9, uRefraction: .009, uChromatic: .45, uMotion: 1}
    : about
    ? {uSpeed: .2, uScale: 1, uFrequency: 1.2, uWarpStrength: 1, uMouseInfluence: 1, uParallax: .5, uBandWidth: 5.5, uIntensity: 1.1, uNoise: .15}
    : {uSpeed: .13, uScale: 1.5, uFrequency: .85, uWarpStrength: .84, uMouseInfluence: .24, uParallax: .22, uBandWidth: 5, uIntensity: .83, uNoise: .025};
  for (const [name, value] of Object.entries(settings)) gl.uniform1f(uniforms[name], value);
  if (!title) {
    gl.uniform1i(uniforms.uColorCount, 3);
    gl.uniform1i(uniforms.uIterations, about ? 4 : 2);
    gl.uniform1i(uniforms.uTransparent, about ? 1 : 0);
    if (about) {
      const angle = 255 * Math.PI / 180;
      const palette = ['2457aa', '516289', '000000'];
      const rgb = palette.flatMap(hex => hex.match(/../g).map(channel => parseInt(channel, 16) / 255));
      gl.uniform3fv(uniforms.uColors, rgb);
      gl.uniform2f(uniforms.uRot, Math.cos(angle), Math.sin(angle));
    } else {
      gl.uniform3fv(uniforms.uColors, [.15,.24,.34, .26,.31,.38, .13,.23,.35]);
      gl.uniform2f(uniforms.uRot, .82, .57);
    }
  }
  const texture = title ? gl.createTexture() : null;
  // Match the drawing buffer to the visible canvas. For the title, redraw the lettering into a texture at the new size.
  function resize() {
    const ratio = title ? Math.min(devicePixelRatio, 2) : Math.min(devicePixelRatio, 1, 1050 / Math.max(1,canvas.clientWidth));
    canvas.width = Math.max(1,Math.round(canvas.clientWidth * ratio));
    canvas.height = Math.max(1,Math.round(canvas.clientHeight * ratio));
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.uniform2f(title ? uniforms.uResolution : uniforms.uCanvas,canvas.width,canvas.height);
    if (!title) return;
    const ink = document.createElement('canvas');
    ink.width = canvas.width; ink.height = canvas.height;
    const ctx = ink.getContext('2d');
    const label = canvas.previousElementSibling;
    const style = getComputedStyle(label);
    ctx.scale(ratio,ratio);
    ctx.font = style.fontWeight+' '+style.fontSize+' '+style.fontFamily;
    ctx.letterSpacing = style.letterSpacing;
    ctx.fillStyle = '#fafafa';
    const metrics = ctx.measureText(label.textContent);
    const baseline = (canvas.clientHeight + metrics.actualBoundingBoxAscent - metrics.actualBoundingBoxDescent)/2;
    ctx.fillText(label.textContent,(canvas.clientWidth-metrics.width)/2,baseline);
    gl.bindTexture(gl.TEXTURE_2D,texture);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,ink);
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas); resize();
  // Refresh the Home lettering once Unbounded loads, even if the viewport size stays fixed.
  if (title) document.fonts.ready.then(() => { if (board.isConnected && !gl.isContextLost()) resize(); });
  let x=.5,y=.5,tx=.5,ty=.5,hover=0,frame=0;
  board.addEventListener('pointermove', e=>{
    const rect=canvas.getBoundingClientRect();
    tx=(e.clientX-rect.left)/rect.width; ty=1-(e.clientY-rect.top)/rect.height;
    hover=Number(tx>=0 && tx<=1 && ty>=0 && ty<=1);
  });
  board.addEventListener('pointerleave',()=>{hover=0;tx=ty=.5;});
  // Pinch (uLens = 1) follows an idle path through the lettering until the pointer enters it.
  const idleDrift = .7;
  let lensActivity = idleDrift;
  const start=performance.now();
  let previous=start;
  // Smooth the pointer position and update elapsed time. Only the Home title uses the timed warp reveal.
  function draw(now) {
    if(!board.isConnected){observer.disconnect();release();return;}
    const t=(now-start)/1000;
    if (title) {
      const delta = Math.max(0, now - previous);
      previous = now;
      const follow = 1 - Math.exp(-delta / 120);
      const targetX = hover ? tx : .5 + Math.sin(t * .33) * (.08 + idleDrift * .2);
      const targetY = hover ? ty : .5 + Math.cos(t * .27) * (.06 + idleDrift * .2);
      x += (targetX - x) * follow;
      y += (targetY - y) * follow;
      lensActivity += ((hover ? 1 : idleDrift) - lensActivity) * (1 - Math.exp(-delta / 270));
    } else {
      x+=(tx-x)*.12;y+=(ty-y)*.12;
    }
    gl.uniform1f(uniforms.uTime,t);
    gl.uniform2f(uniforms.uPointer,title?x:2*x-1,title?y:2*y-1);
    if(title){
      const entrance=Math.min(1,Math.max(0,(t-.55)/3.25));
      gl.uniform1f(uniforms.uIntro,(1-entrance)**2);
      gl.uniform1f(uniforms.uReveal,Math.min(1,entrance*1.8));
      gl.uniform1f(uniforms.uPointerActive,lensActivity);
    }
    gl.drawArrays(gl.TRIANGLES,0,3);
    board.classList.add('effect-ready');
    frame=requestAnimationFrame(draw);
  }
  canvas.addEventListener('webglcontextlost',()=>{cancelAnimationFrame(frame);observer.disconnect();board.classList.remove('effect-ready');});
  frame=requestAnimationFrame(draw);
}
