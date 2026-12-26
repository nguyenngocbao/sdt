/* ── Sân khấu 3D và xưởng thử cầu: mỗi chặng một việc thật của bài, số liệu lấy từ bản sao của em ── */
const LAB=[null,
 {t:'Cầu nào khỏe hơn?',do:['Chọn cầu A hoặc B','Bấm +50 g, tải đặt lên cả hai','Xem cầu nào võng trước']},
 {t:'Thử nhanh 3 dạng giấy',do:['Đặt tải lên cả ba dạng','Dạng nào võng ít nhất?','Ghi vào phiếu bằng chứng']},
 {t:'Thử tải cầu của em',do:['Đặt từng nấc 50 g','Vòng đỏ là chỗ sắp hỏng','Ghi số gam và chỗ hỏng']},
 {t:'Cầu hỏng ở đâu, vì sao?',do:['Nhìn chỗ gãy có vòng đỏ','Nghĩ lí do hỏng ở đó','Chọn thử thách A, B, C, D']},
 {t:'Cải tiến có khỏe hơn?',do:['Miếng cam là chỗ gia cố','Đặt cùng mức tải lên 2 cầu','So chỗ hỏng hai lần']},
 {t:'Kể lại bằng số liệu',do:['So hai cột lần 1 và lần 2','Nói vì sao thay đổi','Viết báo cáo']}];
const GAYX={'mối nối':.6,'giữa nhịp':0,'gần gối tựa':-1.45,'nếp gấp':-.8,'không gãy':0};
const KIEU={'Gấp nếp':'gap','Cuộn ống':'ong','Dạng hộp':'hop'};
function labRows(st,s){const t1=+s.d.tai1||capac(s,1),t2=+s.d.tai2||capac(s,2),k=KIEU[s.d.pa1]||'gap',g1=s.d.gay1||gayDo(s),g2=s.d.gay2||'giữa nhịp';
 if(st===1)return [{n:'A · phẳng',k:'phang',cap:100,gay:'giữa nhịp'},{n:'B · gấp nếp',k:'gap',cap:400,gay:'nếp gấp'}];
 if(st===2)return [{n:'Phẳng',k:'phang',cap:100,gay:'giữa nhịp'},{n:'Gấp nếp',k:'gap',cap:400,gay:'nếp gấp'},{n:'Cuộn ống',k:'ong',cap:550,gay:'gần gối tựa'}];
 if(st<5)return [{n:'Cầu của '+s.ten,k,cap:t1,gay:g1}];
 return [{n:'Lần 1',k,cap:t1,gay:g1},{n:'Lần 2',k,cap:t2,gay:g2,fix:g1}]}
const labLoad=st=>st===4?Math.round((+cur().d.tai1||capac(cur(),1))/50)*50+50:G.lab.n*50;
function labSay(st,s){const load=labLoad(st),rows=labRows(st,s),broke=rows.filter(r=>load>r.cap);
 if(!load)return st===1?(G.lab.pick?`Em đoán ${G.lab.pick} khỏe hơn. Giờ đặt tải để kiểm tra`:'Chọn A hoặc B trước khi đặt tải'):'Chưa đặt tải';
 if(st===1&&broke.length)return !G.lab.pick?'A đã sập, B còn giữ':G.lab.pick==='B'?'Đoán đúng: A sập trước, B còn giữ':'Khác dự đoán: A sập trước B. Vì sao nhỉ?';
 if(rows.length===1){const r=rows[0];return load>r.cap?`Hỏng ở ${r.gay}. Giữ được ${r.cap} g`:load>=r.cap*.75?`${load} g: võng nhiều, sắp hỏng ở ${r.gay}`:`${load} g: cầu còn vững`}
 return broke.length?`${load} g: ${broke.map(r=>r.n).join(', ')} đã hỏng`:`${load} g: tất cả còn giữ`}
function labAct(v){const s=cur(),L0=G.lab;
 if(v==='add'){L0.auto=false;L0.n=Math.min(16,L0.n+1)}else if(v==='reset'){L0.n=0;L0.auto=false}
 else if(v==='auto'){L0.auto=!L0.auto;if(L0.auto&&labDone(s))L0.n=0}
 else if('ABCD'.includes(v)){if(L0.st===1)L0.pick=v;else{L0.pick=v;if(s.nv===4&&s.step===1&&!s.cho)s.d.tt=v}}}
const labDone=s=>G.lab.n>=16||labRows(G.lab.st,s).every(r=>labLoad(G.lab.st)>r.cap);
/* trang Xưởng cầu 3D (xem trên màn hình thường) */
function xuong(s){const L0=G.lab,st=L0.st,load=labLoad(st),bad=labRows(st,s).some(r=>load>r.cap);
 const acts=st===4?'ABCD'.split('').map(k=>btn('lab',k,`<b>${k}.</b> ${TT[k]}`,L0.pick===k?'':'ghost')).join(''):(st===1?['A','B'].map(k=>btn('lab',k,'Em chọn '+k,L0.pick===k?'':'ghost')).join(''):'')+btn('lab','auto',L0.auto?'Tạm dừng':ic('play')+'Tự chạy thử tải','add50')+btn('lab','add','+50 g','ghost')+btn('lab','reset','Bỏ tải','ghost');
 return `<div class="stations">${[1,2,3,4,5,6].map(i=>btn('labst',i,`${img(PIC[i],'')}<span><b>${i}. ${NV[i].ngan}</b><small>${i===s.nv&&!s.done?'Em đang ở đây':i<s.nv||s.done?'Đã xong':'Xem trước'}</small></span>`,st===i?'on':'')).join('')}</div>
 <ol class="do">${LAB[st].do.map(x=>`<li>${x}</li>`).join('')}</ol>
 ${d3('xuong',{st,sid:s.id,nv:s.nv,t:[s.d.tai1,s.d.tai2,s.d.pa1]},'lab3')}
 <p class="say ${bad?'bad':''}" role="status">${labSay(st,s)}</p><div class="labbar">${acts}</div>
 <p class="src">Kéo để xoay cầu. Đây là mô phỏng minh hoạ, số gam giả lập; trên lớp em đo bằng cầu thật.</p>`}
