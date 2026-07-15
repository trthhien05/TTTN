package com.rainbowforest.orderservice.domain;

public enum OrderStatus {
    PENDING,            // Đang chờ xử lý
    PAYMENT_EXPECTED,   // Chờ thanh toán
    PAID,               // Đã thanh toán
    PROCESSING,         // Đang xử lý sản phẩm
    SHIPPING,           // Đang giao hàng
    DELIVERED,          // Đã giao hàng
    CANCELLED,          // Đã hủy
    REFUNDED            // Đã hoàn tiền
}
