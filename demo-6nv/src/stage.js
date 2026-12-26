/* ── Bộ dựng 3D dùng chung: ánh sáng, bệ, camera chuyển động, vật lý quả cân ── */
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const F=(w,s)=>`${w} ${s}px BVP, system-ui, sans-serif`;
function rr(x,a,b,w,h,r){x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath()}
function tex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.minFilter=THREE.LinearFilter;return t}
function tag(text,x,y,z,hot){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tex(320,84,(c,w,h)=>{rr(c,3,3,w-6,h-6,38);c.fillStyle=hot?'#ffb020':'#ffffff';c.fill();c.fillStyle='#0b1a33';c.font=F(800,34);c.textAlign='center';c.fillText(text,w/2,55,w-30)}),transparent:true,depthTest:false}));s.scale.set(1.35,.355,1);s.position.set(x,y,z);s.renderOrder=5;V.scene.add(s);return s}
const P=(x,y,z)=>new THREE.Vector3(x,y,z);
const M=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.6,metalness:.05},o||{}));
function solid(geo,mat,x,y,z,g){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;(g||V.scene).add(m);return m}
const bx=(w,h,d)=>new THREE.BoxGeometry(w,h,d);
const ease=x=>1-Math.pow(1-x,3);
function studio(radius){V.scene=new THREE.Scene();V.cam=new THREE.PerspectiveCamera(36,2,.1,100);V.ticks=[];V.shake=0;
 V.scene.background=tex(512,512,(x,w,h)=>{const g=x.createRadialGradient(w/2,h*.46,20,w/2,h*.5,w*.72);g.addColorStop(0,'#3563b4');g.addColorStop(.5,'#1b3468');g.addColorStop(1,'#070f24');x.fillStyle=g;x.fillRect(0,0,w,h)});
 V.scene.add(new THREE.HemisphereLight(0xdbe8ff,0x1a2750,.42));
 const sun=new THREE.DirectionalLight(0xfff0d4,.6);sun.position.set(3.5,8,4.5);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-7,right:7,top:7,bottom:-7});sun.shadow.bias=-.0008;V.scene.add(sun);
 const rim=new THREE.DirectionalLight(0x5fa0ff,.32);rim.position.set(-5,3,-5);V.scene.add(rim);
 solid(new THREE.CylinderGeometry(radius,radius+.15,.35,72),M(0x22386b,{roughness:.35,metalness:.3}),0,-1.3,0).castShadow=false;
 const ring=new THREE.Mesh(new THREE.TorusGeometry(radius+.04,.035,8,120),new THREE.MeshBasicMaterial({color:0x6fb0ff}));ring.rotation.x=Math.PI/2;ring.position.y=-1.13;V.scene.add(ring);
 const halo=new THREE.Mesh(new THREE.TorusGeometry(radius+.55,.012,6,120),new THREE.MeshBasicMaterial({color:0x6fb0ff,transparent:true,opacity:.35}));halo.rotation.x=Math.PI/2;halo.position.y=-1.45;V.scene.add(halo);
 if(!RM){V.ticks.push(t=>{halo.scale.setScalar(1+.05*Math.sin(t*1.4));halo.material.opacity=.25+.2*Math.sin(t*1.4)});
  const n=130,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=(Math.random()-.5)*18;a[i*3+1]=Math.random()*8-2;a[i*3+2]=(Math.random()-.7)*12}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(a,3));const pts=new THREE.Points(g,new THREE.PointsMaterial({color:0x9cc4ff,size:.045,transparent:true,opacity:.7}));V.scene.add(pts);
  V.ticks.push((t,dt)=>{for(let i=0;i<n;i++){a[i*3+1]+=dt*(.12+(i%5)*.03);if(a[i*3+1]>6)a[i*3+1]=-2}g.attributes.position.needsUpdate=true})}}
