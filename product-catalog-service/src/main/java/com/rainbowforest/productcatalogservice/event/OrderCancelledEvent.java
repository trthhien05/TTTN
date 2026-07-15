package com.rainbowforest.productcatalogservice.event;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class OrderCancelledEvent {
    private Long orderId;
    private List<OrderItemEventDto> items;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class OrderItemEventDto {
        private Long productId;
        private Integer quantity;
    }
}
