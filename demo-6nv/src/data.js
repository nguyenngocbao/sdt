const CB=['Nhận thức','Thiết kế','Chế tạo','Đánh giá'];
const NV=[null,
{ten:'Dự đoán cây cầu 30 cm',khi:'Ở nhà · trước tiết 1',p:25,v:1,icon:'s1',ngan:'Dự đoán',lam:'Đoán cầu nào khỏe hơn, xác định vấn đề, tự kiểm 3 câu',hoc:'Tải trọng, biến dạng, hình dạng kết cấu',sp:'Phiếu V1 · NV01 · PHT01'},
{ten:'Bằng chứng và phương án',khi:'Trên lớp · tiết 1',p:45,v:1,icon:'s2',ngan:'Bằng chứng',lam:'Thử nhanh 3 dạng giấy, phác 2 phương án, chọn 1',hoc:'Chiều cao tiết diện, nếp gấp, ống',sp:'Phiếu bằng chứng · NV02'},
{ten:'Xưởng cầu và phòng thử tải',khi:'Trên lớp · tiết 2, 3',p:90,v:1,icon:'s3',ngan:'Xưởng cầu',lam:'Chế tạo, đoán mức tải, thử tải lần 1',hoc:'Quy trình thử công bằng, mối nối',sp:'Nhật kí · NV03'},
{ten:'Đánh giá và chọn thử thách',khi:'Trên lớp · tiết 4',p:45,v:1,icon:'s4',ngan:'Đánh giá',lam:'Tự chấm, góp ý bạn, chọn thử thách A–D',hoc:'Đọc số liệu, tìm nguyên nhân hỏng',sp:'Phiếu tự đánh giá · NV04'},
{ten:'Cải tiến, thử tải lần 2',khi:'Sau giờ học',p:80,v:2,icon:'s5',ngan:'Cải tiến',lam:'Sửa thiết kế theo thử thách riêng, thử lại',hoc:'Thiết kế lại dựa trên bằng chứng',sp:'Bản vẽ cải tiến · NV05'},
{ten:'Báo cáo và ôn tập',khi:'Sau giờ học',p:30,v:2,icon:'s6',ngan:'Báo cáo',lam:'So hai lần thử, giải thích, nhận lộ trình ôn',hoc:'Lập luận bằng dữ liệu, giới hạn kết quả',sp:'Báo cáo · NV06'}];
/* 18 câu động cơ MSLQ, lời dịch lấy từ server/src/khao-sat.mjs (chưa thẩm định) */
const SURVEY=[
['m','Em thích những nội dung thật sự thử thách để học được điều mới.'],
['g','Nội dung chủ đề này hữu ích để em học.'],
['g','Hiểu chủ đề này rất quan trọng với em.'],
['t','Em tự tin hiểu được các khái niệm cơ bản.'],
['t','Em chắc mình nắm được các kĩ năng được dạy.']];
const THANG={m:'Muốn hiểu sâu',g:'Thấy có giá trị',t:'Tự tin làm được'};
const DIAG=[
{q:'Đặt thêm vật nặng lên giữa cầu giấy thì điều gì thay đổi trước tiên?',o:['Cầu võng xuống nhiều hơn','Khoảng cách hai trụ tăng','Lượng giấy tăng'],a:0},
{q:'Dấu hiệu nào cho thấy cầu đang biến dạng?',o:['Nếp gấp bị bẹp, mặt cầu võng','Giấy có màu khác','Băng keo còn thừa'],a:0},
{q:'Muốn so sánh công bằng hai mẫu cầu, em làm gì?',o:['Giữ cùng giấy, nhịp và cách đặt tải','Mẫu yếu được dùng thêm giấy','Mỗi mẫu đặt tải ở một chỗ'],a:0}];
const RUB={
R1:{ten:'Bản vẽ thiết kế (NV02)',c:[
['Đúng ràng buộc, đủ kích thước',2.5,1,['Thiếu kích thước, sai ràng buộc','Đúng một phần ràng buộc','Đúng ràng buộc, thiếu chú thích nhỏ','Đúng nhịp 30 cm, vật liệu, chú thích đủ']],
['Hai phương án khác nhau về kết cấu',2.5,1,['Chỉ có một phương án','Hai phương án gần giống nhau','Khác nhau nhưng so sánh sơ sài','Khác rõ, so sánh đủ 3 tiêu chí']],
['Lí do dựa trên bằng chứng',3,0,['Không có lí do','Lí do theo cảm tính','Có bằng chứng, giải thích chưa đủ','Dẫn bằng chứng và giải thích đúng cơ chế']],
['Khả thi và an toàn',2,2,['Không chế tạo được','Cần sửa nhiều','Làm được, còn chỗ khó','Làm được đúng thời gian, an toàn']]]},
R2:{ten:'Chế tạo và thử nghiệm (NV03)',c:[
['Làm đúng bản vẽ và định mức',2.5,2,['Khác bản vẽ, vượt định mức','Lệch nhiều, không ghi lí do','Lệch ít, có ghi lí do','Đúng bản vẽ và định mức']],
['Mối nối chắc, thao tác an toàn',2,2,['Bong ngay, thiếu an toàn','Nhiều mối lỏng','Một vài mối lỏng','Mối chắc, an toàn']],
['Thử tải đúng quy trình',2.5,3,['Không theo quy trình','Đổi điều kiện khi thử','Đúng, thiếu vài bước','Đúng nấc tải, vị trí, thời gian giữ']],
['Ghi số liệu trung thực, đủ',3,3,['Không ghi','Ghi thiếu','Đủ số, thiếu hiện tượng','Đủ số, hiện tượng, ảnh']]]},
R3:{ten:'Sản phẩm cầu giấy (tự, bạn, GV)',c:[
['Chịu tải ổn định',3,2,['Sập dưới 100 g','Đạt dưới nửa mốc','Gần đạt mốc','Đạt hoặc vượt mốc tải']],
['Ổn định, ít biến dạng',2,1,['Đổ, xoắn ngay','Võng nhiều','Võng ít','Giữ dáng tốt']],
['Dùng vật liệu hợp lí',2,1,['Vượt định mức','Lãng phí rõ','Hợp lí','Tiết kiệm mà vẫn khỏe']],
['Giải thích nguyên nhân hỏng',3,0,['Không nêu được','Nêu hiện tượng','Nêu nguyên nhân, ít bằng chứng','Nguyên nhân kèm số liệu, ảnh']]]},
R4:{ten:'Báo cáo cuối (NV06)',c:[
['So sánh hai lần thử',3,3,['Không so sánh','So bằng cảm giác','So bằng số','So số, hiện tượng, điều kiện']],
['Giải thích bằng bằng chứng',4,0,['Không giải thích','Nêu thay đổi','Liên hệ thay đổi với kết quả','Giải thích cơ chế, loại trừ yếu tố khác']],
['Giới hạn và hướng cải tiến',2,3,['Không nêu','Nêu chung chung','Nêu được giới hạn','Giới hạn kèm hướng kiểm chứng']],
['Trình bày rõ ràng',1,3,['Khó hiểu','Thiếu phần','Đủ phần','Gọn, rõ, có hình']]]}};
const TT={A:'Khắc phục điểm yếu',B:'Tăng khả năng chịu tải',C:'Kết hợp dạng kết cấu',D:'Tối ưu vật liệu, thẩm mĩ'};
const MUC={NHIEU:'Đồng hành sát',VUA:'Gợi mở',IT:'Tự chủ'};
const MO={NHIEU:'gợi ý mở sớm',VUA:'gợi ý mở vừa',IT:'gợi ý mở muộn'};
const GUIDE={
khaosat:['Chạm một số từ 1 đến 7','Chỉ 5 câu, khoảng 1 phút','Không có đáp án đúng sai'],
ketqua:['Xem bản sao số vừa tạo','Đọc 3 thang điểm','Bấm Xem lộ trình'],
lotrinh:['Chạm một chặng để xem phải làm gì','Chặng sáng là chặng đang làm','Cờ cam là lúc đường đi tách riêng'],
bansao:['Bản sao lớn lên theo việc em làm','Mỗi thay đổi đều ghi bằng chứng','Thấy sai? Bấm “Chưa đúng với em”'],
1:['Chọn cầu và mức chắc chắn','Trả lời 3 câu tự kiểm','Điền phiếu rồi Nộp'],
2:['Ghi nhanh phiếu bằng chứng','Chọn 2 phương án, chấm 3 tiêu chí','Gửi GV duyệt'],
3:['Đánh dấu bảng kiểm chế tạo','Đoán trước, rồi mới thử tải','Xem cầu võng và gãy ở đâu'],
4:['Tự chấm theo rubric','Góp ý một bạn','Chọn thử thách, đặt mục tiêu'],
5:['Đọc “Đường đi của em”','Sửa thiết kế theo khung riêng','Thử tải đúng cách lần 1'],
6:['Xem bảng so sánh tự điền','Trả lời câu hỏi báo cáo','Nhận lộ trình ôn riêng'],
gv:['Huy hiệu cam là việc đang chờ','Chạm một mức trong rubric','Bạn là người quyết định cuối']};
