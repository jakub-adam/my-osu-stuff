/* Fake play for setting things up in OBS without osu! open. Open the overlay with ?demo=1 */
export default function({onV2,onKeys,onErr,S,applySettings}){
  S.placeholder=true;applySettings();
  let combo=690,pp=322,c=[288,313],down=[0,0],side=0,errs=[],next=0;
  const g=()=>(Math.random()+Math.random()+Math.random()-1.5)*22;
  setInterval(()=>{const n=performance.now();
    if(n>next){const burst=(n%5200)<3400;next=n+(burst?60:190);side^=1;c[side]++;down[side]=n+(burst?52:95);combo++;errs.push(g());pp+=.05;if(combo>1762){combo=0;pp=0;errs=[]}}
    const k=i=>({count:c[i],isPressed:down[i]>n}),z={count:0,isPressed:false};onKeys({k1:k(0),k2:k(1),m1:z,m2:z},n);onErr(errs,n)},10);
  setInterval(()=>onV2({state:{name:'play'},beatmap:{artist:'t+pazolite',title:'Call me it. (500 Tortures)',version:'Terror',stats:{stars:{total:7.36},od:{converted:9}}},play:{accuracy:98.66,combo:{current:combo},pp:{current:pp,fc:512},mods:{name:''},unstableRate:112}}),150);
}
