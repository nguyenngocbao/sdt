const {tongquan,gvtq,gvcn}=(()=>{
/* ── Trang kiểu dashboard: KPI có so sánh, biểu đồ có tiêu đề là kết luận ── */
const NAVY='#22427a',BLUE='#3b7ff0',GREY='#a9b7cf',PALE='#d3dbea',RED='#d9402f',UP='#14803f';
const nf=x=>x===null||x===undefined?'–':fm(x);
const T=(x,y,t,o='')=>`<text x="${x}" y="${y}" ${o}>${t}</text>`;
const R=(x,y,w,h,c,tip='')=>`<rect x="${x}" y="${y}" width="${Math.max(0,w)}" height="${Math.max(0,h)}" rx="3" fill="${c}"${tip?` data-tip="${esc(tip)}" tabindex="0"`:''}/>`;
const C=(x,y,c,tip,r=6)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="#fff" stroke-width="2" data-tip="${esc(tip)}" tabindex="0"/>`;
const L=(x1,y1,x2,y2,c='#dfe4ee',o='')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" ${o}/>`;
const svg=(label,b,h=250)=>`<svg class="ch" viewBox="0 0 420 ${h}" role="img" aria-label="${esc(label)}">${b}</svg>`;
const leg=a=>a.map(([c,l,k])=>`<span><i class="${k||''}" style="--c:${c}"></i>${l}</span>`).join('');
const pn=(n,title,sub,body,legend)=>`<section class="pn"><h3>${n}. ${title}</h3><p class="ps">${sub}</p>${legend?`<div class="lg">${leg(legend)}</div>`:''}${body}</section>`;
const none=t=>`<div class="none">${ic('lock')}<span>${t}</span></div>`;
/* so sánh: [nhãn, chênh, đơn vị, tăng là tốt] */
const cmpv=([l,d,u='',good=true])=>d===null?`<span>${l}</span><b class="na">chưa có</b>`:typeof d==='string'?`<span>${l}</span><b class="na">${d}</b>`:`<span>${l}</span><b style="color:${d===0?'#5b6780':(d>0)===good?UP:RED}">${d>0?'▲':d<0?'▼':'='} ${fm(Math.abs(d))}${u}</b>`;
const kpis=a=>`<div class="kpis">${a.map(([l,v,...c])=>`<div class="kpi"><small>${l}</small><strong>${v}</strong><div>${c.map(cmpv).join('')}</div></div>`).join('')}</div>`;
const vbar=(label,cats,vals,{max,hi=-1,tips,line,lineLab,h=230}={})=>{const M=max||Math.max(...vals,1)*1.15,n=cats.length,w=390/n,y=v=>h-40-v/M*(h-70);
 let b=L(26,y(0),416,y(0),'#c5cedf');[.5,1].forEach(f=>{b+=L(26,y(M*f/1.15),416,y(M*f/1.15),'#e6eaf3','stroke-dasharray="2 4"')+T(20,y(M*f/1.15)+4,Math.round(M*f/1.15),'text-anchor="end" class="ax"')});
 vals.forEach((v,i)=>{const x=26+i*w+w*.18;b+=R(x,y(v),w*.64,y(0)-y(v),i===hi?BLUE:NAVY,tips?tips[i]:`${cats[i]}: ${fm(v)}`)+T(x+w*.32,y(v)-6,fm(v),`text-anchor="middle" class="v${i===hi?' hi':''}"`)+T(x+w*.32,h-22,cats[i],'text-anchor="middle" class="ax"')});
 if(line!==undefined)b+=L(26,y(line),416,y(line),RED,'stroke-dasharray="5 4"')+T(416,y(line)-6,lineLab,'text-anchor="end" class="v" style="fill:'+RED+'"');
 return svg(label,b,h-6)};
/* thanh ngang so với mục tiêu */
const bullet=(label,rows,max,{target,fmt=nf,h}={})=>{const H=h||rows.length*40+22;let b='';rows.forEach((r,i)=>{const y=12+i*40,x=v=>120+v/max*240;
 b+=T(110,y+15,r.l,`text-anchor="end" class="lb${r.hi?' b':''}"`)+R(120,y+2,240,18,'#edf1f8')+(r.v===null?T(128,y+15,'chưa có','class="ax"'):R(120,y+5,x(r.v)-120,12,r.hi?BLUE:r.c||NAVY,`${r.l}: ${fmt(r.v)}`))+(r.v===null?'':T(416,y+16,fmt(r.v),`text-anchor="end" class="v${r.hi?' hi':''}"`));
 const t=r.t??target;if(t!==undefined&&t!==null)b+=R(x(t)-1.5,y-1,3,24,'#101828',`Mốc ${fmt(t)}`)});return svg(label,b,H)};
const dumb=(label,rows,max,fmt=nf)=>{let b='';const x=v=>110+v/max*240;[0,.25,.5,.75,1].forEach(f=>{b+=L(x(max*f),6,x(max*f),rows.length*36+6,'#e6eaf3','stroke-dasharray="2 4"')+T(x(max*f),rows.length*36+22,fm(max*f),'text-anchor="middle" class="ax"')});
 rows.forEach((r,i)=>{const y=24+i*36,has=r.a!==null&&r.b!==null,d=has?r.b-r.a:null;b+=T(100,y+4,r.l,'text-anchor="end" class="lb"')+(has?L(x(r.a),y,x(r.b),y,d<0?RED:'#9dc0f8','stroke-width="6"'):'')+(r.a===null?'':C(x(r.a),y,GREY,`${r.l}, ${r.al||'trước'}: ${fmt(r.a)}`))+(r.b===null?'':C(x(r.b),y,NAVY,`${r.l}, ${r.bl||'sau'}: ${fmt(r.b)}`))+T(416,y+4,has?(d>0?'+':d<0?'−':'')+fmt(Math.abs(d)):'–',`text-anchor="end" class="v" ${d<0?`style="fill:${RED}"`:''}`)});
 return svg(label,b,rows.length*36+30)};
const funnel=(label,rows,hi)=>{const M=rows[0][1]||1;let b='';rows.forEach(([l,v],i)=>{const y=8+i*36,w=v/M*230;b+=T(96,y+18,l,`text-anchor="end" class="lb${i===hi?' b':''}"`)+R(225-w/2,y,w,28,i===hi?BLUE:NAVY,`${l}: ${v} học sinh`)+(w>36?T(225,y+19,v,'text-anchor="middle" class="in"'):T(225+w/2+6,y+19,v,'class="v"'))+T(416,y+19,i?Math.round(v/(rows[i-1][1]||1)*100)+'%':'100%',`text-anchor="end" class="v${i===hi?' hi':''}"`)});return svg(label,b,rows.length*36+14)};
const scatter=(label,pts,max)=>{const x=v=>44+v/max*360,y=v=>214-v/max*196;let b='';for(let i=0;i<=4;i++){const v=max*i/4;b+=L(44,y(v),404,y(v),'#e6eaf3','stroke-dasharray="2 4"')+T(38,y(v)+4,v,'text-anchor="end" class="ax"')+T(x(v),232,v,'text-anchor="middle" class="ax"')}
 b+=L(44,y(0),404,y(max),GREY,'stroke-dasharray="6 5"')+T(400,y(max)+16,'đoán đúng','text-anchor="end" class="ax"')+pts.map(p=>C(x(p.x),y(p.y),p.hi?BLUE:NAVY,p.tip,p.hi?7:4.5)).join('')+T(404,246,'Đoán (g) →','text-anchor="end" class="ax"')+T(8,10,'↑ Thật (g)','class="ax"');return svg(label,b,252)};

/* ── lớp mẫu 36 em, giả lập, cố định ── */
const CLASS=(()=>{let z=7;const r=()=>(z=(z*16807)%2147483647)/2147483647;return Array.from({length:36},(_,i)=>{const g=i%9+1,ab=r(),cl=v=>Math.max(1,Math.min(4,Math.round(v*2)/2));
 const comps=[cl(1.7+ab*2+r()*.8),cl(1.9+ab*1.5+r()*1.4),cl(1.6+ab*2+r()*.9),cl(1.1+ab*2+r()*.8)],v1=Math.round(comps.reduce((a,b)=>a+b,0)/4*2.5*10)/10;
 const tai=Math.round((200+ab*520+r()*120)/50)*50,dd=Math.round((tai*(.82+(1-ab)*.4+r()*.25))/50)*50,tin=Math.round((2.2+ab*3+r()*1.8)*10)/10;
 const muc=(v1<5.5||tin<=3.5)?'NHIEU':(v1>=8&&tin>=5.5)?'IT':'VUA',gay=['mối nối','giữa nhịp','nếp gấp','gần gối tựa'][r()<.42?0:1+Math.floor(r()*3)];
 const k=(comps.every(v=>v>=3)&&tai>=500)?'D':comps[1]<3?'A':tai<500?'B':'C';
 return {i,g,comps,v1,tai,dd,tin,muc,gay,k,st:r()<.96?(r()<.9?4:3):2,late:r()<.14}})})();
const pool=()=>G.grp?CLASS.filter(x=>x.g===+G.grp):CLASS;
const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;
const pct=(n,d)=>d?Math.round(n/d*1000)/10:0;
const MK=['NHIEU','VUA','IT'];

/* ── Học sinh: tổng quan ── */
function tongquan(s){const done=s.done?6:s.nv-1,c=s.dc?[null,null,null,null]:twin(s).c,t2=+s.d.tai2||null,t1=+s.d.tai1||null,now=t2||t1,m=G.cfg.tai;
 const low=c.some(v=>v!==null)?weakest(c):-1,word=v=>v===null?'Chưa có':v>=3?'Tốt':v>=2.4?'Khá':'Cần luyện';
 const task=s.done?'Ôn lại theo lộ trình riêng':s.cho?'Chờ cô duyệt bài':NV[s.nv].ten,steps=s.done?['Mở lộ trình ôn','Làm lần lượt từng mục','Hỏi cô chỗ chưa rõ']:GUIDE[s.nv];
 const path=`<ol class="journey">${[1,2,3,4,5,6].map(i=>`<li class="${i<=done?'done':i===s.nv?'now':'lock'}">${img(PIC[i],'')}<i>${i<=done?ic('check'):i}</i><b>${NV[i].ngan}</b><small>${i<=done?'Đã xong':i===s.nv?'Em ở đây':NV[i].p+' phút'}</small></li>`).join('')}</ol>`;
 return `<section class="nowcard">${d3('hero',{sid:s.id,t:[s.d.tai1,s.d.tai2,s.d.pa1]})}<div><p>${s.done?'Em đã đi hết 6 chặng':`Việc bây giờ · chặng ${s.nv}/6`}</p><h2>${task}</h2><ol>${steps.map(x=>`<li>${x}</li>`).join('')}</ol><div class="row">${btn('page','nv',s.done?'Xem lộ trình ôn':'Làm ngay','light')}${btn('goxuong','',ic('play')+'Vào xưởng 3D','ghost')}</div></div></section>
 ${path}
 <div class="grid">${[
 pn(1,now?`Cầu của em giữ được ${now} g`:'Cầu của em chưa thử tải',now?(now>=m?'Đã đạt mốc của lớp':`Còn ${m-now} g nữa là đạt mốc ${m} g`):'Sẽ có số đo ở chặng 3',`<div class="gauge"><i style="width:${now?Math.min(100,now/(m*1.4)*100):0}%"></i><u style="left:${100/1.4}%"><span>mốc ${m} g</span></u></div>${t1?`<div class="twotry"><div><small>Lần 1</small><b>${t1} g</b><span>hỏng ở ${s.d.gay1}</span></div><div><small>Lần 2</small><b>${t2?t2+' g':'?'}</b><span>${t2?'hỏng ở '+s.d.gay2:'chặng 5'}</span></div></div>`:''}`),
 pn(2,low<0?'Bốn kĩ năng của em':`Em cần luyện nhất: ${CB[low]}`,'4 ô đầy là rất tốt',s.dc?none('Lớp đối chứng không xem bản sao.'):`<div class="skills">${CB.map((n,i)=>`<div class="${i===low?'low':''}"><span>${n}</span><i>${[1,2,3,4].map(k=>`<u class="${c[i]!==null&&c[i]>=k-.5?'on':''}"></u>`).join('')}</i><em>${word(c[i])}</em></div>`).join('')}</div>`),
 pn(3,s.chot&&!s.dc?`Đường riêng của em: ${s.chot}`:'Sau chặng 4, mỗi bạn một đường',s.chot&&!s.dc?`${TT[s.chot]} · ${MUC[s.sup2]}`:'Hệ thống gợi ý, cô chốt',`<div class="fork">${[...'ABCD'].map(k=>`<div class="${s.chot===k?'on':''}"><b>${k}</b><span>${TT[k]}</span></div>`).join('')}</div>${s.chot&&!s.dc?`<p class="goal">Mục tiêu: ${goal(s)}</p>`:''}`)].join('')}</div>`}

/* ── Giáo viên: tổng quan lớp ── */
function gvtq(){const P=pool(),n=P.length,sub=P.filter(x=>x.st>=4).length,help=P.filter(x=>x.muc==='NHIEU').length,a=avg(P.map(x=>x.v1)),gap=Math.round(avg(P.map(x=>Math.abs(x.dd-x.tai)/x.tai*100))),all=avg(CLASS.map(x=>x.v1));
 const cs=CB.map((_,i)=>Math.round(avg(P.map(x=>x.comps[i]))*10)/10),low=cs.indexOf(Math.min(...cs));
 const bins=[3,4,5,6,7,8,9].map(v=>P.filter(x=>x.v1>=v&&x.v1<v+1||(v===9&&x.v1>=10)).length),under=P.filter(x=>x.v1<5.5).length;
 const gays=['mối nối','giữa nhịp','nếp gấp','gần gối tựa'].map(g=>[g,P.filter(x=>x.gay===g).length]).sort((a,b)=>b[1]-a[1]);
 const over=P.filter(x=>x.dd>x.tai).length,fun=[['Khảo sát',n],['Chặng 1',n],['Chặng 2',P.filter(x=>x.st>=2).length],['Chặng 3',P.filter(x=>x.st>=3).length],['Chặng 4',sub]];
 const todo=`<div class="todo">${[['Ghé nhóm trước','Nhóm '+[1,2,3,4,5,6,7,8,9].map(g=>[g,avg(CLASS.filter(x=>x.g===g).map(x=>x.v1))]).sort((a,b)=>a[1]-b[1])[0][0],'Điểm Vòng 1 thấp nhất lớp'],['Nhắc cả lớp',gays[0][0],`Chỗ hỏng nhiều nhất: ${gays[0][1]} em`],['Hỏi thăm riêng',help+' em','Đang cần đồng hành sát']].map(([a,b,d])=>`<div><small>${a}</small><b>${b}</b><span>${d}</span></div>`).join('')}</div>`;
 return todo+kpis([['NỘP ĐỦ VÒNG 1',`${fm(pct(sub,n))}%`,['Số em',`${sub}/${n}`],['Nộp muộn',String(P.filter(x=>x.late).length)]],
  ['ĐIỂM VÒNG 1',fm(a),['So cả lớp',G.grp?Math.round((a-all)*10)/10:'đang xem cả lớp',' điểm'],['So mốc 7',Math.round((a-7)*10)/10,' điểm']],
  ['CẦN ĐỒNG HÀNH SÁT',`${help} em`,['Tỉ lệ',`${fm(pct(help,n))}%`],['Tự chủ',`${P.filter(x=>x.muc==='IT').length} em`]],
  ['ĐOÁN LỆCH TRUNG BÌNH',`${gap}%`,['Đoán cao',`${over} em`],['Đoán thấp hoặc đúng',`${n-over} em`]]])+
 `<div class="grid">${[
 pn(1,`${under} trong ${n} em dưới 5,5 điểm`,'Số học sinh theo khoảng điểm Vòng 1',vbar('Phân bố điểm',['3','4','5','6','7','8','9'],bins,{hi:bins.indexOf(Math.max(...bins)),tips:bins.map((v,i)=>`${i+3} đến dưới ${i+4} điểm: ${v} em`)})),
 pn(2,`${CB[low]} yếu nhất, trung bình ${fm(cs[low])}/4`,'Bốn hợp phần, vạch đen là mốc đạt 3',bullet('Hợp phần cả lớp',CB.map((c,i)=>({l:c,v:cs[i],hi:i===low})),4,{target:3}),[[NAVY,'Trung bình'],[BLUE,'Thấp nhất'],['#101828','Mốc 3','tick']]),
 pn(3,`${sub}/${n} em đã đi hết chặng 4`,'Cột phải: % so với bước liền trước',funnel('Tiến độ',fun,4)),
 pn(4,`${over}/${n} em đoán cầu khỏe hơn thật`,'Mỗi chấm là một em, lần thử 1',scatter('Đoán và thật',P.map(x=>({x:x.dd,y:x.tai,tip:`HS ${x.i+1}, nhóm ${x.g}: đoán ${x.dd} g, thật ${x.tai} g`})),1200)),
 pn(5,`Hỏng nhiều nhất ở ${gays[0][0]}: ${gays[0][1]} em`,'Vị trí hư hỏng ghi trong phiếu NV03',bullet('Vị trí hỏng',gays.map(([g,v],i)=>({l:g,v,hi:!i})),Math.max(gays[0][1],1),{fmt:v=>v+' em'})),
 pn(6,`Nhóm ${[...Array(9)].map((_,i)=>[i+1,avg(CLASS.filter(x=>x.g===i+1).map(x=>x.v1))]).sort((a,b)=>a[1]-b[1])[0][0]} cần cô ghé trước`,'Điểm Vòng 1 trung bình theo nhóm 4 em',vbar('Điểm theo nhóm',[1,2,3,4,5,6,7,8,9].map(i=>'N'+i),[1,2,3,4,5,6,7,8,9].map(i=>Math.round(avg(CLASS.filter(x=>x.g===i).map(x=>x.v1))*10)/10),{max:10,hi:[...Array(9)].map((_,i)=>avg(CLASS.filter(x=>x.g===i+1).map(x=>x.v1))).reduce((m,v,i,a)=>v<a[m]?i:m,0),line:7,lineLab:'Mốc 7'}))].join('')}</div>`}

/* ── Giáo viên: cá nhân hoá ── */
function gvcn(){const P=pool(),n=P.length,K=[...'ABCD'],cnt=K.map(k=>P.filter(x=>x.k===k).length),top=cnt.indexOf(Math.max(...cnt)),mc=MK.map(m=>P.filter(x=>x.muc===m).length);
 const factor=MK.map(m=>Math.round(45*G.cfg.ti*G.cfg.h[m])),cross=K.map(k=>[k,...MK.map(m=>P.filter(x=>x.k===k&&x.muc===m).length)]);
 const need=P.filter(x=>x.muc==='NHIEU').sort((a,b)=>a.v1-b.v1);
 return kpis([['SỐ ĐƯỜNG KHÁC NHAU',String(cross.flatMap(r=>r.slice(1)).filter(v=>v).length),['Tối đa','12 (4 × 3)'],['Số em',String(n)]],
  ['THỬ THÁCH ĐÔNG NHẤT',K[top],['Số em',String(cnt[top])],['Nội dung',TT[K[top]]]],
  ['ĐỒNG HÀNH SÁT',`${mc[0]} em`,['Gợi ý mở',`phút ${factor[0]}`],['Trong bài','45 phút']],
  ['TỰ CHỦ',`${mc[2]} em`,['Gợi ý mở',`phút ${factor[2]}`],['Gợi mở',`phút ${factor[1]}`]]])+
 `<div class="grid two2">${[
 pn(1,`${cnt[0]+cnt[1]} em cần sửa lỗi hoặc tăng tải trước`,'Số em theo thử thách được gợi ý',bullet('Thử thách',K.map((k,i)=>({l:`${k}. ${['Điểm yếu','Chịu tải','Kết hợp','Tối ưu'][i]}`,v:cnt[i],hi:i===top})),Math.max(...cnt,1),{fmt:v=>v+' em'})),
 pn(2,'Cùng thử thách, mức dẫn vẫn khác nhau','Số em theo thử thách (hàng) và mức hỗ trợ (cột)',`<table class="mx"><tr><th></th>${MK.map(m=>`<th>${MUC[m]}</th>`).join('')}</tr>${cross.map(r=>`<tr><th>${r[0]}</th>${r.slice(1).map(v=>`<td style="background:rgba(59,127,240,${v?Math.min(.75,.1+v/10):0})">${v}</td>`).join('')}</tr>`).join('')}</table>`),
 pn(3,need.length?`${need.length} em nên được hỏi thăm trước`:'Nhóm này không có em cần đồng hành sát','Xếp theo điểm Vòng 1 tăng dần, kèm lí do',`<div class="scroll"><table class="tb"><tr><th>Học sinh</th><th>Vòng 1</th><th>Tự tin</th><th>Hỏng ở</th><th>Gợi ý</th></tr>${need.slice(0,8).map(x=>`<tr><td>HS ${x.i+1} (N${x.g})</td><td>${fm(x.v1)}</td><td>${fm(x.tin)}</td><td>${x.gay}</td><td>${x.k}</td></tr>`).join('')}</table></div>`),
 pn(4,'Giáo viên là người chốt cuối','Ba em tương tác được trong demo',`<div class="scroll"><table class="tb"><tr><th>Học sinh</th><th>Chặng</th><th>Thử thách</th><th>Mức</th></tr>${Object.values(G.S).map(x=>`<tr><td>${x.ten}${x.dc?' (đối chứng)':''}</td><td>${x.done?'xong':x.nv}</td><td>${x.chot||'–'}</td><td>${x.sup2?MUC[x.sup2]:'–'}</td></tr>`).join('')}</table></div>${btn('page','lop','Mở màn duyệt bài','')}`)].join('')}</div>`}
/* chú thích nổi khi rê hoặc chạm */
let tipEl;const tipShow=e=>{const t=e.target.closest&&e.target.closest('[data-tip]');if(!tipEl){tipEl=document.createElement('div');tipEl.className='tipbox';document.body.appendChild(tipEl)}
 if(!t){tipEl.hidden=true;return}const r=t.getBoundingClientRect();tipEl.textContent=t.getAttribute('data-tip');tipEl.hidden=false;tipEl.style.left=Math.max(8,Math.min(innerWidth-tipEl.offsetWidth-8,r.left+r.width/2-tipEl.offsetWidth/2))+'px';tipEl.style.top=Math.max(8,r.top-tipEl.offsetHeight-8)+'px'};
addEventListener('pointerover',tipShow);addEventListener('focusin',tipShow);addEventListener('scroll',()=>tipEl&&(tipEl.hidden=true),true);
return {tongquan,gvtq,gvcn};
})();
