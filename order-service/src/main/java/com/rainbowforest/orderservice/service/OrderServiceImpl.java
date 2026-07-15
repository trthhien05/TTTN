package com.rainbowforest.orderservice.service;

import com.rainbowforest.orderservice.domain.Order;
import com.rainbowforest.orderservice.repository.OrderRepository;
import com.rainbowforest.orderservice.http.model.RevenueStats;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
@Service
@Transactional
public class OrderServiceImpl implements OrderService {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private com.rainbowforest.orderservice.repository.UserRepository userRepository;

    @Autowired
    private com.rainbowforest.orderservice.repository.ProductRepository productRepository;

    @SuppressWarnings("null")
    @Override
    public Order saveOrder(Order order) {
        if (order.getUser() != null) {
            com.rainbowforest.orderservice.domain.User user = order.getUser();
            com.rainbowforest.orderservice.domain.User existingUser = userRepository.findById(user.getId()).orElse(null);
            if (existingUser != null) {
                order.setUser(existingUser);
            } else {
                com.rainbowforest.orderservice.domain.User savedUser = userRepository.save(user);
                order.setUser(savedUser);
            }
        }
        
        if (order.getItems() != null) {
            for (com.rainbowforest.orderservice.domain.Item item : order.getItems()) {
                if (item.getProduct() != null) {
                    com.rainbowforest.orderservice.domain.Product prod = item.getProduct();
                    if (prod.getId() != null) {
                        com.rainbowforest.orderservice.domain.Product existingProd = productRepository.findByCatalogProductId(prod.getId()).orElse(null);
                        if (existingProd != null) {
                            item.setProduct(existingProd);
                        } else {
                            // Save product first to populate the table correctly
                            com.rainbowforest.orderservice.domain.Product savedProd = productRepository.save(prod);
                            item.setProduct(savedProd);
                        }
                    }
                }
            }
        }
        return orderRepository.save(order);
    }

    @Override
    public List<RevenueStats> getRevenueStats(int days) {
        LocalDate startDate = LocalDate.now().minusDays(days);
        List<Object[]> rawStats = orderRepository.getRawRevenueStats(startDate.atStartOfDay());
        
        return rawStats.stream().map(row -> {
            LocalDate date = null;
            if (row[0] instanceof LocalDateTime) {
                date = ((LocalDateTime) row[0]).toLocalDate();
            } else if (row[0] instanceof LocalDate) {
                date = (LocalDate) row[0];
            } else if (row[0] instanceof java.sql.Date) {
                date = ((java.sql.Date) row[0]).toLocalDate();
            } else if (row[0] != null) {
                date = LocalDate.parse(row[0].toString().substring(0, 10));
            }

            BigDecimal amount = BigDecimal.ZERO;
            if (row[1] != null) {
                if (row[1] instanceof BigDecimal) {
                    amount = (BigDecimal) row[1];
                } else if (row[1] instanceof Number) {
                    amount = new BigDecimal(((Number) row[1]).toString());
                }
            }
            return new RevenueStats(date, amount);
        }).collect(java.util.stream.Collectors.toList());
    }

    @Override
    public List<Order> getOrdersByUserId(Long userId) {
        return orderRepository.findByUserIdOrderByOrderedDateDesc(userId);
    }
    
    @Override
    public org.springframework.data.domain.Page<Order> getOrdersByUserId(Long userId, org.springframework.data.domain.Pageable pageable) {
        return orderRepository.findByUserId(userId, pageable);
    }

    @Override
    public java.util.Optional<Order> getOrderById(Long id) {
        return orderRepository.findById(id);
    }
}