/* một nhịp cầu giấy ghép từ 26 lát để võng và gãy được */
const PAPER=0xf2ead6,SPAN=4.4;
function slab(w,h,d,c,y,z){const m=new THREE.Mesh(bx(w,h,d),M(c||PAPER,{roughness:.92}));m.position.set(0,y||0,z||0);m.castShadow=m.receiveShadow=true;return m}
function bridge(kind,W){const n=26,len=SPAN+.7,dx=len/n,list=[],g=new THREE.Group(),alt=0xddd2b3;
 for(let i=0;i<n;i++){const u=new THREE.Group(),x=-len/2+dx*(i+.5);
  if(kind==='phang')u.add(slab(dx+.012,.04,W));
  if(kind==='gap'){const k=8,d=W/k;for(let j=0;j<k;j++){const m=slab(dx+.012,.03,d*1.34,j%2?alt:PAPER,.08,-W/2+d*(j+.5));m.rotation.x=(j%2?1:-1)*.72;u.add(m)}}
  if(kind==='ong'){const k=4;for(let j=0;j<k;j++){const m=new THREE.Mesh(new THREE.CylinderGeometry(W/k/2,W/k/2,dx+.012,16,1,true),M(j%2?alt:PAPER,{side:THREE.DoubleSide}));m.rotation.z=Math.PI/2;m.position.set(0,W/k/2,-W/2+W/k*(j+.5));m.castShadow=true;u.add(m)}}
  if(kind==='hop'){u.add(slab(dx+.012,.035,W,PAPER,.3),slab(dx+.012,.035,W,alt,0),slab(dx+.012,.3,.035,alt,.15,W/2),slab(dx+.012,.3,.035,alt,.15,-W/2));if(i%4===0)u.add(slab(.035,.3,W,0xcdbf9a,.15))}
  g.add(u);list.push({u,x})}
 return {g,list,top:kind==='hop'?.33:kind==='ong'?W/4:kind==='gap'?.15:.03}}
function blocks(depth,z0){[-SPAN/2-.42,SPAN/2+.42].forEach(x=>{solid(bx(.84,1.08,depth),M(0xc8965a,{roughness:.7}),x,-.585,z0||0);solid(bx(.86,.05,depth+.02),M(0xe6bd83),x,-.02,z0||0)})}
/* một cây cầu có tải: lò xo võng, quả cân rơi nảy, gãy và văng mảnh */
function loaded(kind,W,z,gay,fix,x0){const b=bridge(kind,W),root=new THREE.Group();root.position.set(x0||0,0,z);V.scene.add(root);root.add(b.g);
 const gx=GAYX[gay]??0,half=SPAN/2;
 if(fix!==undefined){const fx=GAYX[fix]||0;b.list.filter(q=>Math.abs(q.x-fx)<.42).forEach(q=>q.u.add(slab(.18,.04,W+.09,0xff9f1c,b.top+.025)))}
 const ring=new THREE.Mesh(new THREE.TorusGeometry(W*.66,.035,8,48),new THREE.MeshBasicMaterial({color:0xff5147}));ring.rotation.y=Math.PI/2;ring.visible=false;root.add(ring);
 const glow=new THREE.PointLight(0xff4a3d,0,1.5);root.add(glow);
 const discs=[];for(let i=0;i<16;i++){const d=solid(new THREE.CylinderGeometry(.33,.33,.082,32),M(i%2?0xd59a24:0xf5c553,{metalness:.45,roughness:.3,emissive:0x2e1c00}),0,3,0,root);d.visible=false;d.userData={vy:0};discs.push(d)}
 const bits=[];for(let i=0;i<34;i++){const m=solid(bx(.09,.015,.13),M(PAPER),0,0,0,root);m.visible=false;bits.push(m)}
 let sag=0,sv=0,br=0,bv=0,was=false;
 return {step(load,cap,t,dt){const broke=load>cap,want=Math.min(1,Math.pow(load/cap,1.6))*.42;
   sv+=((want-sag)*150-sv*9)*dt;sag+=sv*dt;bv+=(((broke?1:0)-br)*90-bv*8)*dt;br+=bv*dt;
   const yAt=x=>{const u=(x+half)/SPAN;const bend=u>0&&u<1?-sag*Math.sin(Math.PI*u):0;const k=x<gx?Math.max(0,(x+half)/(gx+half)):Math.max(0,(half-x)/(half-gx));return bend*(1-Math.min(1,br))-.92*br*k};
   b.list.forEach(q=>{q.u.position.set(q.x,yAt(q.x),0);q.u.rotation.z=Math.atan((yAt(q.x+.05)-yAt(q.x-.05))/.1)});
   if(broke&&!was){V.shake=RM?0:1;bits.forEach(m=>{m.visible=!RM;m.position.set(gx+(Math.random()-.5)*.3,yAt(gx)+.1,(Math.random()-.5)*W);m.userData={v:P((Math.random()-.5)*2.6,1+Math.random()*2.6,(Math.random()-.5)*2.6),r:Math.random()*9}});
     discs.forEach((d,i)=>{d.userData.vx=((i%5)-2)*.7+(Math.random()-.5);d.userData.vz=(Math.random()-.5)*1.6;d.userData.vy=1+Math.random()*1.5})}
   if(!broke&&was){bits.forEach(m=>m.visible=false);discs.forEach(d=>d.visible=false)}was=broke;
   bits.forEach(m=>{if(!m.visible)return;const u=m.userData;if(m.position.y>-1.1){u.v.y-=9*dt;m.position.addScaledVector(u.v,dt);m.rotation.x+=u.r*dt;m.rotation.z+=u.r*.7*dt}else{m.position.y=-1.11;m.rotation.set(0,u.r,0)}});
   const warn=broke||load>=cap*.75;ring.visible=warn&&load>0;glow.intensity=warn&&load>0?.45+Math.sin(t*7)*.25:0;ring.position.set(gx,yAt(gx)+b.top,0);glow.position.set(gx,yAt(gx)+.4,.3);ring.scale.setScalar(1+Math.sin(t*7)*.09);
   const nd=Math.min(16,Math.round(load/50));
   discs.forEach((d,i)=>{const on=i<nd,u=d.userData;if(on&&!d.visible){d.position.set(0,2.6,0);d.rotation.set(0,0,0);u.vy=0}d.visible=on;if(!on)return;
     u.vy-=20*dt;d.position.y+=u.vy*dt;
     if(broke){d.position.x+=(u.vx||0)*dt;d.position.z+=(u.vz||0)*dt;const floor=-1.07+(i%3)*.085;if(d.position.y<floor){d.position.y=floor;u.vy=Math.abs(u.vy)>.8?-u.vy*.3:0;u.vx*=.8;u.vz*=.8}}
     else{const two=nd>8,row=two?Math.floor(i/2):i,ty=yAt(0)+b.top+.05+row*.085;d.position.x=two?(i%2?.34:-.34):0;d.position.z=0;if(d.position.y<ty){d.position.y=ty;u.vy=u.vy<-1.6?-u.vy*.22:0}}})}}}
