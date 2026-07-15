package com.rainbowforest.orderservice.dto;

import com.rainbowforest.orderservice.domain.OrderStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OrderDTO {
    private Long id;
    private LocalDateTime orderedDate;
    private OrderStatus status;
    private BigDecimal total;
    private String shippingAddress;
    private String shippingPhone;
    private String shippingName;
    private String carrier;
    private BigDecimal shippingFee;
    private String paymentMethod;
    private String paymentStatus;
    private String trackingNumber;
    private String internalNotes;
    private List<OrderHistoryDTO> history;
    private List<OrderItemDTO> items;
    private List<OrderVoucherDTO> appliedVouchers;
    private Long userId;
    private String userName;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class OrderHistoryDTO {
        private Long id;
        private OrderStatus status;
        private String message;
        private String adminName;
        private LocalDateTime timestamp;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class OrderItemDTO {
        private Long id;
        private int quantity;
        private BigDecimal subTotal;
        private Long productId;
        private String productName;
        private BigDecimal price;
        private Long variantId;
        private String attributes;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class OrderVoucherDTO {
        private Long id;
        private String voucherCode;
        private BigDecimal discountAmount;
    }
}
