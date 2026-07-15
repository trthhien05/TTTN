package com.rainbowforest.orderservice.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.rainbowforest.orderservice.domain.Item;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.Query;
import java.util.List;

@Repository
public interface ItemRepository extends JpaRepository<Item, Long> {

    @Query("SELECT i.product.id, i.product.productName, SUM(i.quantity) " +
           "FROM Item i " +
           "JOIN i.orders o " +
           "WHERE o.status != com.rainbowforest.orderservice.domain.OrderStatus.CANCELLED " +
           "GROUP BY i.product.id, i.product.productName " +
           "ORDER BY SUM(i.quantity) DESC")
    List<Object[]> getTopProducts(Pageable pageable);
}
