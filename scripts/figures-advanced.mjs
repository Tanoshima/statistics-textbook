import {add,panel,series,data,seq,mean,sum,normal,rng,gaussian,close} from './figure-core.mjs';
const t=seq(0,20,21),z=seq(-4,4);
{
 const y=t.map(i=>i<8?10:16),smooth=a=>{let l=y[0];return y.map(v=>l=a*v+(1-a)*l);};
 add(34,'exponential-smoothing','指数平滑の追従性','説明用の段差系列にα=0.2と0.8を適用。初期水準10。大きなαほど観測の変化に早く追従する。',[panel('時点','水準',[data('観測値',t.map((v,i)=>[v,y[i]]),'both'),...([.2,.8].map(a=>data('α='+a,t.map((v,i)=>[v,smooth(a)[i]]))))])]);
}
{
 const r=rng(36),ts=seq(0,24,25),truth=[],obs=[],est=[],upper=[],lower=[];let x=0,m=0,P=1;
 for(const i of ts){x+=.5*gaussian(r);let y=x+2*gaussian(r);P+=.25;let K=P/(P+4);m+=K*(y-m);P*=1-K;truth.push([i,x]);obs.push([i,y]);est.push([i,m]);upper.push([i,m+1.96*Math.sqrt(P)]);lower.push([i,m-1.96*Math.sqrt(P)]);}
 add(36,'kalman-sequential','カルマンフィルタの逐次更新','乱数固定の局所水準モデル。状態ノイズ分散0.25、観測ノイズ分散4、初期推定平均0・分散1。初期の真の状態は説明用に0に固定。真の状態はシミュレーションでのみ既知。上下限は各時点の条件付き95%区間。',[panel('時点','状態・観測値',[data('真の状態',truth),data('観測値',obs,'points'),data('フィルタ推定',est)]),panel('時点','推定と区間',[data('推定',est),data('上限',upper),data('下限',lower)])]);
}
{
 const r=rng(37),ts=seq(0,30,31);let b=1;const coef=ts.map((i)=>{b+=.15*gaussian(r);return b;});const input=ts.map(i=>1+.5*Math.sin(i)),obs=ts.map((i)=>coef[i]*input[i]+.25*gaussian(r));
 add(37,'time-varying-coefficient','時変係数と観測系列','乱数固定の生成例。βはランダムウォーク、x=1+0.5sin(t)、観測誤差の標準偏差0.25。係数は生成時の真値であり推定結果ではない。',[panel('時点','係数 β',[series('真の時変係数',ts,(_,i)=>coef[i])]),panel('時点','観測値',[series('条件付き平均',ts,(_,i)=>coef[i]*input[i]),series('観測値',ts,(_,i)=>obs[i],'points')])]);
}
{
 const a=seq(0,1),f=p=>6435*p**8*(1-p)**4;
 const cdf=p=>sum(seq(.5*p/2000,p-.5*p/2000,2000).map(x=>f(x)*p/2000));
 const quant=q=>{let l=0,h=1;for(let i=0;i<35;i++){let m=(l+h)/2;if(cdf(m)<q)l=m;else h=m;}return (l+h)/2;};
 const lo=quant(.025),hi=quant(.975);
 close(cdf(hi)-cdf(lo),.95,1e-5);
 add(40,'posterior-credible-interval','事後密度と信用区間','第39章の事後Beta(9,5)を使用。等裾95%信用区間は約'+lo.toFixed(3)+'〜'+hi.toFixed(3)+'、事後平均9/14。最高事後密度区間とは一般に異なる。',[panel('成功確率 p','事後密度',[series('事後密度',a,f),data('下限',[[lo,0],[lo,f(lo)]]),data('上限',[[hi,0],[hi,f(hi)]]),data('事後平均',[[9/14,0],[9/14,f(9/14)]])])]);
}
{
 const n=[2,5,10,25,100],y=[4,-2,3,-1,2],mu=0,s2=4,tau2=1;
 const est=n.map((v,i)=>(v*y[i]/s2+mu/tau2)/(v/s2+1/tau2));
 add(41,'hierarchical-shrinkage','階層モデルの部分プーリング','既知の群内分散4、群間分散1、全体平均0の正規階層モデル。説明用の群平均と標本数から事後平均を計算。完全プーリングは既知の全体平均0への固定として比較。',[panel('群番号','群平均・推定値',[data('非プーリング',y.map((v,i)=>[i+1,v]),'points'),data('部分プーリング',est.map((v,i)=>[i+1,v]),'points'),data('完全プーリング',n.map((v,i)=>[i+1,0]),'both')],{xt:[1,2,3,4,5]}),panel('群の標本数 n','群平均への重み',[series('n/(n+4)',seq(1,100),v=>v/(v+4))])]);
}
{
 const r=rng(42),samples=[];let x=0,accept=0;for(let i=0;i<6000;i++){let p=x+gaussian(r);if(Math.log(r())<Math.min(0,-(p*p-x*x)/2)){x=p;accept++;}samples.push(x);}
 const kept=samples.slice(1000),bins=seq(-4,4,33),hist=bins.slice(0,-1).map((v,i)=>[v+.125,kept.filter(x=>x>=v&&x<bins[i+1]).length/(kept.length*.25)]);
 add(42,'mcmc-trace-density','MCMCのトレースと標本分布','標準正規を目標とするランダムウォークMetropolis法。初期値0、提案分散1、6000反復、最初の1000を除外。受理率'+(accept/6000).toFixed(3)+'、標本平均'+mean(kept).toFixed(3)+'。この図だけでは収束を保証しない。',[panel('反復番号','母数 θ',[data('最初の500反復',samples.slice(0,500).map((v,i)=>[i,v]))]),panel('母数 θ','密度',[data('残り5000標本の密度',hist,'bar'),series('目標密度',z,v=>normal(v))])]);
}
{
 add(43,'posterior-predictive','事後予測分布と母数の不確実性','説明用モデル θ|D∼N(0,1)、新規観測|θ∼N(θ,1)。母数を平均0に固定した場合の分散1に対し、事後予測分散は2。',[panel('新規観測値','密度',[series('母数を固定 N(0,1)',z,v=>normal(v)),series('事後予測 N(0,2)',z,v=>normal(v,0,2))])]);
}
{
 add(46,'robust-losses','ロバスト推定の損失関数','二乗損失 u²/2、絶対値損失 |u|、Huber損失（閾値1）を比較。Huberは原点付近で二次、外側で線形。',[panel('残差 u','損失',[series('二乗損失',z,u=>u*u/2),series('絶対値損失',z,Math.abs),series('Huber損失',z,u=>Math.abs(u)<=1?u*u/2:Math.abs(u)-.5)])]);
}
{
 const x=seq(0,5),q=[.1,.5,.9],k=[-1.2815515655,0,1.2815515655];
 const r=rng(47),pts=Array.from({length:70},()=>{let x=5*r();return [x,1+x+(.5+.3*x)*gaussian(r)];});
 add(47,'conditional-quantile-lines','条件付き分位点の形','説明用モデル Y|x∼N(1+x,(0.5+0.3x)²)。曲線は理論分位点であり、散布点からの回帰推定結果ではない。条件付き分布の広がりがxに依存する。',[panel('説明変数 x','目的変数 y',[data('生成した観測値',pts,'points'),...q.map((v,i)=>series('分位点 '+v,x,x=>1+x+k[i]*(.5+.3*x)))])]);
}
{
 const r=rng(48),train=Array.from({length:40},()=>[2*r()-1,0]);for(const p of train)p[1]=Math.sin(3*p[0])+.25*gaussian(r);
 const test=Array.from({length:200},()=>{let x=2*r()-1;return [x,Math.sin(3*x)+.25*gaussian(r)];});
 function fit(a,d){const m=d+1,A=Array.from({length:m},(_,i)=>Array.from({length:m+1},(_,j)=>sum(a.map(([x,y])=>x**i*(j===m?y:x**j)))));for(let i=0;i<m;i++){let k=i;for(let j=i+1;j<m;j++)if(Math.abs(A[j][i])>Math.abs(A[k][i]))k=j;[A[i],A[k]]=[A[k],A[i]];let v=A[i][i];for(let j=i;j<=m;j++)A[i][j]/=v;for(let k=0;k<m;k++)if(k!==i){let w=A[k][i];for(let j=i;j<=m;j++)A[k][j]-=w*A[i][j];}}return x=>sum(A.map((row,i)=>row[m]*x**i));}
 const ds=[1,2,3,4,5,6,7,8,9,10],mse=(a,f)=>mean(a.map(([x,y])=>(y-f(x))**2));
 const cv=d=>mean([0,1,2,3,4].map(k=>mse(train.filter((_,i)=>i%5===k),fit(train.filter((_,i)=>i%5!==k),d))));
 add(48,'model-complexity-cv','モデルの複雑さと汎化誤差','乱数固定の正弦波データ。40点で多項式回帰、5分割CV、独立200点のテスト誤差を計算。テストは説明用であり選択には使わない。',[panel('多項式の次数','平均二乗誤差',[series('訓練誤差',ds,d=>mse(train,fit(train,d)),'both'),series('5分割CV',ds,cv,'both'),series('独立テスト',ds,d=>mse(test,fit(train,d)),'both')])]);
}
{
 const a=[-2,-1,0,1,2],b=[-2,-1,1,1,3],m=mean(b),slope=sum(a.map((v,i)=>v*b[i]))/10,s2=sum(a.map((v,i)=>(b[i]-m-slope*v)**2))/3;
 const x=seq(-2,2),f=x=>m+slope*x,ci=x=>3.182446*Math.sqrt(s2*(1/5+x*x/10)),pi=x=>3.182446*Math.sqrt(s2*(1+1/5+x*x/10)); const ylim=[Math.min(...x.map(v=>f(v)-pi(v))),Math.max(...x.map(v=>f(v)+pi(v)))];
 add(50,'confidence-prediction-bands','平均の信頼区間と個別予測区間','第18章の図と同じ説明用5点。正規・等分散誤差の線形回帰で自由度3のt分布を使う。予測区間は観測誤差の分散も加えるため広い。',[panel('説明変数 x','条件付き平均',[series('回帰直線',x,f),series('信頼区間 上限',x,v=>f(v)+ci(v)),series('信頼区間 下限',x,v=>f(v)-ci(v))],{ylim}),panel('説明変数 x','新規観測値',[series('回帰直線',x,f),series('予測区間 上限',x,v=>f(v)+pi(v)),series('予測区間 下限',x,v=>f(v)-pi(v))],{ylim})]);
}
{
 const x=seq(0,4);
 add(53,'mixed-effects-lines','固定効果とランダム効果','説明用の群別条件付き平均。固定効果は1+x、ランダム切片は−1,0,1、ランダム傾きは−0.5,0,0.5。後者は本文のランダム切片モデルの拡張例。',[panel('x','条件付き平均',[...[-1,0,1].map(u=>series('切片偏差 '+u,x,v=>1+v+u))]),panel('x','条件付き平均',[...[-.5,0,.5].map(u=>series('傾き偏差 '+u,x,v=>1+(1+u)*v))])]);
}
{
 const t=seq(0,6),H=t=>.1*t*t,h=t=>.2*t,S=t=>Math.exp(-H(t));
 add(54,'survival-hazard','生存関数とハザード','説明用Weibull型モデル。ハザードh(t)=0.2t、累積ハザードH(t)=0.1t²、生存関数S(t)=exp(−H(t))。瞬間率と確率は異なる。',[panel('時点 t','ハザード・累積ハザード',[series('h(t)',t,h),series('H(t)',t,H)]),panel('時点 t','生存確率',[series('S(t)',t,S)],{ylim:[0,1]})]);
}
{
 const a=[-3,-2,-1.5,-1,.5,2,2.5,3,4];let mu=[-2,1],w=[.5,.5],ll=[],hist=[];for(let i=0;i<20;i++){const v=a.map(x=>w[0]*normal(x,mu[0])+w[1]*normal(x,mu[1]));ll.push(sum(v.map(Math.log)));hist.push([...mu]);const r=a.map((x,j)=>w[0]*normal(x,mu[0])/v[j]);let s=sum(r);mu=[sum(a.map((x,j)=>x*r[j]))/s,sum(a.map((x,j)=>x*(1-r[j])))/(a.length-s)];w=[s/a.length,1-s/a.length];}assertMonotone(ll);
 function assertMonotone(a){if(a.some((x,i)=>i&&x<a[i-1]-1e-8))throw Error('EM likelihood decreased');}
 add(55,'em-iterations','EMの反復と尤度','説明用9点の二成分正規混合。分散1に固定し、初期平均−2,1・重み0.5ずつから、責任度と平均・重みを交互更新。対数尤度が減少しないことを確認。',[panel('反復番号','成分平均',[data('成分1',hist.map((v,i)=>[i,v[0]]),'both'),data('成分2',hist.map((v,i)=>[i,v[1]]),'both')]),panel('反復番号','対数尤度',[data('観測データ対数尤度',ll.map((v,i)=>[i,v]),'both')])]);
}
{
 const ts=seq(0,30,31),f=t=>Math.sin(t/4),e=t=>.2*Math.cos(t*2),g=t=>.3*Math.sin(t*1.7);
 add(56,'dynamic-factor-decomposition','共通因子と系列固有の変動','説明用の生成モデル x₁t=1.2f_t+e₁t、x₂t=0.7f_t+e₂t。共通因子を既知として構成した系列で、因子推定結果ではない。',[panel('時点','観測系列',[series('系列1',ts,t=>1.2*f(t)+e(t)),series('系列2',ts,t=>.7*f(t)+g(t))]),panel('時点','因子と固有成分',[series('共通因子',ts,f),series('固有成分1',ts,e),series('固有成分2',ts,g)])]);
}
{
 const delta=[0,.08,.15,.1],pairs=[[0,1],[0,2],[1,2],[1,3],[2,3]];
 const a=pairs.map(([i,j])=>[j,Math.exp(delta[j]-delta[i])]);
 add(57,'repeat-sales-index','リピートセールスと時点効果','説明用の誤差なしモデル。時点効果δ=(0,0.08,0.15,0.10)、同一物件の価格比は exp(δ₂−δ₁)。時点0を100とする指数は100exp(δ_t)。',[panel('売却時点','価格比',[data('各取引ペアの価格比',a,'points')],{xt:[1,2,3]}),panel('時点','価格指数',[series('時点0=100',[0,1,2,3],(_,i)=>100*Math.exp(delta[i]),'both')],{xt:[0,1,2,3]})]);
}
{
 const a=seq(0,2*Math.PI),target=[2,.6],circle=r=>a.map(t=>[target[0]+r*Math.cos(t),target[1]+r*Math.sin(t)]),r=1;
 const diamond=[[1,0],[0,1],[-1,0],[0,-1],[1,0]],disk=a.map(t=>[Math.cos(t),Math.sin(t)]),l2=target.map(v=>v/Math.hypot(...target)),l1=[1,0];
 close(Math.hypot(...l2),1);
 add(58,'regularization-geometry','L1とL2正則化の幾何学','説明用の直交設計で残差平方和の増分は(β₁−2)²+(β₂−0.6)²。制約半径1のL1解は(1,0)、L2解は(2,0.6)を長さ1へ縮小した点。軸上に解が現れる仕組みを示す。',[panel('係数 β₁','係数 β₂',[data('残差平方和の等高線',circle(Math.hypot(1,.6))),data('L1制約境界',diamond),data('L1解',[l1],'points')],{xlim:[-2,4],ylim:[-2,4],square:true}),panel('係数 β₁','係数 β₂',[data('残差平方和の等高線',circle(Math.hypot(...target)-r)),data('L2制約境界',disk),data('L2解',[l2],'points')],{xlim:[-2,4],ylim:[-2,4],square:true})]);
}
