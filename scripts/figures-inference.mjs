import {add,panel,series,data,seq,mean,sum,normal,rng,gaussian,close} from './figure-core.mjs';
const x=seq(-4,4), t=seq(0,12,13);
{
 const r=rng(9), groups=[1,5,30].map(n=>Array.from({length:12000},()=>Math.sqrt(n)*(mean(Array.from({length:n},()=>-Math.log(r())))-1)));
 const bins=seq(-4,5,37), hist=a=>bins.slice(0,-1).map((v,i)=>[v+.125,a.filter(z=>z>=v&&z<bins[i+1]).length/(a.length*.25)]);
 add(9,'clt-shapes','中心極限定理と標本平均','指数分布（平均・分散1）から独立標本を生成し、標準化した平均の密度を比較。各12000回、乱数固定。', [panel('標準化した平均','密度',[...groups.map((a,i)=>data('n='+[1,5,30][i],hist(a))),series('標準正規',seq(-4,5),z=>normal(z))])]);
}
{
 add(10,'bias-variance','バイアスと分散','真値0に対して、説明用の推定量分布 N(0,1)、N(1,0.25) を比較。平均二乗誤差はそれぞれ1、1.25。',[panel('推定値','密度',[series('不偏・分散1',x,z=>normal(z)),series('バイアス1・分散0.25',x,z=>normal(z,1,.25))])]);
}
{
 const p=seq(.01,.99),ll=p=>7*Math.log(p)+3*Math.log(1-p),max=ll(.7);
 add(11,'likelihood-curves','尤度と対数尤度の最大点','10回中7回成功のベルヌーイ標本。比較のため尤度を最大値1に、対数尤度を最大値0に調整。どちらも p=0.7 で最大。',[panel('成功確率 p','相対尤度',[series('L(p)/L(0.7)',p,z=>Math.exp(ll(z)-max)),data('最大点',[[.7,1]],'points')]),panel('成功確率 p','相対対数尤度',[series('log L(p)−log L(0.7)',p,z=>ll(z)-max),data('最大点',[[.7,0]],'points')])]);
}
{
 const z=seq(-4,7),crit=1.64485362695147;
 add(13,'test-power','棄却域と検出力','右片側Z検定の説明例。帰無分布 N(0,1)、対立分布 N(2,1)、棄却境界1.645。境界右側の面積がそれぞれ有意水準0.05と検出力約0.639。',[panel('検定統計量 Z','密度',[series('帰無分布',z,a=>normal(a)),series('対立分布',z,a=>normal(a,2)),data('棄却境界',[[crit,0],[crit,.43]])])]);
}
{
 add(14,'fisher-curvature','情報量と対数尤度の曲率','分散1の正規平均モデルで標本平均0を固定。相対対数尤度は −nθ²/2、情報量は n。n=1、4、16で曲率を比較。',[panel('母数 θ','相対対数尤度',[1,4,16].map(n=>series('n='+n,seq(-1.5,1.5),z=>-n*z*z/2)))]);
}
{
 const r=rng(15),a=[2,4,5,8,11],b=Array.from({length:6000},()=>mean(Array.from({length:a.length},()=>a[Math.floor(r()*a.length)])));
 const counts=new Map();for(const z of b)counts.set(z,(counts.get(z)||0)+1);
 add(15,'bootstrap-distribution','ブートストラップ標本平均','説明用標本2,4,5,8,11からサイズ5の復元抽出を6000回実行。棒は平均の経験確率。元の標本平均は6。',[panel('再標本化した平均','経験確率',[data('ブートストラップ分布',[...counts].sort((a,b)=>a[0]-b[0]).map(([z,n])=>[z,n/b.length]),'bar')])]);
}
{
 const contour=(r,q)=>seq(0,2*Math.PI).map(a=>{let u=Math.sqrt(q/(1+r))*Math.cos(a),v=Math.sqrt(q/(1-r))*Math.sin(a);return [1+(u+v)/Math.SQRT2,1+(u-v)/Math.SQRT2];});
 add(17,'collinearity-contours','多重共線性と残差平方和','標準化した2説明変数の相関を0と0.95に設定。最小点(1,1)からの平方和増分の等高線を比較。同一の座標尺度で、相関が強い場合は谷が細長くなる。',[0,.95].map(r=>panel('係数 β₁','係数 β₂',[1,2,4].map(q=>data('平方和増分 '+q,contour(r,q))),{title:'説明変数の相関 '+r,xlim:[-6,8],ylim:[-6,8],square:true})));
}
{
 const a=[-2,-1,0,1,2],b=[-2,-1,1,1,3],m=mean(b),slope=sum(a.map((v,i)=>v*b[i]))/10,s2=sum(a.map((v,i)=>(b[i]-m-slope*v)**2))/3;
 const z=seq(-2,2),f=x=>m+slope*x,se=x=>3.182446*Math.sqrt(s2*(1/5+x*x/10));
 add(18,'regression-confidence-band','回帰平均の信頼帯','説明用5点の最小二乗回帰。自由度3のt値を使用した点ごとの95%信頼区間（同時信頼帯ではない）。',[panel('説明変数 x','目的変数 y',[data('観測値',a.map((v,i)=>[v,b[i]]),'points'),series('回帰平均',z,f),series('上限',z,x=>f(x)+se(x)),series('下限',z,x=>f(x)-se(x))])]);
}
{
 const z=seq(-3,3,25),r=rng(19);
 add(19,'residual-patterns','残差プロットによるモデル診断','説明用の残差パターン。曲線的な偏りは非線形性、広がりの変化は不均一分散を疑う手掛かり。実データへの回帰結果ではない。',[panel('予測値','残差',[series('非線形性',z,a=>a*a-mean(z.map(v=>v*v)),'points'),data('残差0',[[-3,0],[3,0]])]),panel('予測値','残差',[series('不均一分散',z,a=>(.2+.25*(a+3))*gaussian(r),'points'),data('残差0',[[-3,0],[3,0]])])]);
}
{
 const z=seq(-3,3);
 add(20,'glm-links','逆リンク関数と条件付き平均','同じ線形予測子ηを恒等・ロジット・対数リンクの逆関数へ入力。ロジットでは0〜1、対数では正の平均を得る。',[panel('線形予測子 η','平均 μ',[series('恒等',z,a=>a),series('ロジット逆関数',z,a=>1/(1+Math.exp(-a)))]),panel('線形予測子 η','平均 μ',[series('対数リンクの逆関数',z,a=>Math.exp(a))])]);
}
{
 const z=seq(-2,2);
 add(21,'nonlinear-slope','二次回帰と局所的な傾き','説明用モデル μ(x)=1+x+x²。局所的な傾きは1+2x。x=−1と1における接線を比較。',[panel('説明変数 x','条件付き平均',[series('二次回帰',z,a=>1+a+a*a),series('x=−1 の接線',seq(-1.6,-.4),a=>1-(a+1)),series('x=1 の接線',seq(.4,1.6),a=>3+3*(a-1))])]);
}
{
 const a=[1,2,3],b=[3,4,5];
 add(22,'fixed-effects-within','固定効果と群内の変化','説明用モデル y=α_j+2x。群Aの切片8、群Bの切片0。群間では逆向きに見えても各群内の傾きは2。中心化すると群固有切片が消える。',[panel('x','y',[series('群A',a,z=>8+2*z,'both'),series('群B',b,z=>2*z,'both')]),panel('群内中心化 x','群内中心化 y',[series('群A・B共通',[-1,0,1],z=>2*z,'both')])]);
}
{
 add(28,'pca-scree','固有値と寄与率','本文の相関行列（相関0.8）の固有値1.8と0.2。寄与率は90%と10%、累積寄与率は90%と100%。',[panel('主成分番号','固有値',[data('固有値',[[1,1.8],[2,.2]],'both')],{xt:[1,2]}),panel('主成分番号','累積寄与率',[data('累積寄与率',[[1,.9],[2,1]],'both')],{xt:[1,2],ylim:[0,1]})]);
}
{
 const z=seq(-3,3),load=[.9,.6,-.4];
 add(29,'factor-loadings','因子負荷量と観測変数','単一因子 f に対して条件付き平均 E[x|f]=Λf（誤差平均0）。負荷量0.9、0.6、−0.4を比較。因子分散1、独立誤差なら変数1と2の共分散は0.54。',[panel('潜在因子 f','観測変数の条件付き平均',load.map((a,i)=>series('変数'+(i+1)+'：負荷量 '+a,z,v=>a*v)))]);
}
{
 const a=[[0,0],[0,1],[1,0],[1,1],[4,3],[4,4],[5,3],[5,4]],init=[[0,0],[1,0]];
 let centers=init,history=[];
 for(let j=0;j<4;j++){let g=[[],[]];for(const p of a){let d=centers.map(c=>(p[0]-c[0])**2+(p[1]-c[1])**2);g[d[0]<=d[1]?0:1].push(p);}let loss=sum(g.flatMap((s,k)=>s.map(p=>(p[0]-centers[k][0])**2+(p[1]-centers[k][1])**2)));history.push(loss);centers=g.map((s,k)=>s.length?[mean(s.map(p=>p[0])),mean(s.map(p=>p[1]))]:centers[k]);}
 if(history.some((v,i)=>i&&v>history[i-1]+1e-8))throw Error('kmeans objective increased');
 add(30,'kmeans-iterations','k-meansの中心更新','説明用8点、初期中心(0,0),(1,0)。最近中心への割当と平均による中心更新を反復。目的関数が増加しないことを確認。',[panel('変数1','変数2',[data('データ',a,'points'),data('初期中心',init,'points'),data('最終中心',centers,'points')]),panel('反復番号','クラスタ内平方和',[data('目的関数',history.map((v,i)=>[i,v]),'both')],{xt:[0,1,2,3]})]);
}
{
 add(31,'autocorrelation-functions','自己相関関数の形','理論ACFを比較。白色雑音はラグ0以外0、定常AR(1)ではρ(k)=φ^k。φ=0.7と−0.7の違いを示す。',[panel('ラグ k','自己相関',[series('白色雑音',t,k=>k===0?1:0,'both'),series('AR(1) φ=0.7',t,k=>.7**k,'both'),series('AR(1) φ=−0.7',t,k=>(-.7)**k,'both')],{ylim:[-1,1]})]);
}
{
 add(32,'arma-impulse-response','AR・MAのインパルス応答','平均を除いたモデルに時点0で単位ショック、以後のショック0を与える。AR(1) φ=0.7ではφ^k、MA(1) θ=0.7では時点0と1だけ応答。',[panel('ショック後の時点 k','応答',[series('AR(1)',t,k=>.7**k,'both'),series('MA(1)',t,k=>k===0?1:k===1?.7:0,'both')])]);
}
{
 const ts=seq(0,23,24),f=t=>10+.5*t+3*Math.sin(2*Math.PI*t/6);
 add(33,'seasonal-differences','差分によるトレンド・季節性の除去','説明用系列 10+0.5t+3sin(2πt/6)。一階差分では季節変動が残り、周期6の季節差分は一定3となる。',[panel('時点 t','原系列',[series('原系列',ts,f,'both')]),panel('時点 t','差分',[series('一階差分',ts.slice(1),t=>f(t)-f(t-1),'both'),series('季節差分（6）',ts.slice(6),t=>f(t)-f(t-6),'both')])]);
}
