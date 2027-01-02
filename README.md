# MotoCare Pro V14 — bản thử nghiệm Android

Nhánh `upgrade/v14` không thay đổi `main`. APK thử nghiệm dùng package `com.dminhviem.motocare.v14test` để cài song song V13, không ghi đè dữ liệu V13. Xuất JSON từ V13 trước, rồi chọn Công cụ → Khôi phục JSON trong V14.

## Điểm mới
- Hồ sơ loại truyền động/làm mát theo mẫu xe, có thể xác nhận/chỉnh thủ công; bỏ mốc bảo dưỡng không phù hợp; 27 nhóm xe kế thừa.
- Không mặc định ODO 10.000 km hoặc tự bịa lịch sử. Mốc km và thời gian có thể chỉnh. Dữ liệu chưa rõ được đánh dấu.
- Bộ luật bắt bệnh offline có phủ định, từ khóa theo cụm, hỗ trợ gõ tiếng Việt không dấu và phân loại nguy cơ; không phải AI, không thay thợ.
- GPS cố định xe lúc bắt đầu, lọc tín hiệu yếu/nhảy điểm, phục hồi quãng đường chưa lưu. GPS chỉ hỗ trợ foreground; không hứa đo khi màn hình tắt.
- Nhật ký xăng, tính km/lít từ đầy bình đến đầy bình; lịch sử chi phí/biểu đồ, xuất CSV, sao lưu/khôi phục có xác nhận.
- Lưu tiệm quen và nhắc khi đo GPS ở gần. Tìm tiệm/giá mở Google khi chủ động yêu cầu; không tự gửi tọa độ cho dịch vụ bên ngoài.
- Xem ảnh kiểm tra tại chỗ, checklist thủ công; chưa nhận diện ảnh bằng AI. Không tích hợp Gemini hoặc dịch vụ trả phí.
- Nhắc ngày bằng Capacitor Local Notifications (Android cần cấp quyền; thử chức năng thực tế trên thiết bị).

## Kiểm thử
`npm test` kiểm tra cú pháp và 28 ca hồi quy logic; `npm run test:browser` kiểm tra luồng tương tác Chromium với GPS mô phỏng. Quy trình GitHub test trước khi build APK. Không xem mô phỏng GPS là thử trên điện thoại thật.

Thông số, chu kỳ, giá tham khảo kế thừa V13 chưa xác minh theo từng đời xe. Điều chỉnh theo sổ bảo dưỡng đúng xe. Hướng dẫn chỉ sàng lọc; không xác nhận tình trạng an toàn của xe.

## Cài đặt và thử trên Android
1. Xuất bản sao lưu V13 và giữ bản gốc. Không gỡ V13.
2. Giải nén artifact, cài APK test. Chấp nhận cài ứng dụng từ nguồn này nếu Android hỏi.
3. Khôi phục dữ liệu, đối chiếu từng xe, ODO và nhật ký.
4. Kiểm tra GPS trên đoạn đường thực tế sau khi dừng xe; kiểm tra quyền vị trí và tình trạng màn hình. Không thao tác khi lái.
5. Kiểm tra thông báo, chức năng chụp/chọn ảnh, chia sẻ file, mở Google. Kiểm tra chế độ máy bay sau khi cài.
6. Đây là APK debug, không phải bản phát hành đã ký ổn định. Không dùng bản debug để thay thế app sản xuất.

## Chi phí và dữ liệu
Không server, quảng cáo, telemetry hay API key. Workflow dùng GitHub-hosted runner chuẩn của repo public, artifact giữ 1 ngày. Android cần quyền vị trí, thông báo (theo yêu cầu), Internet khi chủ động mở tìm kiếm; wake lock giữ màn hình trong khi đo GPS.
