package com.rainbowforest.orderservice.repository;

import com.rainbowforest.orderservice.domain.Order;
import com.rainbowforest.orderservice.domain.OrderStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

@Repository
public interface OrderRepository extends JpaRepository<Order, Long>, JpaSpecificationExecutor<Order> {

    @Query("SELECT DATE(o.orderedDate), SUM(o.total) " +
           "FROM Order o " +
           "WHERE o.orderedDate >= :startDate " +
           "AND o.status != com.rainbowforest.orderservice.domain.OrderStatus.CANCELLED " +
           "GROUP BY DATE(o.orderedDate) " +
           "ORDER BY DATE(o.orderedDate) ASC")
    List<Object[]> getRawRevenueStats(@Param("startDate") LocalDateTime startDate);

    List<Order> findByUserIdOrderByOrderedDateDesc(Long userId);
    
    org.springframework.data.domain.Page<Order> findByUserId(Long userId, org.springframework.data.domain.Pageable pageable);

    long countByStatus(OrderStatus status);
}
