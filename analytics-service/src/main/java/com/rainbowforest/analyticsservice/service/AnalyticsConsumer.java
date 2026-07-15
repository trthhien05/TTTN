package com.rainbowforest.analyticsservice.service;

import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;

@Service
public class AnalyticsConsumer {

    @KafkaListener(topics = "product-viewed", groupId = "analytics-group")
    public void handleProductViewed(String message) {
        // TODO: Increment view count in DB/Redis
        System.out.println("Analytics: Product viewed event received: " + message);
    }

    @KafkaListener(topics = "order-created", groupId = "analytics-group")
    public void handleOrderCreated(String message) {
        // TODO: Update revenue stats
        System.out.println("Analytics: Order created event received: " + message);
    }
}
