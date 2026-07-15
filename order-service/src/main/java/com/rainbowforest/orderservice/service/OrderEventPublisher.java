package com.rainbowforest.orderservice.service;

import com.rainbowforest.orderservice.event.OrderCreatedEvent;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;
import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
public class OrderEventPublisher {

    @Autowired
    private KafkaTemplate<String, Object> kafkaTemplate;

    public void publishOrderCreatedEvent(OrderCreatedEvent event) {
        log.info("Publishing OrderCreatedEvent for Order ID: {}", event.getOrderId());
        kafkaTemplate.send("order-created-topic", event);
    }

    public void publishOrderCancelledEvent(com.rainbowforest.orderservice.event.OrderCancelledEvent event) {
        log.info("Publishing OrderCancelledEvent for Order ID: {}", event.getOrderId());
        kafkaTemplate.send("order-cancelled-topic", event);
    }
}
