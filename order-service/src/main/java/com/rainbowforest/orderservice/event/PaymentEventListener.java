package com.rainbowforest.orderservice.event;

import com.rainbowforest.orderservice.domain.Order;
import com.rainbowforest.orderservice.domain.OrderHistory;
import com.rainbowforest.orderservice.domain.OrderStatus;
import com.rainbowforest.orderservice.repository.OrderHistoryRepository;
import com.rainbowforest.orderservice.repository.OrderRepository;
import com.rainbowforest.orderservice.service.OrderEventPublisher;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class PaymentEventListener {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private OrderHistoryRepository orderHistoryRepository;

    @Autowired
    private OrderEventPublisher orderEventPublisher;

    @KafkaListener(topics = "payment-notification-events", groupId = "order-group")
    public void handlePaymentEvent(Map<String, Object> event) {
        System.out.println("Received payment event: " + event);
        
        String status = (String) event.get("status");
        if ("SUCCESS".equals(status)) {
            String orderIdStr = (String) event.get("orderId");
            try {
                // MoMo orderId might be like "PARTNER123456789"
                // Extract only numbers to get the Database ID
                Long orderId = Long.parseLong(orderIdStr.replaceAll("[^0-9]", ""));
                
                Optional<Order> orderOpt = orderRepository.findById(orderId);
                if (orderOpt.isPresent()) {
                    Order order = orderOpt.get();
                    String provider = (String) event.get("provider");
                    String transId = (String) event.get("transId");
                    
                    order.setStatus(OrderStatus.PAID);
                    order.setPaymentMethod(provider);
                    order.setPaymentStatus("PAID");
                    orderRepository.save(order);
                    
                    orderHistoryRepository.save(new OrderHistory(
                        order, OrderStatus.PAID, 
                        "Payment successful via " + provider + " (TransID: " + transId + ")", "System"
                    ));
                    
                    System.out.println("Order " + orderId + " updated to PAID via " + provider);
                }
            } catch (Exception e) {
                System.err.println("Failed to process payment event: " + e.getMessage());
            }
        } else if ("FAILED".equals(status)) {
            String orderIdStr = (String) event.get("orderId");
            try {
                Long orderId = Long.parseLong(orderIdStr.replaceAll("[^0-9]", ""));
                Optional<Order> orderOpt = orderRepository.findById(orderId);
                
                if (orderOpt.isPresent()) {
                    Order order = orderOpt.get();
                    String provider = (String) event.get("paymentMethod");
                    if (provider == null || provider.equals("UNKNOWN")) {
                        provider = (String) event.get("provider");
                    }
                    
                    order.setStatus(OrderStatus.CANCELLED);
                    order.setPaymentStatus("FAILED");
                    orderRepository.save(order);
                    
                    orderHistoryRepository.save(new OrderHistory(
                        order, OrderStatus.CANCELLED, 
                        "Payment failed or cancelled by user via " + provider, "System"
                    ));
                    
                    // Publish cancel event to Kafka to restore stock in catalog-service
                    try {
                        com.rainbowforest.orderservice.event.OrderCancelledEvent cancelEvent = new com.rainbowforest.orderservice.event.OrderCancelledEvent();
                        cancelEvent.setOrderId(order.getId());
                        cancelEvent.setItems(order.getItems().stream()
                            .map(i -> new com.rainbowforest.orderservice.event.OrderCancelledEvent.OrderItemEventDto(
                                i.getProduct().getId(), i.getQuantity()))
                            .collect(Collectors.toList()));
                        orderEventPublisher.publishOrderCancelledEvent(cancelEvent);
                    } catch (Exception e) {
                        System.err.println("Failed to publish OrderCancelledEvent: " + e.getMessage());
                    }
                    
                    System.out.println("Order " + orderId + " updated to CANCELLED due to failed payment and cancelled event published");
                }
            } catch (Exception e) {
                System.err.println("Failed to process failed payment event: " + e.getMessage());
            }
        }
    }
}
