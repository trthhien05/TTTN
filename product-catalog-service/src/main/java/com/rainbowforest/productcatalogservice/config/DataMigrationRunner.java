package com.rainbowforest.productcatalogservice.config;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.rainbowforest.productcatalogservice.entity.Product;
import com.rainbowforest.productcatalogservice.entity.ProductImage;
import com.rainbowforest.productcatalogservice.repository.ProductImageRepository;
import com.rainbowforest.productcatalogservice.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class DataMigrationRunner implements CommandLineRunner {

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private ProductImageRepository productImageRepository;

    private final ObjectMapper objectMapper = new ObjectMapper();

    @Override
    public void run(String... args) throws Exception {
        System.out.println("Starting data migration for product images...");
        
        List<Product> products = productRepository.findAll();
        for (Product product : products) {
            // Check if this product already has images in the new table
            long count = productImageRepository.findByProductIdOrderByDisplayOrderAsc(product.getId()).size();
            if (count > 0) continue; // Already migrated or has new images

            int order = 0;

            // Migrate Main Image
            if (product.getImageUrl() != null && !product.getImageUrl().isEmpty()) {
                productImageRepository.save(ProductImage.builder()
                        .productId(product.getId())
                        .url(product.getImageUrl())
                        .imageType(ProductImage.ImageType.MAIN)
                        .displayOrder(order++)
                        .build());
            }

            // Migrate Hover Image
            if (product.getHoverImageUrl() != null && !product.getHoverImageUrl().isEmpty()) {
                productImageRepository.save(ProductImage.builder()
                        .productId(product.getId())
                        .url(product.getHoverImageUrl())
                        .imageType(ProductImage.ImageType.HOVER)
                        .displayOrder(order++)
                        .build());
            }

            // Migrate Gallery Images
            if (product.getGalleryImages() != null && !product.getGalleryImages().isEmpty()) {
                try {
                    List<String> gallery = objectMapper.readValue(product.getGalleryImages(), new TypeReference<List<String>>() {});
                    for (String url : gallery) {
                        productImageRepository.save(ProductImage.builder()
                                .productId(product.getId())
                                .url(url)
                                .imageType(ProductImage.ImageType.GALLERY)
                                .displayOrder(order++)
                                .build());
                    }
                } catch (Exception e) {
                    System.err.println("Failed to migrate gallery for product " + product.getId() + ": " + e.getMessage());
                }
            }
        }
        
        System.out.println("Data migration completed.");
    }
}
