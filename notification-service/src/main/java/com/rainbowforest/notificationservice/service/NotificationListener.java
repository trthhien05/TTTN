package com.rainbowforest.notificationservice.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;
import org.apache.kafka.clients.consumer.ConsumerRecord;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.annotation.TopicPartition;
import org.springframework.stereotype.Service;

import org.springframework.scheduling.annotation.Scheduled;
import jakarta.annotation.PostConstruct;
import java.util.Map;

@Service
@Slf4j
public class NotificationListener {

    @Autowired
    private EmailService emailService;

    @Autowired
    private ObjectMapper objectMapper;

    @PostConstruct
    public void init() {
        log.info("[Notification] NotificationListener BEAN INITIALIZED AND READY!");
    }

    @Scheduled(fixedRate = 5000)
    public void heartbeat() {
        log.info("[Notification] Service Heartbeat - Thread: {}", Thread.currentThread().getName());
    }

    @KafkaListener(
        topics = "payment-notification-events",
        groupId = "notification-group-final",
        properties = {
            "session.timeout.ms=15000",
            "heartbeat.interval.ms=5000"
        }
    )
    public void handlePaymentEvent(ConsumerRecord<String, String> record) {
        String message = record.value();
        log.info("[Notification] RECEIVED FROM KAFKA - Topic: {}, Partition: {}, Offset: {}", 
                 record.topic(), record.partition(), record.offset());
        log.info("[Notification] Payload: {}", message);
        
        try {
            Map<String, Object> event = objectMapper.readValue(message, new TypeReference<Map<String, Object>>() {});
            String orderId = event.get("orderId").toString();
            String email = (String) event.get("customerEmail");
            
            Object amountObj = event.get("amount");
            Double amount = 0.0;
            if (amountObj != null) {
                amount = Double.valueOf(amountObj.toString());
            }

            log.info("[Notification] Processing Order #{} for Email: {}", orderId, email);
            
            emailService.sendPaymentSuccessEmail(email, orderId, amount);
            log.info("[Notification] SUCCESS: Email sent for Order #{}", orderId);
        } catch (Exception e) {
            log.error("[Notification] ERROR processing event: {}", e.getMessage());
        }
    }
}
