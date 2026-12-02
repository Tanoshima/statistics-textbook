import assert from 'node:assert/strict';
import fs from 'node:fs';
import {figures} from './figure-core.mjs';
import './figures-inference.mjs';
import './figures-advanced.mjs';

const intro = fs.readFileSync('dist/index.html', 'utf8');
const readme = fs.readFileSync('README.md', 'utf8');
const chapterList = JSON.parse(fs.readFileSync('chapters.json', 'utf8'));
let checked = 0;

for (const [name, text] of [['README', readme], ['site index', intro]]) {
  assert.match(text, /私的な学習/, name + ' lacks purpose disclosure');
  assert.match(text, /生成AI/, name + ' lacks AI disclosure');
}
assert.match(readme, /58章/);
assert.match(intro, /id="toc"/);
assert.equal(chapterList.length, 58);
const glossary = fs.readFileSync('dist/glossary.html', 'utf8');
assert.match(glossary, /生成AI/);
assert.match(glossary, /私的な学習/);
assert.match(glossary, /chapters\/58\.html/);
assert.match(glossary, /第8章/);
assert.match(intro, /href="glossary\.html"/);
const references = fs.readFileSync('dist/references.html', 'utf8');
assert.match(references, /私的な学習/);
assert.match(references, /生成AI/);
assert.match(references, /online\.stat\.psu\.edu\/stat501/);
assert.match(references, /openstax\.org/);
assert.match(intro, /href="references\.html"/);
const reproducible = fs.readFileSync('dist/reproduce.html', 'utf8');
assert.match(reproducible, /生成AI/);
assert.match(reproducible, /私的な学習/);
assert.match(reproducible, /examples\/reproduce\.mjs/);
assert.match(intro, /href="reproduce\.html"/);

for (const chapter of chapterList) {
  const html = fs.readFileSync('dist/chapters/' + chapter.slug + '.html', 'utf8');
  const name = 'chapter ' + chapter.slug;
  assert.match(html, /lang="ja"/, name + ' lacks lang');
  assert.match(html, /class="editorial-notice"/, name + ' lacks visible notice');
  assert.match(html, /私的な学習/, name + ' lacks purpose disclosure');
  assert.match(html, /生成AI（ChatGPT）/, name + ' lacks AI disclosure');
  assert.match(html, /私的学習用として一通り完成/, name + ' lacks completion statement');
  assert.match(html, /誤りが残る可能性/, name + ' lacks appropriate caveat');
  assert.match(html, /mathjax@3\.2\.2/, name + ' lacks MathJax');
  assert.match(html, /class="chapter-nav"/, name + ' lacks navigation');
  assert.match(html, /href="\.\.\/glossary\.html"/, name + ' lacks glossary navigation');
  assert.match(html, /href="\.\.\/references\.html"/, name + ' lacks references navigation');
  assert.match(html, /href="\.\.\/reproduce\.html"/, name + ' lacks calculations navigation');
  assert.match(html, /<h1>/, name + ' lacks chapter title');
  assert.match(html, /class="skip-link" href="#main-content"/, name + ' lacks skip link');
  assert.match(html, /id="main-content"/, name + ' lacks main content target');

  const raw = fs.readFileSync('src/chapters/' + chapter.slug + '.md', 'utf8');
  const sourceBlockDelimiters = (raw.match(/^\$\$/gm) || []).length;
  assert.equal(sourceBlockDelimiters % 2, 0, name + ': uneven display math fences');
  const renderedBlocks = (html.match(/class="tex-block"/g) || []).length;
  assert.equal(renderedBlocks, sourceBlockDelimiters / 2,
    name + ': Markdown damaged display TeX or lost a block');
  if (/(?<!\\)(?<!\$)\$(?!\$)/.test(raw)) {
    assert.match(html, /<span class="tex-inline">/,
      name + ': inline TeX was not isolated from Markdown');
  }
  assert.match(html, /<div class="tex-block">/,
    name + ': display TeX was not isolated from Markdown');

  const cfg = html.match(/<script>window\.MathJax=([\s\S]*?);<\/script>/);
  assert.ok(cfg, name + ' lacks MathJax config');
  const config = JSON.parse(cfg[1]);
  assert.deepEqual(config.tex.inlineMath, [['$', '$'], ['\\(', '\\)']],
    name + ' has incorrect inline delimiters');
  assert.deepEqual(config.tex.displayMath, [['$$', '$$'], ['\\[', '\\]']],
    name + ' has incorrect display delimiters');
  checked++;
}