/* ── Cảnh: xưởng thử tải ── */
function sceneXuong(p){const s=cur(),st=p.st,rows=labRows(st,s),K=rows.length,W=K>2?.68:.95,gap=K>2?1.15:1.5,depth=K>1?gap*(K-1)+1.5:1.9;
 studio(K>2?4.3:4);blocks(depth);
 solid(bx(SPAN,.03,.17),M(0xffd54a),0,-1.1,depth/2+.2);for(let i=0;i<=6;i++)solid(bx(.028,.035,.17),M(0x3a2c00),-SPAN/2+SPAN*i/6,-1.095,depth/2+.2);
 tag('nhịp 30 cm',0,-.8,depth/2+.45,true);
 const list=rows.map((r,k)=>{const z=(k-(K-1)/2)*gap;tag(r.n,-SPAN/2-.7,.55+(K-1-k)*.12,z);return {r,b:loaded(r.k,W,z,r.gay,r.fix)}});
 if(st===6)rows.forEach((r,i)=>{const hh=r.cap/380,x=i?3.62:3.05,z=depth/2+.45,m=solid(bx(.38,1,.38),M(i?0x4f95ff:0xa3b3d4,{emissive:i?0x0c2a66:0x202a40}),x,-1.1,z);tag(r.cap+' g',x+(i?.3:-.3),-1.1+hh+.3+i*.1,z,i);let g=0;V.ticks.push((t,dt)=>{g=Math.min(1,g+dt*.9);const h=Math.max(.01,hh*ease(g));m.scale.y=h;m.position.y=-1.12+h/2})});
 let last=0;V.ticks.push((t,dt)=>{if(G.lab.auto&&t-last>.62){last=t;if(labDone(s))G.lab.auto=false;else G.lab.n++;render();return}
  const load=labLoad(st);list.forEach(o=>o.b.step(load,o.r.cap,t,dt));hud(load,labSay(st,s),rows.some(r=>load>r.cap),`Chặng ${st}: ${LAB[st].t}`,dt)});
 V.view={t:P(0,-.15,0),d:9.4+(K>2?.5:0),fit:st===6?5.1:4.5,y:.34,sway:.34}}
