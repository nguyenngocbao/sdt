const mk=(id,ten,dc)=>({id,ten,dc,sv:{},surveyed:false,nv:1,step:0,cho:false,d:{},rub:{},t:0,hints:0,sua:0,log:[],flag:'',chot:null,sup2:null,goiy:null,lt:null,done:false,note:''});
const fresh=()=>({lab:{st:3,n:0,pick:'',auto:false},role:'hs',page:'nv',sid:'a',sel:1,qi:0,err:'',guide:false,cmp:['a','b'],cfg:{ti:.45,h:{NHIEU:.6,VUA:1,IT:1.3},tai:500},S:{a:mk('a','Minh An',false),b:mk('b','Gia Bảo',false),c:mk('c','Thu Chi',true)}});
let G=fresh();
const cur=()=>G.S[G.sid];
const fm=x=>String(Math.round(x*10)/10).replace('.',',');
const ev=(s,what,eff)=>s.log.unshift({nv:s.surveyed?s.nv:0,what,eff});
const dg=s=>s.d.dg0===undefined?null:[0,1,2].filter(i=>+s.d['dg'+i]===DIAG[i].a).length;
function thang(s){const o={};['m','g','t'].forEach(k=>{const v=SURVEY.map((q,i)=>q[0]===k?s.sv[i]:null).filter(x=>x!=null);o[k]=v.length?v.reduce((a,b)=>a+b,0)/v.length:null});return o}
/* quy tắc khảo sát → mức hỗ trợ: giống server/src/khao-sat.mjs; trả bài sửa tăng một mức: giống nv.mjs */
function muc1(s){const t=thang(s);if(!s.surveyed)return 'VUA';let m=t.t<=3.5?'NHIEU':(t.t>=5.5&&t.g>=4?'IT':'VUA');if(s.sua>0&&m!=='NHIEU')m=m==='IT'?'VUA':'NHIEU';return m}
const muc=s=>(s.nv>=5&&s.sup2)?s.sup2:muc1(s);
const gioMo=s=>Math.round(NV[s.nv].p*G.cfg.ti*G.cfg.h[muc(s)]*10)/10;
const score=(r,lv)=>RUB[r].c.reduce((a,c,i)=>a+c[1]*lv[i]/4,0);
/* mức 4 hợp phần: trung bình có trọng số các tiêu chí GV đã chấm */
function comps(s,keys){const sum=[0,0,0,0],w=[0,0,0,0];(keys||Object.keys(s.rub)).forEach(r=>{const lv=s.rub[r];if(!lv)return;const R=r.startsWith('R3')?'R3':r;RUB[R].c.forEach((c,i)=>{sum[c[2]]+=c[1]*lv[i];w[c[2]]+=c[1]})});return sum.map((v,i)=>w[i]?v/w[i]:null)}
function twin(s){const c=comps(s);let tam=false;if(c[0]===null&&dg(s)!==null){c[0]=1+dg(s);tam=true}return {c,tam}}
const v1=s=>{const k=['R1','R2','R3'].filter(r=>s.rub[r]);return k.length?k.reduce((a,r)=>a+score(r,s.rub[r]),0)/k.length:null};
const lech=(s,k)=>{const d=+s.d['dd'+k],t=+s.d['tai'+k];return t?{g:Math.abs(d-t),pt:Math.round(Math.abs(d-t)/t*100),cao:d>t}:null};
const calib=s=>s.d.self&&s.rub.R3?score('R3',s.d.self)-score('R3',s.rub.R3):null;
function weakest(c){let k=0;c.forEach((v,i)=>{if(v!==null&&(c[k]===null||v<c[k]))k=i});return k}
/* VÒNG 2: hai trục tách nhau — NỘI DUNG (thử thách, từ bằng chứng sản phẩm) và MỨC HỖ TRỢ (từ hồ sơ) */
function goiY(s){const c=comps(s,['R1','R2','R3']),gay=s.d.gay1,t=+s.d.tai1,m=G.cfg.tai;
 if(c.every(v=>v>=3)&&t>=m) return {k:'D',ly:`4 hợp phần từ mức 3, cầu đạt ${t} g (mốc ${m} g)`};
 if(gay!=='không gãy'&&c[1]<3) return {k:'A',ly:`cầu hỏng ở ${gay}, Thiết kế mới ${fm(c[1])}/4`};
 if(t<m) return {k:'B',ly:`cầu chịu ${t} g, chưa tới mốc ${m} g`};
 return {k:'C',ly:`đã đạt ${t} g, bước tiếp là làm kết cấu ổn định hơn`}}
