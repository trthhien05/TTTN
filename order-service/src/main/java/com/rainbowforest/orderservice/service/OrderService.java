package com.rainbowforest.orderservice.service;

import com.rainbowforest.orderservice.domain.Order;
import com.rainbowforest.orderservice.http.model.RevenueStats;
import java.util.List;

public interface OrderService {
    public Order saveOrder(Order order);
    public List<RevenueStats> getRevenueStats(int days);
    public List<Order> getOrdersByUserId(Long userId);
    public org.springframework.data.domain.Page<Order> getOrdersByUserId(Long userId, org.springframework.data.domain.Pageable pageable);
    public java.util.Optional<Order> getOrderById(Long id);
}
