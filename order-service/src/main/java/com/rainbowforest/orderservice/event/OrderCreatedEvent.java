package com.rainbowforest.orderservice.event;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class OrderCreatedEvent {
    private Long orderId;
    private Long userId;
    private String userName;
    private String userEmail;
    private BigDecimal totalAmount;
    private java.time.LocalDateTime orderedDate;
    private List<OrderItemEventDto> items;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class OrderItemEventDto {
        private Long productId;
        private Integer quantity;
    }
}