/* cảnh trình diễn: cầu của em tự đặt tải, xoay chậm */
function showcase(s){const t1=+s.d.tai2||+s.d.tai1||0,k=KIEU[s.d.pa1]||'gap',cap=+s.d.tai2||+s.d.tai1||capac(s,1);return {k,cap,top:t1||Math.round(cap*.8/50)*50,gay:s.d.gay2||s.d.gay1||gayDo(s),tested:!!t1}}
const cycle=(t,top)=>{const n=top/50,T=n*.42+4.2,q=t%T;return q<.6?0:q<.6+n*.42?Math.ceil((q-.6)/.42)*50:q<T-.8?top:0};
function sceneHero(p){const c=showcase(cur());studio(3.6);blocks(1.7);const b=loaded(c.k,.95,0,c.gay);let t0=null;
 V.ticks.push((t,dt)=>{t0=t0??t;const load=RM?c.top:cycle(t-t0,c.top);b.step(load,c.cap,t,dt);hud(load,c.tested?`Số đo của em: ${c.top} g`:'Xem trước, chưa phải số đo',false,'Cầu của em',dt)});
 V.view={t:P(0,.05,0),d:8.4,fit:3.9,y:.3,spin:.22}}
function sceneDuo(p){studio(5.6);const two=['a','b'].map(k=>G.S[k]);let t0=null;
 const list=two.map((s,i)=>{const c=showcase(s),x=i?2.95:-2.95,g=new THREE.Group();V.scene.add(g);[-1,1].forEach(q=>{const bx0=x+q*(SPAN*.52/2+.22);solid(bx(.45,.75,1.1),M(0xc8965a),bx0,-.75,0)});
  const b=loaded(c.k,1.3,0,c.gay),root=V.scene.children.filter(o=>o.type==='Group').pop();root.scale.setScalar(.56);root.position.set(x,-.36,0);tag(`${s.ten} · ${s.chot?'thử thách '+s.chot:'chưa chốt'}`,x,1.35,0,!!i);return {c,b}});
 V.ticks.push((t,dt)=>{t0=t0??t;list.forEach(o=>o.b.step(RM?o.c.top:cycle(t-t0,o.c.top),o.c.cap,t,dt))});
 V.view={t:P(0,0,0),d:8.6,fit:5.2,y:.3,sway:.18}}
/* cảnh khảo sát: mỗi câu trả lời ghép thêm một phần cầu */
function sceneXay(p){studio(3.6);blocks(1.7);const parts=[],add=(mesh,step)=>{const home=mesh.position.clone();mesh.visible=false;parts.push({mesh,step,home,a:0,d:Math.random()*.35})};
 const b=bridge('phang',1);V.scene.add(b.g);b.list.forEach((q,i)=>{q.u.position.set(q.x,0,0);add(q.u,i<9?1:i<18?2:3)});
 const rod=(a,c)=>{const v=new THREE.Vector3().subVectors(c,a),m=solid(new THREE.CylinderGeometry(.045,.045,v.length(),10),M(PAPER),0,0,0);m.position.copy(a).addScaledVector(v,.5);m.quaternion.setFromUnitVectors(P(0,1,0),v.normalize());return m};
 [-.48,.48].forEach(z=>{for(let i=0;i<6;i++){const a=-SPAN/2+SPAN*i/6,c=a+SPAN/6,m=(a+c)/2;add(rod(P(a,0,z),P(m,.7,z)),4);add(rod(P(m,.7,z),P(c,0,z)),4);if(i<5)add(rod(P(m,.7,z),P(m+SPAN/6,.7,z)),5)}});
 V.ticks.push((t,dt)=>{const n=Object.keys(cur().sv).length;parts.forEach(o=>{const on=o.step<=n;if(!on){o.a=0;o.mesh.visible=false;return}o.a+=dt;const k=ease(Math.max(0,Math.min(1,(o.a-o.d)*1.5)));o.mesh.visible=o.a>=o.d;o.mesh.position.set(o.home.x,o.home.y+(1-k)*2.8,o.home.z+(1-k)*(o.step%2?1.4:-1.4))});
  hud(null,n>=5?'Bản sao đầu tiên đã dựng xong':`Trả lời thêm ${5-n} câu để dựng xong`,false,`Bản sao của em: ${n}/5 phần`,dt)});
 V.view={t:P(0,.1,0),d:8.6,fit:3.9,y:.33,sway:.45}}
