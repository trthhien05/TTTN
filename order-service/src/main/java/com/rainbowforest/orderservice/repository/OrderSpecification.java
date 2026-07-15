package com.rainbowforest.orderservice.repository;

import com.rainbowforest.orderservice.domain.Order;
import com.rainbowforest.orderservice.domain.OrderStatus;
import org.springframework.data.jpa.domain.Specification;
import jakarta.persistence.criteria.Predicate;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

public class OrderSpecification {

    public static Specification<Order> getFilterSpecification(
            Long orderId,
            String customerName,
            String customerPhone,
            LocalDate fromDate,
            LocalDate toDate,
            BigDecimal minTotal,
            BigDecimal maxTotal,
            OrderStatus status,
            Long userId) {

        return (root, query, criteriaBuilder) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (orderId != null) {
                predicates.add(criteriaBuilder.equal(root.get("id"), orderId));
            }

            if (customerName != null && !customerName.trim().isEmpty()) {
                predicates.add(criteriaBuilder.like(
                        criteriaBuilder.lower(root.get("shippingName")),
                        "%" + customerName.toLowerCase() + "%"));
            }

            if (customerPhone != null && !customerPhone.trim().isEmpty()) {
                predicates.add(criteriaBuilder.like(
                        root.get("shippingPhone"),
                        "%" + customerPhone.trim() + "%"));
            }

            if (fromDate != null) {
                predicates.add(criteriaBuilder.greaterThanOrEqualTo(root.get("orderedDate"), fromDate.atStartOfDay()));
            }

            if (toDate != null) {
                predicates.add(criteriaBuilder.lessThanOrEqualTo(root.get("orderedDate"), toDate.atTime(23, 59, 59)));
            }

            if (minTotal != null) {
                predicates.add(criteriaBuilder.greaterThanOrEqualTo(root.get("total"), minTotal));
            }

            if (maxTotal != null) {
                predicates.add(criteriaBuilder.lessThanOrEqualTo(root.get("total"), maxTotal));
            }

            if (status != null) {
                predicates.add(criteriaBuilder.equal(root.get("status"), status));
            }

            if (userId != null) {
                jakarta.persistence.criteria.Join<Object, Object> userJoin = root.join("user");
                predicates.add(criteriaBuilder.equal(userJoin.get("id"), userId));
            }

            return criteriaBuilder.and(predicates.toArray(new Predicate[0]));
        };
    }
}
