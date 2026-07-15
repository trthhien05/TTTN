package com.rainbowforest.productcatalogservice.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.rainbowforest.productcatalogservice.entity.Product;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {
    
    @Query("SELECT p FROM Product p WHERE p.isDeleted = false")
    public List<Product> findAllActive();
    
    @Query("SELECT p FROM Product p WHERE p.isDeleted = true")
    public List<Product> findAllDeleted();
    
    public List<Product> findAllByCategoryIdAndIsDeletedFalse(Long categoryId);
    
    public Optional<Product> findBySku(String sku);
    
    public List<Product> findAllByProductNameContainingIgnoreCaseAndIsDeletedFalse(String name);
    
    public List<Product> findByProductNameContainingIgnoreCaseAndIsDeletedFalse(String name);

    @Modifying
    @Query("UPDATE Product p SET p.isDeleted = true WHERE p.id IN :ids")
    void bulkSoftDelete(@Param("ids") List<Long> ids);

    @Modifying
    @Query("UPDATE Product p SET p.isDeleted = false WHERE p.id IN :ids")
    void bulkRestore(@Param("ids") List<Long> ids);

    @Modifying
    @Query("UPDATE Product p SET p.status = :status WHERE p.id IN :ids")
    void bulkUpdateStatus(@Param("ids") List<Long> ids, @Param("status") String status);

    @Query("SELECT SUM(p.price * p.stockLevel) FROM Product p WHERE p.isDeleted = false")
    java.math.BigDecimal getTotalInventoryValue();

    @Query("SELECT COUNT(p) FROM Product p WHERE p.isDeleted = false AND p.stockLevel <= p.minStockThreshold")
    Long countLowStockProducts();
}
