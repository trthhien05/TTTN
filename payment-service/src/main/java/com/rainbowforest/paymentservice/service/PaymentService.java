package com.rainbowforest.paymentservice.service;

import com.rainbowforest.paymentservice.entity.Payment;
import com.rainbowforest.paymentservice.repository.PaymentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class PaymentService {

    @Autowired
    private PaymentRepository paymentRepository;

    public Payment savePayment(Payment payment) {
        return paymentRepository.save(payment);
    }

    public Payment processPayment(Payment payment) {
        payment.setStatus("COMPLETED");
        payment.setTransactionDate(LocalDateTime.now());
        return paymentRepository.save(payment);
    }

    public Optional<Payment> getPaymentByOrderId(Long orderId) {
        return paymentRepository.findByOrderId(orderId);
    }

    // Admin: Get all payments with filters
    public Page<Payment> getAllPayments(String status, String method, String query, Pageable pageable) {
        return paymentRepository.findAllWithFilters(
            "ALL".equalsIgnoreCase(status) ? null : status,
            "ALL".equalsIgnoreCase(method) ? null : method,
            (query == null || query.isEmpty()) ? null : query,
            pageable);
    }

    // Admin: Get payment statistics
    public Map<String, Object> getPaymentStats() {
        BigDecimal totalRevenue = paymentRepository.sumAmountByStatus("COMPLETED");
        long totalCount = paymentRepository.count();
        long completedCount = paymentRepository.countByStatus("COMPLETED");
        long failedCount = paymentRepository.countByStatus("FAILED");

        Map<String, Long> methodDistribution = new HashMap<>();
        List<Object[]> distributions = paymentRepository.getMethodDistribution();
        if (distributions != null) {
            for (Object[] row : distributions) {
                String method = row[0] != null ? row[0].toString() : "UNKNOWN";
                Long count = row[1] != null ? ((Number) row[1]).longValue() : 0L;
                methodDistribution.put(method, count);
            }
        }

        Map<String, Object> stats = new HashMap<>();
        stats.put("totalRevenue", totalRevenue);
        stats.put("totalTransactions", totalCount);
        stats.put("completedTransactions", completedCount);
        stats.put("failedTransactions", failedCount);
        stats.put("methodDistribution", methodDistribution);

        return stats;
    }
}
