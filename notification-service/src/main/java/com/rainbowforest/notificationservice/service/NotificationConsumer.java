package com.rainbowforest.notificationservice.service;

import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;

@Service
public class NotificationConsumer {

    @KafkaListener(topics = "order-created", groupId = "notification-group")
    public void handleOrderCreated(String message) {
        System.out.println("Received Order Created Event: " + message);
        // TODO: Send Email or Push Notification
    }

    @KafkaListener(topics = "flash-sale-start", groupId = "notification-group")
    public void handleFlashSaleStart(String message) {
        System.out.println("Received Flash Sale Start Event: " + message);
        // TODO: Send Push Notification to all users
    }
}
