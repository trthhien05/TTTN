package com.rainbowforest.productcatalogservice.repository;

import com.rainbowforest.productcatalogservice.entity.ProductImage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProductImageRepository extends JpaRepository<ProductImage, Long> {
    List<ProductImage> findByProductIdOrderByDisplayOrderAsc(Long productId);
    List<ProductImage> findByProductIdAndVariantIdIsNullOrderByDisplayOrderAsc(Long productId);
    List<ProductImage> findByProductIdAndVariantIdOrderByDisplayOrderAsc(Long productId, Long variantId);
    void deleteByProductId(Long productId);
    void deleteByProductIdAndVariantId(Long productId, Long variantId);
}
