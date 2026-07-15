-- Khởi tạo vouchers mẫu sau khi Hibernate tạo bảng
-- Script này chạy sau khi order-service khởi động
-- Áp dụng trực tiếp qua MySQL CLI hoặc DataGrip sau khi bảng được tạo

USE `orders`;

-- Xóa dữ liệu cũ nếu có (chạy lại an toàn)
-- DELETE FROM vouchers;

-- Voucher 1: Giảm 10% không giới hạn đơn hàng
INSERT IGNORE INTO vouchers (code, description, discount_type, discount_value, min_order_value, usage_limit, used_count, valid_from, valid_until, is_active)
VALUES ('KYUBEE10', 'Giảm 10% cho tất cả đơn hàng', 'PERCENTAGE', 10.00, NULL, 100, 0, NOW(), DATE_ADD(NOW(), INTERVAL 1 YEAR), true);

-- Voucher 2: Giảm 50,000đ cho đơn từ 300,000đ
INSERT IGNORE INTO vouchers (code, description, discount_type, discount_value, min_order_value, usage_limit, used_count, valid_from, valid_until, is_active)
VALUES ('SAVE50K', 'Giảm 50,000đ cho đơn hàng từ 300,000đ', 'FIXED', 50000.00, 300000.00, 50, 0, NOW(), DATE_ADD(NOW(), INTERVAL 6 MONTH), true);

-- Voucher 3: Giảm 20% không giới hạn, chỉ dùng 1 lần (demo)
INSERT IGNORE INTO vouchers (code, description, discount_type, discount_value, min_order_value, usage_limit, used_count, valid_from, valid_until, is_active)
VALUES ('NEWUSER20', 'Chào mừng khách hàng mới - Giảm 20%', 'PERCENTAGE', 20.00, 100000.00, 1, 0, NOW(), DATE_ADD(NOW(), INTERVAL 3 MONTH), true);

-- Voucher 4: Flash sale - giảm 100k cho đơn từ 500k (hết hạn sớm)
INSERT IGNORE INTO vouchers (code, description, discount_type, discount_value, min_order_value, usage_limit, used_count, valid_from, valid_until, is_active)
VALUES ('FLASH100K', 'Flash Sale - Giảm 100,000đ cho đơn từ 500,000đ', 'FIXED', 100000.00, 500000.00, 30, 0, NOW(), DATE_ADD(NOW(), INTERVAL 7 DAY), true);

