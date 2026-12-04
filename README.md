# Góc Nhỏ — đồng hồ đếm ngược

Đồng hồ bắt đầu tự động từ 10 phút, hiển thị theo dạng `MM:SS`, có nút tạm dừng/tiếp tục và đặt lại. Khi còn dưới một phút, thời gian nhấp nháy nhẹ; khi hết giờ, một hộp thoại thông báo xuất hiện.

## Cách hoạt động

- JavaScript lưu một mốc kết thúc (`deadline`) thay vì chỉ trừ một giây mỗi lần gọi `setInterval`. Thời gian còn lại được tính bằng `deadline - Date.now()`, giúp bù lại khi trình duyệt làm chậm interval ở tab nền.
- Chỉ tạo một interval tại một thời điểm. Tạm dừng, đặt lại, hết giờ hoặc rời trang đều gọi `clearInterval`; khi trang trở lại từ bộ nhớ lịch sử trình duyệt, interval tiếp tục dựa trên mốc kết thúc cũ.
- CSS thêm hiệu ứng nhịp nhẹ dưới 60 giây và tắt animation nếu người dùng bật chế độ giảm chuyển động.

## Domain và hosting

Bản demo là trang tĩnh, có thể triển khai lên bất kỳ dịch vụ static hosting nào; trỏ domain qua DNS và bật HTTPS. Không cần cấu hình domain riêng cho JavaScript. Thời gian hiện tại dùng đồng hồ của thiết bị người dùng nên có thể sai hoặc bị chỉnh; `setInterval` cũng có thể bị trình duyệt trì hoãn ở tab nền.

Nếu cần đồng bộ cho một sự kiện hoặc nhiều người dùng, máy chủ nên trả về thời điểm kết thúc tuyệt đối theo UTC (ví dụ `endsAt`). Trình duyệt tính thời gian còn lại từ mốc đó để hiển thị, còn máy chủ giữ quyền quyết định thời điểm sự kiện thực sự kết thúc. Không dùng giờ trên máy khách làm nguồn xác thực.

## Trang quản trị còn lại

`admin.html` là trang demo cũ quản lý dữ liệu đăng ký lưu trên LocalStorage. Tài khoản mẫu `admin123` và mật khẩu mẫu `Admin@123` được kiểm tra phía client, nên không an toàn để bảo vệ dữ liệu thật.
