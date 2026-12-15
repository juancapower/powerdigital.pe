// Parametric ribbed loop. Geometry, lighting and reflections are generated locally.
(() => {
const canvas = document.querySelector('#sculpture');
if (!canvas) return;
const host = canvas.parentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const pause = document.querySelector('#pause');
const controls = [...document.querySelectorAll('[data-art]')];
let paused = reduce.matches, visible = true, frame = 0, tick = 0, time = 0;
let mx=0,my=0,x=0,y=0, shape=0, goal=0;
const vertex = `
precision highp float;
attribute vec2 uv;
uniform vec4 state;
varying vec3 P;
varying vec3 N;
varying vec2 coord;
mat2 spin(float a) {float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
vec3 surface(vec2 ab) {
 float u=ab.x,v=ab.y,t=state.x*.27,k=state.w;
 float b=max(0.,1.-abs(k-1.)), c=max(0.,k-1.);
 float a=u+.15*sin(2.*u+t);
 float r=.635+.094*cos(3.*u-t+.4)+.05*sin(u+t);
 float w=v+1.5*u+.4*sin(3.*u+t)-.54*t;
 float thickness=1.+.13*cos(3.*u-t)+.19*sin(u-t+.8);
 vec2 section=vec2(.36*cos(w),.185*sin(w))*thickness;
 section=spin(-1.5*u+.40*cos(2.*u+t)+.44*t)*section;
 float z=.28*sin(3.*u+.7-t)+.16*cos(2.*u+t);
 vec3 p=vec3((r+section.x)*vec2(cos(a),sin(a)),z+section.y);
 vec3 flower=vec3((.61+.175*cos(5.*u+t)+.21*cos(v+u))*vec2(cos(u),sin(u)),.26*sin(5.*u+t)+.24*sin(v+u));
 vec3 knot=vec3((.57+.234*cos(3.*u+t)+.18*cos(v))*vec2(cos(2.*u),sin(2.*u)),.32*sin(3.*u+t)+.18*sin(v));
 p=mix(mix(p,flower,b),knot,c);
 p.yz=spin(.52+.23*sin(t*.9)+state.z*.42)*p.yz;
 p.xz=spin(-.24+.32*cos(t*.72)+state.y*.46)*p.xz;
 p.xy=spin(.56+.16*t)*p.xy;
 return p;
}
void main(){
 coord=uv;
 P=surface(uv);
 vec3 du=surface(uv+vec2(.001,0.))-surface(uv-vec2(.001,0.));
 vec3 dv=surface(uv+vec2(0.,.001))-surface(uv-vec2(0.,.001));
 N=normalize(cross(du,dv));
 float d=1.-P.z*.13;
 gl_Position=vec4(P.xy*.812,-P.z*.58,d);
}
`;
const fragment=`
#extension GL_OES_standard_derivatives : enable
precision highp float;
varying vec3 P;
varying vec3 N;
varying vec2 coord;
uniform vec4 state;
float band(float v,float center,float width){
 float q=(v-center)/width;return exp(-q*q);
}
void main(){
 vec3 V=normalize(vec3(-P.xy*.13,1.-P.z*.13));
 vec3 n=normalize(N);
 if(dot(V,n)<0.)n=-n;
 float s=coord.x, v=coord.y;
 float q=104.*v+4.*s+4.*sin(3.*s-state.x*.21);
 float res=1.-smoothstep(1.15,5.9,fwidth(q));
 vec3 tangent=normalize(dFdx(P)*dFdy(v)-dFdy(P)*dFdx(v));
 vec3 side=normalize(cross(tangent,n));
 vec3 r=reflect(-V,normalize(n+side*(.063*sin(q)+.017*sin(2.*q))*res));
 float fres=pow(1.-abs(dot(V,n)),2.2);
 float l=dot(r,normalize(vec3(-.55,.86,.3)));
 float a=dot(r,normalize(vec3(.7,.2,.45)));
 float g=dot(r,normalize(vec3(-.9,-.38,.04)));
 vec3 blue=vec3(.052,.18,1.);
 vec3 ice=vec3(.68,.85,1.);
 vec3 col=vec3(.008,.018,.075);
 col+=blue*(.32+.32*sin(8.*l+P.x)+.46*band(a,.37,.41));
 col+=vec3(.14,.34,1.)*(.65*band(l,.68,.26)+.58*band(l,-.76,.2));
 col+=ice*(.92*band(l,.69,.09)+.68*band(l,-.83,.04)+.48*band(a,.15,.07)+.89*band(a,.90,.052));
 col+=vec3(.51,.24,1.)*.29*band(g,-.5,.23);
 col+=vec3(1.,.76,.39)*band(g,.81,.022)*.84;
 col+=fres*(ice*.65+blue*.52);
 float depth=smoothstep(-.65,.65,P.z);
 col*=.39+.84*depth;
 col*=1.+res*(.30*cos(q)+.13*cos(2.*q)+.09*sin(3.*q));
 col+=ice*pow(max(cos(q),0.),6.)*res*(.04+.38*fres+.18*depth);
 col+=ice*band(sin(2.*v+3.*s+.24*state.x),.02,.03)*.29;
 float grain=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
 gl_FragColor=vec4(col+vec3((grain-.5)*.023),1.);
}
`;
function renderer(){
 const gl=canvas.getContext('webgl',{antialias:true,alpha:true,preserveDrawingBuffer:false});
 if(!gl || !gl.getExtension('OES_standard_derivatives')) return;
 const prog=gl.createProgram();
 for (const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
   const sh=gl.createShader(type);
   gl.shaderSource(sh,src); gl.compileShader(sh);
   if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(sh));
   gl.attachShader(prog,sh);
 }
 gl.linkProgram(prog);
 if(!gl.getProgramParameter(prog,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(prog));
 gl.useProgram(prog);
 const U=260,W=120,vertices=[],triangles=[];
 for(let i=0;i<=U;i++) for(let j=0;j<=W;j++){
   vertices.push(2*Math.PI*i/U,2*Math.PI*j/W);
   if(i<U&&j<W){const p=i*(W+1)+j,t=p+W+1;triangles.push(p,t,t+1,p,t+1,p+1);}
 }
 const attr=gl.getAttribLocation(prog,'uv'),location=gl.getUniformLocation(prog,'state');
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);
 gl.enableVertexAttribArray(attr);gl.vertexAttribPointer(attr,2,gl.FLOAT,false,0,0);
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
 gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(triangles),gl.STATIC_DRAW);
 gl.enable(gl.DEPTH_TEST);
 return ()=>{
   gl.viewport(0,0,canvas.width,canvas.height);
   gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   gl.uniform4f(location,time,x,y,shape);
   gl.drawElements(gl.TRIANGLES,triangles.length,gl.UNSIGNED_SHORT,0);
 };
}
let draw;
try {draw=renderer()} catch(e){console.warn('WebGL',e)}
if(!draw){
 const alt=document.createElement('canvas');canvas.after(alt);canvas.hidden=true;
 const ctx=alt.getContext('2d');
 const {sin,cos,PI}=Math;
 draw=()=>{
  if (alt.width!==canvas.width) alt.width=alt.height=canvas.width;
  const w=alt.width;
  ctx.clearRect(0,0,w,w);ctx.setTransform(w/2,0,0,w/2,w/2,w/2);
  const light=ctx.createLinearGradient(-.8,-.8,.8,.8);
  ['#142ce9','#91dfff','#293cff','#100856','#3358ff','#d4edff','#4461ff','#141c86'].forEach((color,i)=>light.addColorStop(i/7,color));
  ctx.globalCompositeOperation='lighter';ctx.lineWidth=1.8/w;ctx.strokeStyle=light;
  for(let j=0;j<144;j++){
   ctx.globalAlpha=j%8===0?.84:.48;
   ctx.beginPath();
   const v=j*PI/72,t=time*.23;
   for(let i=0;i<=240;i++){
    const u=i*PI/120;
    const r=.63+.12*cos((3+goal)*u+t)+.22*cos(v+2*u+t)*(.84+.25*sin(3*u-v+t));
    const a=u+.21*sin(2*u+t)+.24*sin(t)+x*.23;
    ctx.lineTo(r*cos(a)+.065*sin(v+u+t),r*sin(a)*(.85+y*.07)+.14*sin(3*u+t+v));
   }
   ctx.stroke();
  }
 };
}
function render(now){
 frame=0;
 if (!visible||document.hidden) return;
 if(!paused&&now-tick<32){frame=requestAnimationFrame(render);return}
 if(!paused)time+=Math.min(55,now-tick)*.001;
 tick=now;
 x+=(mx-x)*.078;y+=(my-y)*.078;
 shape=paused?goal:shape+(goal-shape)*.075;
 draw();
 if(!paused)frame=requestAnimationFrame(render);
}
function schedule(){if (!frame)frame=requestAnimationFrame(render)}
function toggle(value){
 paused=value;
 pause.setAttribute('aria-label',paused?'Reproducir animación':'Pausar animación');
 pause.classList.toggle('stopped',paused);schedule();
}
pause.onclick=()=>toggle(!paused);
reduce.addEventListener('change',e=>toggle(e.matches));
controls.forEach((el,i)=>el.onclick=()=>{
 goal=i;
 controls.forEach((c,j)=>c.setAttribute('aria-pressed',String(j===i)));
 schedule();
});
host.addEventListener('pointermove',e=>{
 if(paused||e.pointerType==='touch')return;
 const box=host.getBoundingClientRect();
 mx=2*(e.clientX-box.left)/box.width-1;my=2*(e.clientY-box.top)/box.height-1;
});
host.addEventListener('pointerleave',()=>{mx=my=0});
new ResizeObserver(()=>{
 const w=Math.round(Math.min(1330,host.offsetWidth*Math.min(devicePixelRatio,2)));
 if(canvas.width!==w)canvas.width=canvas.height=w;
 schedule();
}).observe(host);
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule()}).observe(host);
document.addEventListener('visibilitychange',schedule);
toggle(paused);
})();
