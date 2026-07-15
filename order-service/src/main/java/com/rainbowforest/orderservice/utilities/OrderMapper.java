package com.rainbowforest.orderservice.utilities;

import com.rainbowforest.orderservice.domain.Order;
import com.rainbowforest.orderservice.domain.Item;
import com.rainbowforest.orderservice.domain.OrderHistory;
import com.rainbowforest.orderservice.domain.OrderVoucher;
import com.rainbowforest.orderservice.dto.OrderDTO;

import java.util.stream.Collectors;

public class OrderMapper {
    public static OrderDTO toDTO(Order order) {
        if (order == null) return null;

        return OrderDTO.builder()
                .id(order.getId())
                .orderedDate(order.getOrderedDate())
                .status(order.getStatus())
                .total(order.getTotal())
                .shippingAddress(order.getShippingAddress())
                .shippingPhone(order.getShippingPhone())
                .shippingName(order.getShippingName())
                .carrier(order.getCarrier())
                .shippingFee(order.getShippingFee())
                .paymentMethod(order.getPaymentMethod())
                .paymentStatus(order.getPaymentStatus())
                .trackingNumber(order.getTrackingNumber())
                .internalNotes(order.getInternalNotes())
                .userId(order.getUser() != null ? order.getUser().getId() : null)
                .userName(order.getUser() != null ? order.getUser().getUserName() : null)
                .history(order.getHistory() == null ? new java.util.ArrayList<>() : order.getHistory().stream().map((OrderHistory h) -> {
                    return OrderDTO.OrderHistoryDTO.builder()
                        .id(h.getId())
                        .status(h.getStatus())
                        .message(h.getMessage())
                        .adminName(h.getAdminName())
                        .timestamp(h.getTimestamp())
                        .build();
                }).collect(Collectors.toList()))
                .items(order.getItems() == null ? new java.util.ArrayList<>() : order.getItems().stream().map((Item i) -> {
                    return OrderDTO.OrderItemDTO.builder()
                        .id(i.getId())
                        .quantity(i.getQuantity())
                        .subTotal(i.getSubTotal())
                        .productId(i.getProduct() != null ? i.getProduct().getId() : null)
                        .productName(i.getProduct() != null ? i.getProduct().getProductName() : "Unknown")
                        .price(i.getProduct() != null ? i.getProduct().getPrice() : java.math.BigDecimal.ZERO)
                        .variantId(i.getVariantId())
                        .attributes(i.getAttributes())
                        .build();
                }).collect(Collectors.toList()))
                .appliedVouchers(order.getAppliedVouchers() == null ? new java.util.ArrayList<>() : order.getAppliedVouchers().stream().map((OrderVoucher v) -> {
                    return OrderDTO.OrderVoucherDTO.builder()
                        .id(v.getId())
                        .voucherCode(v.getVoucherCode())
                        .discountAmount(v.getDiscountAmount())
                        .build();
                }).collect(Collectors.toList()))
                .build();
    }
}