// Every authored SVG must be copied, remain accessible, and be explained in its chapter.
const diagrams = [
  ['03', 'discrete-cdf.svg'],
  ['04', 'expectation-variance.svg'],
  ['05', 'normal-interval.svg'],
  ['06', 'correlation-trends.svg'],
  ['16', 'regression-residuals.svg'],
  ['27', 'difference-in-differences.svg'],
  ['28', 'pca-projection.svg'],
  ['39', 'bayesian-update.svg'],
  ['35', 'state-space-structure.svg'],
  ['36', 'kalman-update.svg'],
  ['45', 'kde-bandwidth.svg'],
  ['47', 'quantile-loss.svg'],
  ['54', 'kaplan-meier.svg'],
  ['55', 'mixture-density.svg'],
  ['58', 'ridge-objective.svg'],
];
assert.equal(figures.length,35);
assert.equal(new Set(figures.map(f=>f.id)).size,35);
for(const f of figures){
 const ch=String(f.ch).padStart(2,'0');
 diagrams.push([ch,f.id+'.svg']);
 const html=fs.readFileSync('dist/chapters/'+ch+'.html','utf8');
 assert.ok(html.includes('../assets/'+f.id+'.svg'), f.id+' missing');
 assert.ok(html.indexOf('../assets/'+f.id+'.svg')>html.indexOf('class="tex-block"'),f.id+' appears before equation');
}
for (const [chapter, name] of diagrams) {
  const svg = fs.readFileSync('dist/assets/' + name, 'utf8');
  assert.match(svg, /<svg\b/, name + ': missing SVG root');
  assert.match(svg, /<title\b/, name + ': missing accessible title');
  assert.match(svg, /<desc\b/, name + ': missing accessible description');
  assert.match(svg, /<\/svg>\s*$/, name + ': incomplete SVG');
  const html = fs.readFileSync('dist/chapters/' + chapter + '.html', 'utf8');
  assert.ok(html.includes('../assets/' + name), chapter + ': diagram not linked');
  assert.match(html, new RegExp('図' + Number(chapter) + '\\.'), chapter + ': figure caption missing');
}

// Independent arithmetic checks for selected textbook examples.
// Assertions are intentionally simple and dependency-free.
const approx = (a, b, eps = 1e-8) => assert.ok(Math.abs(a - b) < eps, a + ' != ' + b);
approx((0 * .1 + 1 * .3 + 2 * .4 + 3 * .2), 1.7);
approx((0 * .1 + 1 * .3 + 4 * .4 + 9 * .2) - 1.7 ** 2, .81);
approx(1 - Math.pow(.95, 100), .994079470779666);
approx((1 - 1 / 5) * (1 - 1 / 4), .6);
approx(3 / (1 + 3), .75);
approx(Math.exp(.2) - 1, .2214027581601699);
approx(8 / 14, 4 / 7);
approx(1 - (1 / 6) / (14 / 3), 27 / 28);


// Numerical checks for the illustrative data used in the diagrams.
approx(2/3, (2/6)/(3/6));
const masses = [.1,.3,.4,.2];
let cumulative = 0;
masses.forEach((p,i) => { cumulative += p; approx(cumulative,[.1,.4,.8,1][i]); });
approx(.5*(0-500)**2+.5*(1000-500)**2,250000);
const density = z => Math.exp(-z*z/2)/Math.sqrt(2*Math.PI);
let area = 0;
for(let i=0;i<4000;i++) area += .001*density(-2+(i+.5)*.001);
approx(area,.954499736,1e-7);
[9,36,144].forEach((n,i)=>approx(12/Math.sqrt(n),[4,2,1][i]));
const residuals = [[1,1],[2,2],[3,4]].map(([x,y])=>y-(-2/3+1.5*x));
residuals.forEach((r,i)=>approx(r,[1/6,-1/3,1/6][i]));
approx(residuals.reduce((s,r)=>s+r*r,0),1/6);
approx((130-100)-(95-80),15);
const points = [-2,-1,0,1,2].flatMap(u=>[-.5,.5].map(v=>[(u+v)/Math.SQRT2,(u-v)/Math.SQRT2]));
const projectedVariance = sign => points.reduce((s,[x,y])=>s+((x+sign*y)/Math.SQRT2)**2,0)/points.length;
approx(projectedVariance(1),2);
approx(projectedVariance(-1),.25);
const factorial = n => n<=1?1:n*factorial(n-1);
approx(factorial(13)/(factorial(8)*factorial(4)),6435);
approx((2+7)/(2+2+10),9/14);

// Advanced diagram numerical checks.
approx(20.5-20,.5);
approx(20-20.5,-.5);
approx(24-20.5,3.5);
approx(19-20,-1);
approx(9/(9+3),.75);
approx(20+.75*(24-20),23);
approx((1-.75)*9,2.25);
const checkLoss=(u,t)=>u*(t-(u<0?1:0));
approx(checkLoss(2,.9)/checkLoss(-2,.9),9);
approx(checkLoss(-2,.5),1);
approx((1-1/5)*(1-1/4),.6);
[0,1,2].forEach((l,i)=>approx(3/(1+l),[3,1.5,1][i]));
const gaussian=(x,m,v)=>Math.exp(-((x-m)**2)/(2*v))/Math.sqrt(2*Math.PI*v);
const integrate=f=>{let sum=0;for(let i=0;i<40000;i++)sum+=.005*f(-100+(i+.5)*.005);return sum;};
for(const h of [.4,1.5,4.5])approx(integrate(x=>[1,1,2,8,9,9].reduce((sum,m)=>sum+gaussian(x,m,h*h),0)/6),1);
approx(integrate(x=>.6*gaussian(x,-1,1)+.4*gaussian(x,3,1)),1);

console.log('Verified rendered disclosures, MathJax configuration and navigation for '
  + checked + ' chapters, plus arithmetic checks and '+ figures.length +' computed illustrations.');