/* ── Vòng vẽ ── */
const V={el:null,r:null,hud:null,scene:null,cam:null,key:'',yaw:0,pit:0,ticks:[],view:null,age:0,shake:0,num:0};
function hud(load,note,bad,title,dt){V.num=load===null?0:V.num+(load-V.num)*Math.min(1,dt*10);const h=V.hud;if(!h)return;
 const g=load===null?'':`${Math.round(V.num/5)*5}<small>g</small>`,k=title+'|'+g+'|'+note+bad;if(k===h.k)return;h.k=k;
 h.children[0].textContent=title;h.children[1].innerHTML=g;h.children[2].textContent=note;h.classList.toggle('bad',!!bad)}
function v3init(){if(V.el)return;V.el=document.createElement('div');V.el.className='stage';if(!window.THREE){V.el.innerHTML='<p class="no3d">Máy này chưa tải được mô hình 3D. Các bước khác vẫn làm được.</p>';return}
 try{V.r=new THREE.WebGLRenderer({antialias:true})}catch(e){V.el.innerHTML='<p class="no3d">Máy này không hỗ trợ 3D.</p>';return}
 V.r.setPixelRatio(Math.min(2,devicePixelRatio||1));V.r.shadowMap.enabled=true;V.r.shadowMap.type=THREE.PCFSoftShadowMap;V.el.appendChild(V.r.domElement);
 V.hud=document.createElement('div');V.hud.className='hud3';V.hud.innerHTML='<b></b><strong></strong><span></span>';V.el.appendChild(V.hud);
 let down=null;V.el.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY,V.yaw,V.pit];V.el.setPointerCapture(e.pointerId)});
 V.el.addEventListener('pointermove',e=>{if(!down)return;V.yaw=down[2]-(e.clientX-down[0])/150;V.pit=Math.max(-.22,Math.min(.6,down[3]+(e.clientY-down[1])/300))});
 V.el.addEventListener('pointerup',()=>down=null);V.el.addEventListener('pointercancel',()=>down=null);requestAnimationFrame(loop)}
function show3d(slot){v3init();slot.appendChild(V.el);if(!V.r)return;const kind=slot.dataset.kind,key=kind+slot.dataset.p;if(key===V.key)return;
 const same=V.kind===kind;V.key=key;V.kind=kind;if(!same){V.yaw=0;V.pit=0}V.num=0;V.hud.k='';V.age=same?2:0;
 ({xuong:sceneXuong,hero:sceneHero,duo:sceneDuo,xay:sceneXay})[kind](JSON.parse(slot.dataset.p));V.hud.hidden=kind==='duo'}
function loop(ms){requestAnimationFrame(loop);if(!V.r||!V.el.isConnected||!V.scene)return;const w=V.el.clientWidth,h=V.el.clientHeight;if(!w||!h)return;const sz=V.r.getSize(new THREE.Vector2());if(sz.x!==w||sz.y!==h)V.r.setSize(w,h,false);
 const t=ms/1000,dt=Math.min(.033,t-(V.last??t));V.last=t;V.age+=dt;const sc=V.scene;V.ticks.forEach(f=>f(t,dt));if(sc!==V.scene)return;
 const q=V.view,aspect=w/h;V.cam.aspect=aspect;const half=Math.tan(V.cam.fov*Math.PI/360)*aspect,intro=RM?1:ease(Math.min(1,V.age/1.8));
 const d=Math.max(q.d,q.fit/half)*(1+(1-intro)*.8),yaw=V.yaw+(RM?0:q.spin?t*q.spin:Math.sin(t*.35)*q.sway)+(1-intro)*1.1,el=q.y+V.pit+(1-intro)*.35;
 V.cam.position.set(q.t.x+Math.sin(yaw)*Math.cos(el)*d,q.t.y+Math.sin(el)*d,q.t.z+Math.cos(yaw)*Math.cos(el)*d);
 if(V.shake>0){V.cam.position.x+=(Math.random()-.5)*V.shake*.16;V.cam.position.y+=(Math.random()-.5)*V.shake*.16;V.shake=Math.max(0,V.shake-dt*2.4)}
 V.cam.lookAt(q.t);V.cam.updateProjectionMatrix();V.r.render(V.scene,V.cam)}
