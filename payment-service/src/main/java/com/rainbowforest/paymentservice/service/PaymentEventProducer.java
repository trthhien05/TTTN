package com.rainbowforest.paymentservice.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.rainbowforest.paymentservice.entity.Payment;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
public class PaymentEventProducer {

    private static final String TOPIC = "payment-notification-events";

    @Autowired
    private KafkaTemplate<String, String> kafkaTemplate;

    @Autowired
    private ObjectMapper objectMapper;

    public void sendPaymentSuccess(com.rainbowforest.paymentservice.entity.Payment payment) {
        if (payment == null || payment.getOrderId() == null) return;
        
        Map<String, Object> event = Map.of(
                "orderId", payment.getOrderId().toString(),
                "transId", payment.getTransactionId() != null ? payment.getTransactionId() : "N/A",
                "amount", payment.getAmount() != null ? payment.getAmount().toString() : "0",
                "paymentMethod", payment.getPaymentMethod() != null ? payment.getPaymentMethod() : "UNKNOWN",
                "customerEmail", payment.getCustomerEmail() != null ? payment.getCustomerEmail() : "customer@example.com",
                "status", "SUCCESS",
                "timestamp", System.currentTimeMillis()
        );

        try {
            String jsonMessage = objectMapper.writeValueAsString(event);
            kafkaTemplate.send(TOPIC, payment.getOrderId().toString(), jsonMessage)
                .whenComplete((result, ex) -> {
                    if (ex == null) {
                        System.out.println("✅ [Payment] Kafka message sent successfully to topic " + TOPIC + 
                            " for Order #" + payment.getOrderId() + " [Offset: " + result.getRecordMetadata().offset() + "]");
                    } else {
                        System.err.println("❌ [Payment] Failed to send Kafka message: " + ex.getMessage());
                    }
                });
            kafkaTemplate.flush();
        } catch (Exception e) {
            System.err.println("❌ [Payment] Error serializing event to JSON: " + e.getMessage());
        }
    }
    public void sendPaymentFailed(com.rainbowforest.paymentservice.entity.Payment payment) {
        if (payment == null || payment.getOrderId() == null) return;
        
        Map<String, Object> event = Map.of(
                "orderId", payment.getOrderId().toString(),
                "transId", payment.getTransactionId() != null ? payment.getTransactionId() : "N/A",
                "amount", payment.getAmount() != null ? payment.getAmount().toString() : "0",
                "paymentMethod", payment.getPaymentMethod() != null ? payment.getPaymentMethod() : "UNKNOWN",
                "customerEmail", payment.getCustomerEmail() != null ? payment.getCustomerEmail() : "customer@example.com",
                "status", "FAILED",
                "timestamp", System.currentTimeMillis()
        );

        try {
            String jsonMessage = objectMapper.writeValueAsString(event);
            kafkaTemplate.send(TOPIC, payment.getOrderId().toString(), jsonMessage)
                .whenComplete((result, ex) -> {
                    if (ex == null) {
                        System.out.println("⚠️ [Payment] Kafka message (FAILED) sent successfully to topic " + TOPIC + 
                            " for Order #" + payment.getOrderId() + " [Offset: " + result.getRecordMetadata().offset() + "]");
                    } else {
                        System.err.println("❌ [Payment] Failed to send Kafka message: " + ex.getMessage());
                    }
                });
            kafkaTemplate.flush();
        } catch (Exception e) {
            System.err.println("❌ [Payment] Error serializing event to JSON: " + e.getMessage());
        }
    }
}