function sup2(s){const d=v1(s),t=thang(s).t;let m=(d<5.5||t<=3.5)?'NHIEU':(d>=8&&t>=5.5)?'IT':'VUA',ly=`Vòng 1 ${fm(d)}/10, tự tin ${fm(t)}/7`;if(s.sua>0&&m!=='NHIEU'){m=m==='IT'?'VUA':'NHIEU';ly+=', từng được trả bài'}return {m,ly}}
const FIX={'giữa nhịp':'tăng chiều cao tiết diện ở giữa nhịp (thêm nếp hoặc ống)','mối nối':'dán chồng mối nối và đưa mối ra xa giữa nhịp','gần gối tựa':'gia cố hai đầu cầu chỗ tì lên trụ','nếp gấp':'gấp đều hơn, thêm mặt giữ nếp không bung','không gãy':'giữ kết cấu, thử giảm giấy ở chỗ ít chịu lực'};
function goal(s){const t=+s.d.tai1;return {A:`Ở ${t} g, chỗ “${s.d.gay1}” không hỏng nữa`,B:`Chịu ít nhất ${Math.round(t*1.25/50)*50} g`,C:`Ở ${t} g võng ít hơn lần 1`,D:`Giữ ≥ ${t} g và bớt 1 tờ giấy`}[s.chot]}
const HOI=['Vì sao thay đổi đó làm kết cấu khỏe hơn?','Còn phương án nào khác đạt cùng mục tiêu?','Chỗ nào khó làm đúng bản vẽ nhất, em xử lí sao?','Em đo gì để biết cải tiến thật sự có tác dụng?'];
const ON=['Xem lại: tải trọng, biến dạng, chiều cao tiết diện','Luyện: vẽ phương án có kích thước và điểm đặt tải','Luyện: dán mối nối và kiểm tra định mức','Luyện: so sánh hai lần thử trong điều kiện công bằng'];
function loTrinh(s){const c=comps(s);const r=c.map((v,i)=>({v,i})).filter(x=>x.v<3.5).sort((a,b)=>a.v-b.v).map(x=>`${ON[x.i]} (${CB[x.i]} ${fm(x.v)}/4)`);const k=calib(s);if(k!==null&&Math.abs(k)>=1)r.push('Đối chiếu tự chấm với rubric của GV trước khi nộp');return r.length?r.slice(0,5):['Mở rộng: thiết kế cầu nhịp 40 cm','Mở rộng: hướng dẫn bạn đọc số liệu thử tải']}
/* tải mô phỏng cho demo (thật thì nhập số đo) */
function capac(s,k){const base={'Gấp nếp':450,'Cuộn ống':550,'Dạng hộp':700}[s.d.pa1]||400;const hab=s.id==='b'?1.15:s.id==='c'?.95:.8;return Math.round(base*hab*(k===2?1.35:1)/50)*50}
const gayDo=s=>s.id==='a'?'mối nối':s.id==='b'?'giữa nhịp':'nếp gấp';
/* ── hành động ── */
function need(s,keys){const bad=keys.some(k=>s.d[k]===undefined||String(s.d[k]).trim()==='');G.err=bad?'Còn ô chưa điền.':'';return !bad}
function next(s){s.nv++;s.step=0;s.cho=false;s.t=0;s.hints=0;s.note='';G.sel=s.nv}
function finishSurvey(s){s.surveyed=true;const t=thang(s);ev(s,`Khảo sát 5 câu: hiểu sâu ${fm(t.m)}, giá trị ${fm(t.g)}, tự tin ${fm(t.t)} (thang 7)`,`Mức hỗ trợ: ${MUC[muc1(s)]}`);G.page='ketqua'}
const grade=(s,r,pre,def)=>{s.rub[r]=RUB[r.startsWith('R3')?'R3':r].c.map((_,i)=>+(s.d[pre+i]||def[i]))};
const DEF={a:[2,2,3,2],b:[4,3,3,3],c:[3,2,3,3]};
function act(a,v){const s=cur();G.err='';
 if(a==='role'){G.role=v;G.page=v==='hs'?(cur().surveyed?'tongquan':'khaosat'):'gvtq';if(v==='hs'&&cur().surveyed)G.sel=cur().nv}
 else if(a==='sid'){G.sid=v;const x=cur();G.sel=x.nv;G.qi=Object.keys(x.sv).length;if(G.role==='hs'){if(!x.surveyed)G.page='khaosat';else if(['khaosat','ketqua'].includes(G.page))G.page='tongquan'}}
 else if(a==='page'){G.page=v;if(v==='nv')G.sel=s.nv;if(v==='khaosat')G.qi=Math.min(SURVEY.length-1,Object.keys(s.sv).length)}
 else if(a==='sel')G.sel=+v;
 else if(a==='lab')labAct(v);
 else if(a==='labst'){G.lab={st:+v,n:0,pick:''}}
 else if(a==='labst2'){G.lab={st:+v,n:0,pick:'',auto:false};G.page='xuong'}
 else if(a==='goxuong'){G.lab={st:s.done?6:s.nv,n:0,pick:''};G.page='xuong'}
 else if(a==='guide')G.guide=!G.guide;
 else if(a==='reset'){G=fresh();G.page='khaosat'}
 else if(a==='q'){s.sv[G.qi]=+v;if(Object.keys(s.sv).length>=SURVEY.length)finishSurvey(s);else{let i=G.qi+1;while(s.sv[i]!==undefined)i=(i+1)%SURVEY.length;G.qi=i}}
 else if(a==='qback')G.qi=Math.max(0,G.qi-1);
 else if(a==='qauto'){const base={a:{m:5,g:5,t:3},b:{m:6,g:6,t:6},c:{m:4,g:5,t:5}}[s.id];SURVEY.forEach((q,i)=>s.sv[i]=base[q[0]]);finishSurvey(s)}
 else if(a==='pick'){const [k,x]=v.split('|');s.d[k]=x}
 else if(a==='tog'){s.d[v]=s.d[v]?'':'1'}
 else if(a==='time')s.t+=5;
 else if(a==='hint'){s.hints++;ev(s,`Xin gợi ý ở phút ${s.t}`,'Ghi nhận, không trừ điểm')}
 else if(a==='flag'){s.flag=s.d.flagtx||'Em thấy bản sao chưa đúng với em';ev(s,'Em phản hồi: “'+s.flag+'”','GV xem lại trước khi quyết định')}
 else if(a==='s1'){if(need(s,['dd0','tin','dg0','dg1','dg2','vande','gt','p1','p2','hoi'])){const n=dg(s);ev(s,`Đoán cầu ${s.d.dd0}, chắc ${s.d.tin}/5; tự kiểm ${n}/3`,n<2&&+s.d.tin>=4?'Rất chắc nhưng còn nhầm: ưu tiên câu hỏi phản chứng':`Nhận thức ban đầu (tạm) ${1+n}/4`);next(s)}}
 else if(a==='s2'){if(need(s,['e1','e2','e3','kl','pa1','pa2','lydo'])){if(s.d.pa1===s.d.pa2){G.err='Hai phương án phải khác nhau.'}else{s.cho=true;ev(s,`Chọn ${s.d.pa1} thay vì ${s.d.pa2}`,'Chờ GV duyệt')}}}
 else if(a==='ok2'){grade(s,'R1','g2_',DEF[s.id]);ev(s,`GV duyệt bản vẽ: ${fm(score('R1',s.rub.R1))}/10`,'Cập nhật Thiết kế, Nhận thức, Chế tạo');next(s)}
 else if(a==='no2'){s.cho=false;s.sua++;s.note='GV: nói rõ phương án này dễ hỏng ở đâu trước?';ev(s,'GV trả bài để sửa',`Tăng hỗ trợ lên mức ${MUC[muc1(s)]}`)}
 else if(a==='load'){const k=+v;s.d['tai'+k]=capac(s,k);s.d['gay'+k]=k===2&&s.id==='b'?'không gãy':gayDo(s)}
 else if(a==='s3'){if(!['k1','k2','k3','k4'].every(k=>s.d[k])){G.err='Đánh dấu đủ bảng kiểm trước khi thử.'}else if(need(s,['nk','dd1','tai1','gay1','nn'])){s.cho=true;const l=lech(s,1);ev(s,`Đoán ${s.d.dd1} g, thật ${s.d.tai1} g, hỏng: ${s.d.gay1}`,`Đoán lệch ${l.pt}% (${l.cao?'lạc quan':'dè dặt'})`)}}
 else if(a==='ok3'){grade(s,'R2','g3_',DEF[s.id]);ev(s,`GV chấm chế tạo, thử nghiệm: ${fm(score('R2',s.rub.R2))}/10`,'Cập nhật Chế tạo, Đánh giá');next(s)}
 else if(a==='s4a'){if(!s.d.self||s.d.self.some(x=>!x)){G.err='Tự chấm đủ 4 tiêu chí.'}else if(need(s,['uu','hc','ch','vd'])){s.cho=true;ev(s,`Tự chấm sản phẩm ${fm(score('R3',s.d.self))}/10, góp ý một bạn`,'Chờ GV chấm')}}
 else if(a==='ok4a'){grade(s,'R3','g4_',DEF[s.id]);s.cho=false;s.step=1;const k=calib(s);ev(s,`GV chấm sản phẩm ${fm(score('R3',s.rub.R3))}/10`,Math.abs(k)>=1?`Em tự chấm ${k>0?'cao':'thấp'} hơn GV ${fm(Math.abs(k))} điểm`:'Tự đánh giá khá sát');if(!s.dc){s.goiy=goiY(s);s.d.tt=s.d.tt||s.goiy.k}}
 else if(a==='s4b'){if(need(s,['tt','muctieu','kiemchung'])){s.cho=true;ev(s,`Em chọn thử thách ${s.d.tt}: ${s.d.muctieu}`,'Chờ GV chốt')}}
 else if(a==='ok4b'){const c=s.d.gvtt||s.d.tt;const sg=s.dc?null:sup2(s),m=s.dc?null:(s.d.gvm||sg.m);if(!s.dc&&(c!==s.goiy.k||m!==sg.m)&&!(s.d.gvly||'').trim()){G.err='Khác gợi ý thì cần ghi lí do.'}else{s.chot=c;s.sup2=m;ev(s,`GV chốt thử thách ${c}${m?', mức '+MUC[m]:''}`,s.d.gvly||'Theo gợi ý');next(s)}}
 else if(a==='s5'){if(need(s,['sua','dd2','tai2','gay2'])){s.cho=true;ev(s,`Thử lần 2: ${s.d.tai2} g (lần 1: ${s.d.tai1} g)`,`Đoán lệch ${lech(s,2).pt}%`)}}
 else if(a==='ok5'){grade(s,'R3b','g5_',s.rub.R3.map(x=>Math.min(4,x+1)));ev(s,`GV chấm sản phẩm lần 2: ${fm(score('R3',s.rub.R3b))}/10`,'Đo được mức tiến bộ');next(s)}
 else if(a==='s6'){if(need(s,['bc1','bc2','bc3'])){s.cho=true;ev(s,'Nộp báo cáo','Hệ thống lập lộ trình ôn (nháp)')}}
 else if(a==='ok6'){grade(s,'R4','g6_',DEF[s.id]);s.lt=loTrinh(s);s.done=true;s.cho=false;ev(s,`GV chấm báo cáo ${fm(score('R4',s.rub.R4))}/10, duyệt lộ trình`,`${s.lt.length} mục ôn`)}
 else if(a==='jump')jump(+v);
}
function jump(to){const id=G.sid,role=G.role,x=G.S[id],y=mk(id,x.ten,x.dc);G.S[id]=y;
 const hi=id==='b';
 Object.assign(y.d,{dd0:'B',tin:hi?'3':'4',dg0:0,dg1:hi?0:1,dg2:0,vande:'Cầu vượt 30 cm, không trụ giữa',gt:'Gấp nếp khỏe hơn giấy phẳng',p1:'Tải làm cầu võng',p2:'Hình dạng đổi độ cứng',hoi:'Vì sao ống khỏe?',e1:'Võng nhiều, sập sớm',e2:'Võng ít',e3:'Ít võng nhất',kl:'Tiết diện cao thì khó võng',pa1:hi?'Dạng hộp':'Gấp nếp',pa2:'Cuộn ống',lydo:'Thử nhanh thấy ít võng hơn',k1:'1',k2:'1',k3:'1',k4:'1',nk:'Dán theo bản vẽ',dd1:hi?'750':'700',nn:'Chỗ đó chịu lực lớn mà liên kết yếu',uu:'Nếp đều',hc:'Mối nối hở (ảnh 2)',ch:'Nếu đặt tải lệch thì sao?',vd:'bong mối nối',muctieu:hi?'Giữ 900 g, bớt 1 tờ':'Mối nối không bong',kiemchung:'Thử lại cùng nấc tải',sua:'Dán chồng mối, thêm nếp',dd2:hi?'900':'500',bc1:'Lần 2 chịu nhiều hơn',bc2:'Mối nối không còn bong',bc3:'Mới thử một lần'});
 SURVEY.forEach((q,i)=>y.sv[i]=({a:{m:5,g:5,t:3},b:{m:6,g:6,t:6},c:{m:4,g:5,t:5}})[id][q[0]]);finishSurvey(y);
 if(to>=2){act('s1')} if(to>=3){act('s2');act('ok2')}
 if(to>=4){act('load','1');act('s3');act('ok3')}
 if(to>=5){y.d.self=hi?[4,3,4,3]:[3,3,3,3];act('s4a');act('ok4a');if(y.dc)y.d.tt='B';act('s4b');act('ok4b')}
 G.role=role;G.sel=y.nv;G.page=role==='hs'?'nv':'lop';G.err=''}
function moDau(s){const t=thang(s);return t.m>=5.5?['Câu đào sâu cho em','Nếu chỉ được dùng 4 tờ giấy, em giữ hình dạng nào, vì sao?']:t.g<4.5?['Vì sao đáng học?','Thùng carton nhẹ mà đỡ được đồ nặng nhờ lớp giấy gấp sóng bên trong.']:['Mục tiêu nhỏ đầu tiên','Chỉ cần đoán và nói một lí do. Đoán sai cũng là dữ liệu.']}
