// Puzzle generator for a sum-grid puzzle: digits 1-9 (repeats allowed),
// row sums, column sums, cage sums, some given cells. Unique solution.
function rng(seed){let s=seed>>>0;return()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}}
function makeCages(n,R,minS,maxS){
  const id=Array(n*n).fill(-1);const cages=[];
  const order=[...Array(n*n).keys()];
  for(let i=order.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[order[i],order[j]]=[order[j],order[i]]}
  const nb=c=>{const r=(c/n)|0,k=c%n,a=[];if(r>0)a.push(c-n);if(r<n-1)a.push(c+n);if(k>0)a.push(c-1);if(k<n-1)a.push(c+1);return a};
  for(const start of order){ if(id[start]>=0)continue;
    const target=minS+Math.floor(R()*(maxS-minS+1));
    const cells=[start];id[start]=cages.length;
    while(cells.length<target){const fr=[];for(const c of cells)for(const m of nb(c))if(id[m]<0)fr.push(m);
      if(!fr.length)break;const m=fr[Math.floor(R()*fr.length)];id[m]=cages.length;cells.push(m)}
    cages.push(cells)}
  // merge singletons into a neighbour cage
  for(let i=0;i<cages.length;i++){ if(cages[i].length===1){const c=cages[i][0];const ns=nb(c).map(m=>id[m]).filter(x=>x!==i);
      const t=ns.sort((a,b)=>cages[a].length-cages[b].length)[0];cages[t].push(c);id[c]=t;cages[i]=[]}}
  const out=cages.filter(c=>c.length);out.forEach((c,i)=>c.forEach(x=>id[x]=i));
  return {cages:out,id};
}
// count solutions (up to lim) via interval propagation + branching
function count(n,cons,fixed,lim){
  const N=n*n;const lo=new Int8Array(N).fill(1),hi=new Int8Array(N).fill(9);
  for(let i=0;i<N;i++)if(fixed[i]){lo[i]=hi[i]=fixed[i]}
  const cellCons=Array.from({length:N},()=>[]);cons.forEach((c,k)=>c.cells.forEach(x=>cellCons[x].push(k)));
  let found=0,nodes=0;
  function prop(lo,hi){
    const q=cons.map((_,k)=>k);const inq=new Uint8Array(cons.length).fill(1);
    while(q.length){const k=q.pop();inq[k]=0;const {cells,sum}=cons[k];
      let sl=0,sh=0;for(const x of cells){sl+=lo[x];sh+=hi[x]}
      if(sl>sum||sh<sum)return false;
      for(const x of cells){const nl=Math.max(lo[x],sum-(sh-hi[x])),nh=Math.min(hi[x],sum-(sl-lo[x]));
        if(nl>nh)return false;
        if(nl!==lo[x]||nh!==hi[x]){sl+=nl-lo[x];sh+=nh-hi[x];lo[x]=nl;hi[x]=nh;for(const j of cellCons[x])if(!inq[j]){inq[j]=1;q.push(j)}}}}
    return true}
  function rec(lo,hi){ if(found>=lim)return; if(++nodes>2e6){found=lim+1;return}
    if(!prop(lo,hi))return;
    let best=-1,bw=99;for(let i=0;i<N;i++){const w=hi[i]-lo[i];if(w>0&&w<bw){bw=w;best=i}}
    if(best<0){found++;return}
    for(let v=lo[best];v<=hi[best];v++){const l2=lo.slice(),h2=hi.slice();l2[best]=h2[best]=v;rec(l2,h2);if(found>=lim)return}}
  rec(lo,hi);return {found,nodes};
}
function logic(n,cons,fixed){const N=n*n;const lo=new Int8Array(N).fill(1),hi=new Int8Array(N).fill(9);
  for(let i=0;i<N;i++)if(fixed[i]){lo[i]=hi[i]=fixed[i]}
  let ch=true,steps=0;while(ch){ch=false;steps++;for(const {cells,sum} of cons){let sl=0,sh=0;for(const x of cells){sl+=lo[x];sh+=hi[x]}
    if(sl>sum||sh<sum)return -1;
    for(const x of cells){const nl=Math.max(lo[x],sum-(sh-hi[x])),nh=Math.min(hi[x],sum-(sl-lo[x]));if(nl!==lo[x]||nh!==hi[x]){sl+=nl-lo[x];sh+=nh-hi[x];lo[x]=nl;hi[x]=nh;ch=true}}}}
  for(let i=0;i<N;i++)if(lo[i]!==hi[i])return -1;return steps}
function build(n,seed,minS,maxS,extraKeep){
  const R=rng(seed);
  const sol=Array.from({length:n*n},()=>1+Math.floor(R()*9));
  const {cages,id}=makeCages(n,R,minS,maxS);
  const cons=[];
  for(let r=0;r<n;r++){const cells=[];for(let c=0;c<n;c++)cells.push(r*n+c);cons.push({cells,sum:cells.reduce((a,x)=>a+sol[x],0)})}
  for(let c=0;c<n;c++){const cells=[];for(let r=0;r<n;r++)cells.push(r*n+c);cons.push({cells,sum:cells.reduce((a,x)=>a+sol[x],0)})}
  for(const cg of cages)cons.push({cells:cg,sum:cg.reduce((a,x)=>a+sol[x],0)});
  // start with all givens, remove in random order while unique
  const fixed=sol.slice();const order=[...Array(n*n).keys()];for(let i=order.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[order[i],order[j]]=[order[j],order[i]]}
  for(const i of order){const v=fixed[i];fixed[i]=0;if(logic(n,cons,fixed)<0)fixed[i]=v}
  // easier levels: put back some givens
  let add=extraKeep;for(const i of order){if(add<=0)break;if(!fixed[i]){fixed[i]=sol[i];add--}}
  return {steps:logic(n,cons,fixed),n,sol:sol.join(''),cage:id.join(','),givens:fixed.map(v=>v||0).join(''),nGiven:fixed.filter(Boolean).length,cages:cages.length};
}
module.exports={build,count};
if(require.main===module){
  const [n,minS,maxS,extra,k]=process.argv.slice(2).map(Number);
  const t=Date.now();
  for(let s=1;s<=k;s++){const p=build(n,s*7919+n,minS,maxS,extra);console.log(p.nGiven,p.cages,p.steps)}
  console.log('ms',Date.now()-t)
}
