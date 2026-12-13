"use strict";
(async () => {
  const canvas = document.getElementById('moon');
  const gpu = canvas.getContext('webgl2', {alpha:false, antialias:false, depth:false, stencil:false, powerPreference:'high-performance'});
  const options = new URLSearchParams(location.search);
  const still = options.has("time");
  const start = Number(options.get("time")) || 0;
  let elapsed = 0;
  let lastTick = null;
  let nextTick = 0;
  let raf = 0;
  let paused = false;
  function fail(e) {
    document.body.dataset.ready = 'error';
    document.body.dataset.reason = String(e);
    console.error(e);
    canvas.style.visibility = 'hidden';
  }
  try {
    if (!gpu) throw Error('WebGL 2');
    const gl = gpu;
    const shaderSource = key => '#version 300 es\nprecision highp float;\nprecision highp int;\nprecision highp sampler2D;\n' + source.common + '\n' + source[key];
    function createProgram(prefix) {
      const program = gl.createProgram();
      for (const [stage,ext] of [[gl.VERTEX_SHADER,'Vert'],[gl.FRAGMENT_SHADER,'Frag']]) {
        const s=gl.createShader(stage);
        gl.shaderSource(s,shaderSource(prefix+ext)); gl.compileShader(s);
        if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
        gl.attachShader(program,s);
        gl.deleteShader(s);
      }
      gl.linkProgram(program);
      if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
      return {program, time:gl.getUniformLocation(program,'clockSec')};
    }
    const scene=createProgram('base'), motes=createProgram('foams');
    const world=gl.createVertexArray();
    const stars=gl.createVertexArray();
    gl.bindVertexArray(stars);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(source.particles.flat()),gl.STATIC_DRAW);
    for(let i=0;i<3;i++){
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i,i===2?1:4,gl.FLOAT,false,36,i*16);
      gl.vertexAttribDivisor(i,1);
    }
    gl.bindVertexArray(null);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
    const resources = Object.entries(window.seabreeze);
    for(let slot=0;slot<resources.length;slot++){
      const [name,raw]=resources[slot];
      const data=atob(raw), bytes=new Uint8Array(data.length);
      for(let i=0;i<data.length;++i) bytes[i]=data.charCodeAt(i);
      const tex=await createImageBitmap(new Blob([bytes],{type:'image/png'}),{premultiplyAlpha:'none',colorSpaceConversion:'none'});
      gl.activeTexture(gl.TEXTURE0+slot);
      gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,tex);
      tex.close();
      const p=name==='jelly'?motes.program:scene.program;
      gl.useProgram(p);
      gl.uniform1i(gl.getUniformLocation(p,name),slot);
    }
    delete window.seabreeze;
    resources.length=0;
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    function draw(seconds) {
      const t=((seconds%24)+24)%24;
      gl.disable(gl.BLEND);
      gl.useProgram(scene.program);
      gl.uniform1f(scene.time,t);
      gl.bindVertexArray(world);
      gl.drawArrays(gl.TRIANGLES,0,3);
      gl.enable(gl.BLEND);
      gl.useProgram(motes.program);
      gl.uniform1f(motes.time,t);
      gl.bindVertexArray(stars);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,source.particles.length);
    }
    function step(now){
      if(paused||document.hidden||still) return;
      if(lastTick===null) {lastTick=now;nextTick=now+1000/60;}
      elapsed+=Math.min(Math.max(now-lastTick,0),90)*.001;
      lastTick=now;
      if(now+0.65>=nextTick){
        draw(elapsed);
        nextTick+=1000/60;
        if(nextTick<now-1) nextTick=now+1000/60;
      }
      raf=requestAnimationFrame(step);
    }
    function playback() {
      cancelAnimationFrame(raf); lastTick=null;
      if(!still && !document.hidden && !paused)raf=requestAnimationFrame(step);
    }
    document.addEventListener('visibilitychange',playback);
    window.wallpaperPropertyListener = {setPaused(v){paused=!!v;playback();}};
    canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();cancelAnimationFrame(raf);});
    canvas.addEventListener('webglcontextrestored',()=>location.reload());
    draw(start);
    if(gl.getError()!==gl.NO_ERROR) throw Error('WebGL frame');
    canvas.style.visibility='visible';
    document.body.dataset.ready='1';
    playback();
  } catch (e) {fail(e);}
})();