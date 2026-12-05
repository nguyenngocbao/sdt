/* Danh mục nhiệm vụ lộ trình khởi đầu (18 nhiệm vụ). Bản nháp của người phát triển, cần giáo viên và người hướng dẫn rà soát trước thực nghiệm.
 * cho_muc: học sinh đang ở mức nào thì nhiệm vụ này phù hợp. noi_lam: TREN_LOP hoặc O_NHA. phut: thời lượng dự kiến.
 * Đổi nội dung ở đây rồi tăng LUAT_PHIEN_BAN để mọi lộ trình sinh sau có dấu phiên bản mới. */
export const LUAT_PHIEN_BAN = 'luat-lo-trinh-v0.1'
export const TOI_DA_NHIEM_VU = 5

export const NHIEM_VU = [
  { id: 'A23-1', chi_bao: 'A2.3', cho_muc: 1, noi_lam: 'O_NHA', phut: 10, tieu_de: 'Đổi "chắc" thành con số', huong_dan: 'Chọn 2 yêu cầu em đã viết có từ như "chắc", "đẹp". Viết lại mỗi yêu cầu thành một tiêu chí có con số hoặc cách quan sát được (ví dụ: chịu được ít nhất 500 g trong 5 giây).' },
  { id: 'A23-2', chi_bao: 'A2.3', cho_muc: 2, noi_lam: 'TREN_LOP', phut: 10, tieu_de: 'Kiểm tra tiêu chí có kiểm được không', huong_dan: 'Với mỗi tiêu chí của em, nói cách em sẽ kiểm bằng dụng cụ có ở lớp. Gạch tiêu chí nào chưa kiểm được và sửa lại.' },
  { id: 'B12-1', chi_bao: 'B1.2', cho_muc: 1, noi_lam: 'TREN_LOP', phut: 15, tieu_de: 'So hai kết cấu giấy', huong_dan: 'Gấp hai kết cấu khác nhau từ cùng một tờ giấy. Ấn nhẹ lên từng cái và ghi cái nào chống biến dạng tốt hơn, vì sao em nghĩ vậy.' },
  { id: 'B12-2', chi_bao: 'B1.2', cho_muc: 2, noi_lam: 'O_NHA', phut: 15, tieu_de: 'Nối quan sát với kiến thức', huong_dan: 'Chọn một quan sát em đã ghi, tìm một ý trong học liệu giải thích được nó và viết hai câu nối hai thứ lại.' },
  { id: 'B13-1', chi_bao: 'B1.3', cho_muc: 1, noi_lam: 'O_NHA', phut: 10, tieu_de: 'Nói rõ em đang giả định gì', huong_dan: 'Viết 2 điều em đang cho là đúng khi chọn phương án (ví dụ về độ dày giấy, chỗ đặt tải). Mỗi điều ghi thêm làm sao em biết nó đúng.' },
  { id: 'B21-1', chi_bao: 'B2.1', cho_muc: 1, noi_lam: 'TREN_LOP', phut: 15, tieu_de: 'Vẽ hai phương án và ghi khác nhau ở đâu', huong_dan: 'Phác hai phương án cầu. Bên cạnh mỗi hình ghi ba chỗ khác nhau quan trọng nhất giữa chúng.' },
  { id: 'B23-1', chi_bao: 'B2.3', cho_muc: 1, noi_lam: 'O_NHA', phut: 10, tieu_de: 'Dự đoán trước khi thử', huong_dan: 'Với phương án em chọn, viết dự đoán tải chịu được và một lí do. Sau khi thử, so với kết quả thật.' },
  { id: 'C13-1', chi_bao: 'C1.3', cho_muc: 1, noi_lam: 'O_NHA', phut: 10, tieu_de: 'Chọn phương án và nói em đánh đổi điều gì', huong_dan: 'Viết một câu: "Em chọn phương án ... vì ..., đổi lại em chấp nhận ...". Nếu chưa viết được vế sau, hãy hỏi bạn hoặc thầy cô.' },
  { id: 'C13-2', chi_bao: 'C1.3', cho_muc: 2, noi_lam: 'TREN_LOP', phut: 10, tieu_de: 'Nghe bạn phản biện', huong_dan: 'Kể cho một bạn nghe lựa chọn của em, nhờ bạn nêu một điểm yếu. Ghi lại điểm yếu đó và em sẽ xử lí thế nào.' },
  { id: 'C31-1', chi_bao: 'C3.1', cho_muc: 1, noi_lam: 'TREN_LOP', phut: 15, tieu_de: 'Làm đúng theo bản vẽ', huong_dan: 'Đối chiếu sản phẩm của em với bản vẽ, tìm 2 chỗ lệch. Ghi chỗ lệch có thể ảnh hưởng tới kết quả thử thế nào.' },
  { id: 'D12-1', chi_bao: 'D1.2', cho_muc: 1, noi_lam: 'TREN_LOP', phut: 10, tieu_de: 'Ghi số liệu đủ để người khác lặp lại', huong_dan: 'Xem lại bảng thử tải của em. Thiếu đơn vị, vị trí đặt tải hay thời gian giữ ở lần nào thì bổ sung.' },
  { id: 'D12-2', chi_bao: 'D1.2', cho_muc: 2, noi_lam: 'O_NHA', phut: 10, tieu_de: 'Tìm điều kiện làm lệch kết quả', huong_dan: 'Nêu một điều kiện ở lớp có thể làm kết quả các lần thử khác nhau (độ ẩm giấy, cách đặt tải) và cách em giữ nó đồng đều.' },
  { id: 'D23-1', chi_bao: 'D2.3', cho_muc: 1, noi_lam: 'O_NHA', phut: 15, tieu_de: 'Chỉ ra chỗ hỏng và nguyên nhân', huong_dan: 'Từ ảnh hoặc ghi chú, chỉ đúng chỗ cầu hỏng đầu tiên. Viết một nguyên nhân em nghĩ và một cách để kiểm tra nguyên nhân đó.' },
  { id: 'D23-2', chi_bao: 'D2.3', cho_muc: 2, noi_lam: 'TREN_LOP', phut: 10, tieu_de: 'Loại bớt nguyên nhân', huong_dan: 'Liệt kê ba nguyên nhân có thể. Chọn một cách thử nhanh để loại bớt một nguyên nhân rồi ghi kết quả.' },
  { id: 'D32-1', chi_bao: 'D3.2', cho_muc: 1, noi_lam: 'TREN_LOP', phut: 15, tieu_de: 'Chỉ đổi một thứ mỗi lần', huong_dan: 'Với lần cải tiến tiếp theo, chỉ đổi đúng một yếu tố và ghi yếu tố đó. Thử lại và nói kết quả khác đi ở đâu.' },
  { id: 'D34-1', chi_bao: 'D3.4', cho_muc: 1, noi_lam: 'O_NHA', phut: 10, tieu_de: 'So trước và sau bằng số', huong_dan: 'Lập bảng nhỏ tải chịu được trước và sau cải tiến. Viết một câu nói cải tiến có hiệu quả không, dựa vào số nào.' },
  { id: 'D42-1', chi_bao: 'D4.2', cho_muc: 1, noi_lam: 'O_NHA', phut: 15, tieu_de: 'Nhìn lại một quyết định của em', huong_dan: 'Chọn một quyết định em đã đổi trong bài. Viết vì sao đổi, điều gì em học được và em sẽ làm khác thế nào lần sau.' },
  { id: 'D42-2', chi_bao: 'D4.2', cho_muc: 2, noi_lam: 'O_NHA', phut: 15, tieu_de: 'Áp dụng sang tình huống khác', huong_dan: 'Nghĩ một vật khác cần chịu lực (ví dụ giá để sách bằng giấy). Nêu hai điều em rút ra từ cầu giấy và dùng được ở đó.' },
]
export const NHIEM_VU_THEO_ID = new Map(NHIEM_VU.map((n) => [n.id, n]))
