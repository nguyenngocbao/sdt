/* ── Mô phỏng thử tải trên ảnh: thân cầu võng xuống, quả cân chồng lên, gãy tại chỗ yếu ── */
const IMG={};const need_img=k=>IMG[k]||(IMG[k]=new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.src=PHOTO[k]}));
const BODY={'Giấy phẳng':'phang','Gấp nếp':'gap','Cuộn ống':'ong','Dạng hộp':'hop'};
const DECK={phang:348,gap:352,ong:394,hop:362};
const WEAK={'giữa nhịp':600,'mối nối':790,'gần gối tựa':985,'nếp gấp':430};
async function paintSim(cv,p,k){const sh=BODY[p.pa]||'gap',[nen,body,can]=await Promise.all([need_img('nen'),need_img('than-'+sh),need_img('can')]);
 const x=cv.getContext('2d'),load=(p.tai||0)*k,bx=WEAK[p.gay],broke=p.done&&k>=1&&bx!==undefined,sag=Math.min(78,load/10);
 const dy=u=>{if(u<=150||u>=1050)return 0;let d=sag*Math.sin(Math.PI*(u-150)/900);if(broke)d+=44*(u<bx?(u-150)/(bx-150):(1050-u)/(1050-bx));return d};
 x.clearRect(0,0,1200,800);x.drawImage(nen,0,0,1200,800);
 if(sag>4){const g=x.createRadialGradient(600,560,20,600,560,420);g.addColorStop(0,`rgba(90,60,30,${Math.min(.28,sag/260)})`);g.addColorStop(1,'rgba(90,60,30,0)');x.fillStyle=g;x.fillRect(150,500,900,130)}
 for(let u=0;u<1200;u+=4)x.drawImage(body,u,0,4,300,u,200+dy(u+2),4.6,300);
 const n=Math.min(6,Math.ceil(load/150));for(let i=0;i<n;i++)x.drawImage(can,540,DECK[sh]-92+dy(600)-i*58,120,118);
 if((broke||p.weak)&&bx!==undefined){const y=DECK[sh]+45+dy(bx);x.strokeStyle='#e0485f';x.lineWidth=7;x.setLineDash(broke?[]:[18,12]);x.beginPath();x.ellipse(bx,y,62,80,0,0,7);x.stroke();x.setLineDash([])
  ;if(broke){x.lineWidth=3;x.strokeStyle='#8a7f78';x.beginPath();x.moveTo(bx-4,DECK[sh]+8+dy(bx));x.lineTo(bx+7,DECK[sh]+40+dy(bx));x.lineTo(bx-5,DECK[sh]+70+dy(bx));x.stroke()}}}
let lastSim='';
function mountSims(root){root.querySelectorAll('canvas.sim').forEach(cv=>{const p=JSON.parse(cv.dataset.p),key=cv.dataset.p+G.sid,anim=p.done&&key!==lastSim&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(p.done)lastSim=key;if(!anim){paintSim(cv,p,p.done?1:0);return}let t0=null;const step=ms=>{if(!cv.isConnected){return}if(t0===null)t0=ms;const k=Math.min(1,(ms-t0)/2600);paintSim(cv,p,k).then(()=>k<1&&requestAnimationFrame(step))};requestAnimationFrame(step)})}
const replay=()=>{lastSim=''};
