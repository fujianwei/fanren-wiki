"use client";

import { useEffect, useRef } from "react";

const fragment = `
precision mediump float;
uniform vec2 resolution;
uniform float time;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=noise(p)*a;p=p*2.03+vec2(3.1,1.7);a*=.5;}return v;}
void main(){
 vec2 uv=(gl_FragCoord.xy/resolution-.5)*2.;
 float h=(uv.y+.52)/1.12;
 float n=fbm(vec2(uv.x*4.,h*3.-time*1.2));
 float sway=sin(h*7.-time*2.)*.045*h + (n-.5)*.19*h;
 float width=.32*pow(max(0.,sin(clamp(h,0.,1.)*3.14159)),.65)*(1.-.64*h);
 float x=uv.x+sway;
 float detail=fbm(vec2(x*13.+n*2.,h*9.-time*2.7));
 float d=width-abs(x)+(detail-.5)*.09*max(0.,h);
 float mask=smoothstep(-.018,.018,d)*smoothstep(0.,.08,h)*(1.-smoothstep(.88,1.06,h));
 float ribs=pow(max(0.,1.-abs(detail-.46)*4.4),4.);
 float core=exp(-abs(x)*18.)*exp(-pow((h-.25)*3.,2.));
 vec3 col=mix(vec3(.015,.08,.38),vec3(.10,.57,1.),smoothstep(-.02,.14,d));
 col+=vec3(.12,.55,.70)*ribs*.85;
 col+=vec3(.65,.86,1.)*core*1.9;
 float edge=exp(-abs(d)*100.)*mask;
 col+=vec3(.28,.78,1.)*edge*.65;
 float halo=exp(-length(vec2(uv.x*2.4,(uv.y+.13)*1.3))*5.5)*.7;
 vec3 light=col*mask+vec3(.025,.2,.46)*halo;
 float a=clamp(max(mask,halo*.7),0.,1.);
 gl_FragColor=vec4(light,a);
}
`;

export default function SpiritFlame() {
 const ref=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{
  const canvas=ref.current;
  if(!canvas)return;
  const gl=canvas.getContext("webgl",{alpha:true,premultipliedAlpha:false,antialias:false,powerPreference:"low-power"});
  if(!gl)return;
  function shader(type:number,source:string){const s=gl!.createShader(type)!;gl!.shaderSource(s,source);gl!.compileShader(s);if(!gl!.getShaderParameter(s,gl!.COMPILE_STATUS)){gl!.deleteShader(s);return null;}return s;}
  const vs=shader(gl.VERTEX_SHADER,"attribute vec2 position;void main(){gl_Position=vec4(position,0.,1.);}");
  const frag=shader(gl.FRAGMENT_SHADER,fragment);
  if(!vs||!frag){if(vs)gl.deleteShader(vs);if(frag)gl.deleteShader(frag);return;}
  const program=gl.createProgram()!;gl.attachShader(program,vs);gl.attachShader(program,frag);gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)){gl.deleteShader(vs);gl.deleteShader(frag);gl.deleteProgram(program);return;}
  gl.useProgram(program);const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);
  const pos=gl.getAttribLocation(program,"position");gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);
  const clock=gl.getUniformLocation(program,"time"),size=gl.getUniformLocation(program,"resolution");
  const reduce=window.matchMedia("(prefers-reduced-motion: reduce)");
  let frame=0,last=0;const start=performance.now();
  function resize(){const r=canvas!.getBoundingClientRect();const dpr=Math.min(devicePixelRatio,1.5);canvas!.width=Math.max(1,Math.round(r.width*dpr));canvas!.height=Math.max(1,Math.round(r.height*dpr));gl!.viewport(0,0,canvas!.width,canvas!.height);gl!.uniform2f(size,canvas!.width,canvas!.height);}
  function render(now:number){if(now-last>32){last=now;gl!.uniform1f(clock,reduce.matches?2.4:(now-start)/1000);gl!.drawArrays(gl!.TRIANGLES,0,6);}if(!document.hidden&&!reduce.matches)frame=requestAnimationFrame(render);}
  function restart(){cancelAnimationFrame(frame);last=0;if(!document.hidden)render(performance.now());}
  const observer=new ResizeObserver(()=>{resize();restart();});observer.observe(canvas);resize();render(performance.now());canvas.dataset.ready="true";
  const lost=(event:Event)=>{event.preventDefault();cancelAnimationFrame(frame);delete canvas.dataset.ready;};canvas.addEventListener("webglcontextlost",lost);
  document.addEventListener("visibilitychange",restart);reduce.addEventListener("change",restart);
  return()=>{cancelAnimationFrame(frame);observer.disconnect();document.removeEventListener("visibilitychange",restart);reduce.removeEventListener("change",restart);canvas.removeEventListener("webglcontextlost",lost);gl.deleteBuffer(buffer);gl.deleteProgram(program);gl.deleteShader(vs);gl.deleteShader(frag);};
 },[]);
 return <div className="spirit-flame" aria-hidden="true"><canvas ref={ref}/><svg className="flame-fallback" viewBox="0 0 240 320"><defs><linearGradient id="spirit-fire" x1="0" y1="1" x2=".3" y2="0"><stop stopColor="#efffff"/><stop offset=".38" stopColor="#74eaff"/><stop offset="1" stopColor="#2761d5" stopOpacity=".2"/></linearGradient></defs><path fill="url(#spirit-fire)" d="M120 284C20 272 60 199 88 163C102 139 84 117 96 86C109 143 167 122 137 30C200 109 168 146 177 174C230 240 170 286 120 284Z"/><path fill="#e6ffff" opacity=".8" d="M123 277C70 250 114 220 109 179C149 221 174 254 123 277Z"/></svg></div>;
}
