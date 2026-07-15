package com.rainbowforest.paymentservice.repository;

import com.rainbowforest.paymentservice.entity.Payment;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface PaymentRepository extends JpaRepository<Payment, Long> {
    Optional<Payment> findByOrderId(Long orderId);
    java.util.List<Payment> findByStatusAndTransactionDateBefore(String status, java.time.LocalDateTime date);

    @Query("SELECT p FROM Payment p WHERE " +
           "(:status IS NULL OR p.status = :status) AND " +
           "(:method IS NULL OR p.paymentMethod = :method) AND " +
           "(:query IS NULL OR CAST(p.orderId AS string) LIKE %:query% OR p.transactionId LIKE %:query% OR p.customerEmail LIKE %:query%)")
    Page<Payment> findAllWithFilters(
            @Param("status") String status,
            @Param("method") String method,
            @Param("query") String query,
            Pageable pageable);

    @Query("SELECT COALESCE(SUM(p.amount), 0) FROM Payment p WHERE p.status = :status")
    java.math.BigDecimal sumAmountByStatus(@Param("status") String status);

    long countByStatus(String status);

    @Query("SELECT p.paymentMethod, COUNT(p) FROM Payment p GROUP BY p.paymentMethod")
    java.util.List<Object[]> getMethodDistribution();
}
