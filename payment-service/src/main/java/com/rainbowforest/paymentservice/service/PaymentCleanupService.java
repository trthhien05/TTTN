package com.rainbowforest.paymentservice.service;

import com.rainbowforest.paymentservice.entity.Payment;
import com.rainbowforest.paymentservice.repository.PaymentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class PaymentCleanupService {

    @Autowired
    private PaymentRepository paymentRepository;

    @Autowired
    private PaymentEventProducer paymentEventProducer;

    // Run every 1 minute
    @Scheduled(fixedDelay = 60000)
    public void cleanupPendingPayments() {
        // Find payments that have been pending for more than 15 minutes
        LocalDateTime threshold = LocalDateTime.now().minusMinutes(15);
        List<Payment> stuckPayments = paymentRepository.findByStatusAndTransactionDateBefore("PENDING", threshold);

        if (!stuckPayments.isEmpty()) {
            System.out.println("🧹 [Cleanup] Found " + stuckPayments.size() + " pending payments older than 15 minutes. Marking as FAILED.");
            for (Payment payment : stuckPayments) {
                payment.setStatus("FAILED");
                paymentRepository.save(payment);
                
                // Notify order-service to cancel the order
                paymentEventProducer.sendPaymentFailed(payment);
                System.out.println("⚠️ [Cleanup] Payment for Order #" + payment.getOrderId() + " marked as FAILED due to timeout.");
            }
        }
    }
}
