# SDT — Hệ thống học tập thích ứng theo hướng cá nhân hóa

Hệ thống hỗ trợ dạy học STEM môn Công nghệ lớp 10 theo hướng cá nhân hóa: cùng mục tiêu, khác hành trình. Chủ đề triển khai đầu tiên: **Thiết kế cầu giấy chịu lực** (12 nhiệm vụ, 4 chặng). Học sinh làm bài trên điện thoại; giáo viên theo dõi, duyệt, chấm theo chỉ báo và chốt từng chặng. Gợi ý cho học sinh là câu soạn sẵn chọn theo luật, không gọi mô hình AI.

Câu hỏi, rubric, câu gợi ý và các ngưỡng là bản tạm, chưa được thẩm định sư phạm.

## Chạy thử

```bash
TAO_TAI_KHOAN_MAU=true docker compose up -d --build
```

- Cổng học sinh: http://localhost:8080/
- Cổng giáo viên: http://localhost:8080/giaovien

Tài khoản mẫu, biến môi trường và cách đưa lên máy chủ: [docs/operations.md](docs/operations.md). Chạy phát triển và kiểm thử: [docs/development.md](docs/development.md).

## Tài liệu

Bắt đầu từ [docs/README.md](docs/README.md): tổng quan, thuật ngữ, thứ tự đọc. Người và AI sửa code đọc thêm [AGENTS.md](AGENTS.md).

## Quy trình

Nhánh `sdt2/g<n>-<mo-ta>` → PR vào `stg` để thử → cô Phương duyệt → merge `main`.
