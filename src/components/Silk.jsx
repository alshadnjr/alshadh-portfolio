import React, { useEffect, useRef } from 'react';
import { SILKS } from '../lib/silks';
import { MOTION_OK, useMedia } from '../lib/motion';

const DROPS = 6;

const VERT = `#version 300 es
in vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;

// A sheet of cloth: a slowly folding height field, lit from the upper left,
// with the weave drawn as contour threads that gather where the cloth folds.
const FRAG = `#version 300 es
precision highp float;
uniform vec2 uRes;uniform float uT,uDense;uniform vec3 uDeep,uStrong,uSoft,uMist;uniform vec4 uDrop[${DROPS}];
out vec4 o;
float field(vec2 p){
  float t=uT*.16;vec2 q=p;
  q.x+=.52*sin(q.y*1.5+t*1.3)+.2*sin(q.y*3.4-t*1.9+q.x);
  q.y+=.44*sin(q.x*1.3-t)+.18*sin(q.x*3.1+t*1.6);
  float h=.62*sin(q.x*1.5+q.y*2.2+t*1.4)+.38*sin(q.y*3.1-q.x*1.2-t*1.1);
  for(int i=0;i<${DROPS};i++){
    float age=uT-uDrop[i].z;
    if(age<0.||age>3.)continue;
    float r=distance(p,uDrop[i].xy);
    h+=uDrop[i].w*.2*sin(r*17.-age*8.)*exp(-age*1.7)*exp(-abs(r-age*.42)*5.5);
  }
  return h;
}
void main(){
  vec2 p=(gl_FragCoord.xy-.5*uRes)/uRes.y*2.;
  float e=.012,h=field(p);
  vec2 g=vec2(field(p+vec2(e,0.))-h,field(p+vec2(0.,e))-h)/e;
  vec3 n=normalize(vec3(-g*.55,1.));
  vec3 l=normalize(vec3(-.5,.62,.6));
  float dif=clamp(dot(n,l),0.,1.);
  float spec=pow(clamp(dot(reflect(-l,n),vec3(0.,0.,1.)),0.,1.),14.);
  vec3 c=mix(uDeep*.72,uStrong,smoothstep(.18,.98,dif));
  c=mix(c,uSoft,spec*.62);
  float f=h*uDense+p.y*uDense*.55;
  float w=fwidth(f);
  float line=1.-smoothstep(w*.55,w*1.5,abs(fract(f)-.5));
  line*=1.-smoothstep(.28,.6,w);
  c=mix(c,mix(uSoft,uMist,spec),line*(.16+.5*dif));
  float y=gl_FragCoord.y/uRes.y;
  c=mix(c,uDeep,.86*(1.-smoothstep(.0,.62,y))+.45*smoothstep(.86,1.,y));
  c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/200.;
  o=vec4(c,1.);
}`;

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
const ROLES = [['uDeep', 'deep'], ['uStrong', 'strong'], ['uSoft', 'soft'], ['uMist', 'mist']];

export default function Silk({ dye }) {
  const ref = useRef(null);
  const target = useRef(null);
  const redraw = useRef(null);
  const moving = useMedia(MOTION_OK);
  target.current = ROLES.map(([, role]) => rgb(SILKS[dye][role]));

  useEffect(() => { redraw.current?.(); }, [dye]);

  useEffect(() => {
    const canvas = ref.current;
    const gl = canvas.getContext('webgl2', { antialias: false, powerPreference: 'low-power' });
    if (!gl) return undefined; // The section's own colour and threads show instead.

    const shader = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const program = gl.createProgram();
    gl.attachShader(program, shader(gl.VERTEX_SHADER, VERT));
    gl.attachShader(program, shader(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return undefined;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const attr = gl.getAttribLocation(program, 'a');
    gl.enableVertexAttribArray(attr);
    gl.vertexAttribPointer(attr, 2, gl.FLOAT, false, 0, 0);
    const u = Object.fromEntries(['uRes', 'uT', 'uDense', 'uDrop', ...ROLES.map((r) => r[0])].map((k) => [k, gl.getUniformLocation(program, k)]));

    const colours = target.current.map((c) => [...c]);
    const drops = new Float32Array(DROPS * 4).fill(-99);
    let next = 0, lastX = 0, lastY = 0, frame = 0, visible = false, clock = 40, then = 0, slow = 0;
    let scale = Math.min(window.devicePixelRatio || 1, window.innerWidth < 800 ? 1.25 : 1.5);

    const size = () => {
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * scale));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * scale));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    const draw = (ease) => {
      gl.uniform2f(u.uRes, canvas.width, canvas.height);
      gl.uniform1f(u.uT, clock);
      gl.uniform1f(u.uDense, canvas.clientWidth < 800 ? 13 : 19);
      gl.uniform4fv(u.uDrop, drops);
      colours.forEach((c, i) => {
        c.forEach((v, k) => { c[k] = v + (target.current[i][k] - v) * ease; });
        gl.uniform3fv(u[ROLES[i][0]], c);
      });
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const loop = (now) => {
      const dt = Math.min(0.05, (now - then) / 1000 || 0);
      // If the device keeps missing frames, trade a little sharpness for speed.
      slow = now - then > 24 ? slow + 1 : Math.max(0, slow - 0.5);
      if (slow > 40 && scale > 0.6) { scale *= 0.75; slow = 0; size(); }
      then = now;
      clock += dt;
      draw(1 - Math.exp(-dt * 3.2));
      frame = requestAnimationFrame(loop);
    };
    const start = () => { if (!frame && visible && moving) { then = performance.now(); slow = 0; frame = requestAnimationFrame(loop); } };
    const stop = () => { cancelAnimationFrame(frame); frame = 0; };

    const ripple = (x, y, strength) => {
      const box = canvas.getBoundingClientRect();
      if (y < box.top || y > box.bottom) return;
      drops.set([((x - box.left) - box.width / 2) / box.height * 2, (box.height / 2 - (y - box.top)) / box.height * 2, clock, strength], next * 4);
      next = (next + 1) % DROPS;
      lastX = x; lastY = y;
    };
    const onMove = (e) => {
      const p = e.touches ? e.touches[0] : e;
      const far = Math.hypot(p.clientX - lastX, p.clientY - lastY);
      if (far > 46) ripple(p.clientX, p.clientY, Math.min(1, 0.35 + far / 220));
    };
    const onDown = (e) => ripple(e.clientX, e.clientY, 1.5);

    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); else stop(); });
    const ro = new ResizeObserver(() => { size(); draw(1); });
    redraw.current = () => { if (!moving) draw(1); };
    size();
    draw(1);
    io.observe(canvas);
    ro.observe(canvas);
    if (moving) {
      window.addEventListener('pointermove', onMove, { passive: true });
      window.addEventListener('touchmove', onMove, { passive: true });
      window.addEventListener('pointerdown', onDown, { passive: true });
    }
    return () => {
      stop(); io.disconnect(); ro.disconnect(); redraw.current = null;
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('touchmove', onMove);
      window.removeEventListener('pointerdown', onDown);
    };
  }, [moving]);

  return <canvas ref={ref} className="silk" aria-hidden="true" />;
}
