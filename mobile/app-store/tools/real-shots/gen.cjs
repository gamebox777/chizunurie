const fs=require('fs');const D=require('path').resolve(__dirname,'../../../../frontend/public/data')+'/';
const g=JSON.parse(fs.readFileSync(D+'muni-classify.geojson'));
console.log(JSON.stringify(g.features[0].properties));
const F=g.features.filter(f=>f.geometry).map(f=>{const ps=f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates;return{p:f.properties,parts:ps.map(r=>{let b=[999,999,-999,-999];for(const[x,y]of r[0]){b[0]=Math.min(b[0],x);b[1]=Math.min(b[1],y);b[2]=Math.max(b[2],x);b[3]=Math.max(b[3],y)}return{r,b}})}});
const inr=(x,y,r)=>{let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const[a,b]=r[i],[d,e]=r[j];if((b>y)!==(e>y)&&x<(d-a)*(y-b)/(e-b)+a)c=!c}return c};
const muni=(x,y)=>{for(const f of F)for(const{r,b}of f.parts)if(x>=b[0]&&x<=b[2]&&y>=b[1]&&y<=b[3]&&inr(x,y,r[0])&&!r.slice(1).some(h=>inr(x,y,h)))return f.p;return null};
let s=7;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;
const code=(r,c)=>(r+10800)*30000+c+14400;const out=new Map();
const key=p=>p.N03_001+'|'+(p.N03_004||'')+(p.N03_005||'');
const add=(r,c,mode,mask)=>{const id=code(r,c);const m=muni((c+.5)/80,(r+.5)/120);if(!m)return;const o=out.get(id);if(o&&mode==='manual')return;const mk=mask===undefined?0n:mask|(o&&o.mode==='gps'?o.mask:0n);out.set(id,{mode,mask:mk,m:key(m)})};
// 面で広げた塗り（ふちはでこぼこ）
const blob=(lng,lat,R)=>{const ph=[rnd()*6,rnd()*6,rnd()*6];const n=Math.ceil(R*1.4);const r0=Math.floor(lat*120),c0=Math.floor(lng*80);
 for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++){const a=Math.atan2(i,j),d=Math.hypot(i,j)*(1);const q=R*(1+.22*Math.sin(2*a+ph[0])+.14*Math.sin(5*a+ph[1])+.08*Math.sin(9*a+ph[2]));if(d<q-1||(d<q&&rnd()<.6))add(r0+i,c0+j,'manual')}};
// 歩いた道
const walk=pts=>{for(let i=1;i<pts.length;i++){const[a,b]=pts[i-1],[c,d]=pts[i];const n=Math.ceil(Math.hypot((c-a)*80,(d-b)*120)*24);for(let k=0;k<=n;k++){const x=a+(c-a)*k/n,y=b+(d-b)*k/n;const R=Math.floor(y*120),C=Math.floor(x*80);const sr=Math.min(7,Math.floor((y*120-R)*8)),sc=Math.min(7,Math.floor((x*80-C)*8));add(R,C,'gps',1n<<BigInt(sr*8+sc))}}};
blob(139.70,35.66,7);blob(139.62,35.70,5);blob(139.48,35.68,5);blob(139.64,35.46,6);blob(139.55,35.33,3);blob(139.78,35.86,4);
for(const[x,y,r]of[[139.1,35.25,11],[138.73,35.4,17],[138.38,34.98,14],[137.72,34.75,12],[136.95,35.15,22],[136.65,36.55,15],[137.2,36.65,13],[138.2,36.6,18],[138.0,36.2,14],[135.76,35.0,14],[135.5,34.68,19],[135.2,34.72,10],[135.85,34.6,14],[133.93,34.67,14],[132.46,34.42,15],[130.42,33.58,17],[130.7,32.8,13],[131.5,33.3,12],[130.55,31.6,12],[127.75,26.35,11],[134.05,34.3,12],[132.77,33.84,12],[133.53,33.56,10],[140.88,38.27,18],[140.35,38.25,9],[139.9,37.5,13],[139.05,37.9,14],[141.15,39.7,13],[140.74,40.82,12],[140.1,39.7,11],[141.35,43.06,24],[142.37,43.77,16],[140.73,41.78,10],[143.2,42.92,17],[139.88,36.56,14],[140.45,36.37,12],[140.1,35.6,11],[132.9,35.4,11],[134.2,35.5,9],[135.77,33.6,9]])blob(x,y,r);
// 東京の道（渋谷→原宿→新宿→四ツ谷→皇居→東京駅→上野→浅草、東京駅→品川）
walk([[139.7016,35.6580],[139.7027,35.6702],[139.7003,35.6896],[139.7192,35.6880],[139.7300,35.6860],[139.7445,35.6845],[139.7528,35.6815],[139.7671,35.6812],[139.7709,35.6917],[139.7745,35.7075],[139.7773,35.7138],[139.7920,35.7118],[139.7967,35.7148],[139.8107,35.7101]]);
walk([[139.7671,35.6812],[139.7635,35.6720],[139.7585,35.6664],[139.7454,35.6586],[139.7476,35.6455],[139.7387,35.6285]]);
walk([[139.7016,35.6580],[139.7100,35.6467],[139.7158,35.6339],[139.7238,35.6262],[139.7387,35.6285]]);
// 旅の道筋（東海道・山陽、東北、北陸、中央、京都と大阪の街歩き）
walk([[139.767,35.681],[139.622,35.466],[139.155,35.256],[138.86,35.12],[138.389,34.972],[137.735,34.704],[136.882,35.171],[136.30,35.32],[135.759,34.986],[135.50,34.733],[135.195,34.69],[134.69,34.827],[133.918,34.666],[132.475,34.398],[131.42,34.05],[130.88,33.886],[130.42,33.59]]);
walk([[139.767,35.681],[139.624,35.906],[139.898,36.559],[140.388,37.398],[140.882,38.26],[141.137,39.701],[140.735,40.828]]);
walk([[139.624,35.906],[139.01,36.32],[138.188,36.643],[137.21,36.70],[136.648,36.578]]);
walk([[139.70,35.69],[139.34,35.655],[138.569,35.667],[138.11,36.04],[137.964,36.231]]);
walk([[135.759,34.986],[135.768,35.011],[135.782,35.004],[135.79,35.027],[135.729,35.039],[135.713,35.023],[135.678,35.015]]);
walk([[135.50,34.733],[135.499,34.70],[135.501,34.669],[135.526,34.687],[135.506,34.653]]);
const rows=[...out].map(([id,v],i)=>({sourceLayer:'mesh',keyCode:String(id),mode:v.mode,municipality:v.m,region:null,walkedMask:BigInt.asIntN(64,v.mask).toString(),paintedAt:new Date(Date.UTC(2026,8,1)+i*9e5).toISOString()}));
fs.writeFileSync('painted.json',JSON.stringify({painted:rows}));
console.log(rows.length,rows.filter(r=>r.mode==='gps').length,new Set(rows.map(r=>r.municipality)).size,rows[0]);
