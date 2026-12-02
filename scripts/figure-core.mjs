import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';

// Deterministic, dependency-free SVG plotting for mathematical illustrations.
const palette=['#155eaa','#b45309','#087f70','#7e22ce'];
const dash=['','8 5','3 4','12 4 3 4'];
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const fmt=x=>Number(x.toFixed(3)).toString();
const seq=(a,b,n=201)=>Array.from({length:n},(_,i)=>a+(b-a)*i/(n-1));
const mean=a=>a.reduce((s,x)=>s+x,0)/a.length;
const sum=a=>a.reduce((s,x)=>s+x,0);
const normal=(x,m=0,v=1)=>Math.exp(-((x-m)**2)/(2*v))/Math.sqrt(2*Math.PI*v);
const close=(a,b,e=1e-8)=>assert.ok(Math.abs(a-b)<e,a+' != '+b);
function rng(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed+.5)/4294967296;};}
function gaussian(r){return Math.sqrt(-2*Math.log(r()))*Math.cos(2*Math.PI*r());}
const series=(label,xs,f,kind='line')=>({label,points:xs.map((x,i)=>[x,f(x,i)]),kind});
const data=(label,points,kind='line')=>({label,points,kind});
const figures=[];
function add(ch,id,title,caption,panels){figures.push({ch,id,title,caption,panels});}
function panel(xlabel,ylabel,series,extra={}){return {xlabel,ylabel,series,...extra};}
function plot(p,index){
 const W=760,H=360, x0=90,x1=p.square?295:710,y0=80,y1=285;
 const pts=p.series.flatMap(s=>s.points);
 assert.ok(pts.length&&pts.every(a=>a.every(Number.isFinite)), 'nonfinite coordinates');
 let xmin=p.xlim?.[0]??Math.min(...pts.map(q=>q[0])),xmax=p.xlim?.[1]??Math.max(...pts.map(q=>q[0]));
 let ymin=p.ylim?.[0]??Math.min(0,...pts.map(q=>q[1])),ymax=p.ylim?.[1]??Math.max(...pts.map(q=>q[1]));
 if(xmax===xmin)xmax++;if(ymax===ymin)ymax++;
 const X=x=>x0+(x-xmin)/(xmax-xmin)*(x1-x0),Y=y=>y1-(y-ymin)/(ymax-ymin)*(y1-y0);
 const t=(x,y,s,attr='')=>'<text x="'+fmt(x)+'" y="'+fmt(y)+'" '+attr+'>'+esc(s)+'</text>';
 const l=(a,b,c,d,attr='')=>'<line x1="'+fmt(a)+'" y1="'+fmt(b)+'" x2="'+fmt(c)+'" y2="'+fmt(d)+'" '+attr+'/>';
 let out='<g transform="translate(0 '+(index*H)+')" font-size="15"><defs><clipPath id="clip'+index+'"><rect x="'+x0+'" y="'+y0+'" width="'+(x1-x0)+'" height="'+(y1-y0)+'"/></clipPath></defs>';
 if(p.title)out+=t(26,20,p.title,'font-size="17" font-weight="600"');
 const xt=p.xt??seq(xmin,xmax,5),yt=p.yt??seq(ymin,ymax,5);
 for(const x of xt)out+=l(X(x),y0,X(x),y1,'stroke="#e2e8f0"')+t(X(x),y1+21,fmt(x),'text-anchor="middle" font-size="13"');
 for(const y of yt)out+=l(x0,Y(y),x1,Y(y),'stroke="#e2e8f0"')+t(x0-9,Y(y)+4,fmt(y),'text-anchor="end" font-size="13"');
 out+=l(x0,y1,x1,y1,'stroke="#64748b"')+l(x0,y0,x0,y1,'stroke="#64748b"')+t(22,69,p.ylabel)+t((x0+x1)/2,y1+46,p.xlabel,'text-anchor="middle"');
 out+='<g clip-path="url(#clip'+index+')">';
 p.series.forEach((s,i)=>{
 const c=palette[i%palette.length],d=dash[i%dash.length], a=s.points;
 if(s.kind==='bar'){const w=Math.min(24,(x1-x0)/Math.max(a.length,1)*.6);for(const [x,y] of a)out+='<rect x="'+fmt(X(x)-w/2)+'" y="'+fmt(Math.min(Y(y),Y(0)))+'" width="'+fmt(w)+'" height="'+fmt(Math.abs(Y(y)-Y(0)))+'" fill="'+c+'" opacity=".75"/>';}
 else if(s.kind!=='points'){out+='<path d="'+a.map(([x,y],j)=>(j?'L':'M')+fmt(X(x))+','+fmt(Y(y))).join(' ')+'" fill="none" stroke="'+c+'" stroke-width="2.7" stroke-dasharray="'+d+'"/>';}
 if(s.kind==='points'||s.kind==='both')for(const [x,y] of a)out+='<circle cx="'+fmt(X(x))+'" cy="'+fmt(Y(y))+'" r="4" fill="'+c+'"/>';
 });
 out+='</g>';
 p.series.forEach((s,i)=>{const x=90+(i%2)*320,y=40+Math.floor(i/2)*20;out+=l(x,y-5,x+25,y-5,'stroke="'+palette[i%4]+'" stroke-width="3" stroke-dasharray="'+dash[i%4]+'"')+t(x+32,y,s.label,'font-size="13"');});
 return out+'</g>';
}
function render(f){return '<svg xmlns="http://www.w3.org/2000/svg" width="760" height="'+(64+360*f.panels.length)+'" viewBox="0 0 760 '+(64+360*f.panels.length)+'" role="img" aria-labelledby="title desc"><title id="title">'+esc(f.title)+'</title><desc id="desc">'+esc(f.caption)+'</desc><rect width="100%" height="100%" rx="10" fill="#f8fafc"/><g font-family="system-ui,sans-serif" fill="#1e293b"><text x="24" y="32" font-size="21" font-weight="600">'+esc(f.title)+'</text><g transform="translate(0 52)">'+f.panels.map(plot).join('')+'</g></g></svg>\n';}

// Mathematical definitions and exact/simulated data are kept in separate modules.
export {add,panel,series,data,seq,mean,sum,normal,rng,gaussian,close,figures};
export function writeFigures(dest){
 fs.mkdirSync(dest,{recursive:true});
 for(const f of figures)fs.writeFileSync(path.join(dest,f.id+'.svg'),render(f));
}
