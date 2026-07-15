package com.rainbowforest.productcatalogservice.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.rainbowforest.productcatalogservice.dto.ProductDetailResponse;
import com.rainbowforest.productcatalogservice.entity.Product;
import com.rainbowforest.productcatalogservice.repository.ProductOptionRepository;
import com.rainbowforest.productcatalogservice.repository.ProductRepository;
import com.rainbowforest.productcatalogservice.repository.ProductSpecificationRepository;
import com.rainbowforest.productcatalogservice.repository.ProductVariantRepository;
import com.rainbowforest.productcatalogservice.client.AuditClient;
import com.rainbowforest.productcatalogservice.dto.AuditLogDTO;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;
import com.rainbowforest.productcatalogservice.document.ProductIndex;
import com.rainbowforest.productcatalogservice.document.ProductVariantIndex;

@Service
@Transactional
public class ProductServiceImpl implements ProductService {

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private ProductVariantRepository productVariantRepository;

    @Autowired
    private ProductOptionRepository productOptionRepository;

    @Autowired
    private ProductSpecificationRepository productSpecificationRepository;

    @Autowired
    private AuditClient auditClient;

    @Autowired
    private com.rainbowforest.productcatalogservice.elasticsearch.ProductSearchRepository productSearchRepository;

    @Autowired
    private com.rainbowforest.productcatalogservice.repository.ProductPriceHistoryRepository productPriceHistoryRepository;
    
    @Autowired
    private com.rainbowforest.productcatalogservice.repository.ProductImageRepository productImageRepository;

    private final ObjectMapper objectMapper = new ObjectMapper();

    private void sendAuditLog(String action, String entityId, Object details) {
        try {
            AuditLogDTO log = AuditLogDTO.builder()
                .action(action)
                .serviceName("PRODUCT-SERVICE")
                .entityName("Product")
                .entityId(entityId)
                .actionBy("admin")
                .details(details)
                .build();
            auditClient.sendLog(log);
        } catch (Exception e) {
            System.err.println("Audit log failed: " + e.getMessage());
        }
    }

    @Override
    public List<Product> getAllProduct() {
        return productRepository.findAllActive();
    }

    @Override
    public List<Product> getAllProductByCategory(Long categoryId) {
        return productRepository.findAllByCategoryIdAndIsDeletedFalse(categoryId);
    }

    @Override
    public Product getProductById(Long id) {
        return productRepository.findById(id).orElse(null);
    }

    @Override
    public ProductDetailResponse getProductDetail(Long id) {
        Product product = productRepository.findById(id).orElse(null);
        if (product == null) return null;

        // Parse galleryImages JSON array
        List<String> gallery = Collections.emptyList();
        if (product.getGalleryImages() != null && !product.getGalleryImages().isBlank()) {
            try {
                gallery = objectMapper.readValue(product.getGalleryImages(), new TypeReference<List<String>>() {});
            } catch (Exception ignored) {}
        }

        // Fetch structured images
        List<com.rainbowforest.productcatalogservice.entity.ProductImage> productImages = productImageRepository.findByProductIdOrderByDisplayOrderAsc(id);
        List<com.rainbowforest.productcatalogservice.dto.ProductImageDto> imageDtos = productImages.stream()
                .map(img -> com.rainbowforest.productcatalogservice.dto.ProductImageDto.builder()
                        .id(img.getId())
                        .url(img.getUrl())
                        .imageType(img.getImageType())
                        .variantId(img.getVariantId())
                        .displayOrder(img.getDisplayOrder())
                        .build())
                .collect(Collectors.toList());

        List<com.rainbowforest.productcatalogservice.entity.ProductVariant> variants = productVariantRepository.findByProductId(id);
        // Map images to variants
        variants.forEach(variant -> {
            List<com.rainbowforest.productcatalogservice.dto.ProductImageDto> variantImages = imageDtos.stream()
                    .filter(img -> variant.getId().equals(img.getVariantId()))
                    .collect(Collectors.toList());
            variant.setImages(variantImages);
        });

        return ProductDetailResponse.builder()
                .id(product.getId())
                .productName(product.getProductName())
                .sku(product.getSku())
                .basePrice(product.getPrice())
                .description(product.getDiscription())
                .status(product.getStatus())
                .stockLevel(product.getStockLevel())
                .mainImageUrl(product.getImageUrl())
                .hoverImageUrl(product.getHoverImageUrl())
                .galleryImages(gallery)
                .images(imageDtos)
                .videoUrl(product.getVideoUrl())
                .categoryId(product.getCategoryId())
                .brandId(product.getBrandId())
                .options(productOptionRepository.findByProductIdOrderByPositionAsc(id))
                .variants(variants)
                .specifications(productSpecificationRepository.findByProductIdOrderByPositionAsc(id))
                .build();
    }

    @Override
    public Product addProduct(Product product) {
        if (product.getVariants() != null) {
            product.getVariants().forEach(v -> v.setProduct(product));
        }
    	if (product.getAvailability() <= 0 && product.getStockLevel() > 0) {
    		product.setAvailability(product.getStockLevel());
    	}
        Product saved = productRepository.save(product);
        sendAuditLog("CREATE", saved.getId().toString(), Map.of("name", product.getProductName()));
        return saved;
    }

    @Override
    public Product updateProduct(Long id, Product productData) {
        Product existingProduct = getProductById(id);
        if (existingProduct != null) {
            existingProduct.setProductName(productData.getProductName());
            existingProduct.setSku(productData.getSku());
            
            if (productData.getPrice() != null && existingProduct.getPrice() != null && 
                existingProduct.getPrice().compareTo(productData.getPrice()) != 0) {
                com.rainbowforest.productcatalogservice.entity.ProductPriceHistory history = new com.rainbowforest.productcatalogservice.entity.ProductPriceHistory();
                history.setOldPrice(existingProduct.getPrice());
                history.setNewPrice(productData.getPrice());
                history.setChangedBy("admin");
                history.setReason("Product price update");
                productPriceHistoryRepository.save(history);
            }
            existingProduct.setPrice(productData.getPrice());
            existingProduct.setCostPrice(productData.getCostPrice());
            existingProduct.setDiscription(productData.getDiscription());
            existingProduct.setHoverImageUrl(productData.getHoverImageUrl());
            existingProduct.setGalleryImages(productData.getGalleryImages());
            existingProduct.setVideoUrl(productData.getVideoUrl());
            existingProduct.setCategoryId(productData.getCategoryId());
            existingProduct.setBrandId(productData.getBrandId());
            existingProduct.setStockLevel(productData.getStockLevel());
            existingProduct.setMinStockThreshold(productData.getMinStockThreshold());
            existingProduct.setImageUrl(productData.getImageUrl());
            existingProduct.setStatus(productData.getStatus());
            existingProduct.setAvailability(productData.getAvailability());
            
            // Update variants using Hibernate Cascade (Fix Chuẩn)
            if (productData.getVariants() != null) {
                // Clear existing variants - Hibernate with orphanRemoval=true will handle deletions
                existingProduct.getVariants().clear();
                
                // Add new/updated variants to the managed collection
                productData.getVariants().forEach(v -> {
                    v.setProduct(existingProduct);
                    existingProduct.getVariants().add(v);
                });
            }

            Product saved = productRepository.save(existingProduct);
            
            java.util.Map<String, Object> details = new java.util.HashMap<>();
            details.put("name", productData.getProductName());
            sendAuditLog("UPDATE", id.toString(), details);
            
            return saved;
        }
        return null;
    }

    @Override
    public void deleteProduct(Long productId) {
        productRepository.deleteById(productId);
    }

    @Override
    public void softDeleteProduct(Long productId) {
        Product product = getProductById(productId);
        if (product != null) {
            product.setDeleted(true);
            productRepository.save(product);
            sendAuditLog("DELETE", productId.toString(), null);
        }
    }

    @Override
    public void restoreProduct(Long productId) {
        Product product = getProductById(productId);
        if (product != null) {
            product.setDeleted(false);
            productRepository.save(product);
            sendAuditLog("RESTORE", productId.toString(), null);
        }
    }

    @Override
    public List<Product> getAllDeleted() {
        return productRepository.findAllDeleted();
    }

    @Override
    public void bulkSoftDelete(List<Long> ids) {
        productRepository.bulkSoftDelete(ids);
        sendAuditLog("BULK_DELETE", "multiple", Map.of("ids", ids));
    }

    @Override
    public void bulkRestore(List<Long> ids) {
        productRepository.bulkRestore(ids);
        sendAuditLog("BULK_RESTORE", "multiple", Map.of("ids", ids));
    }

    @Override
    public void bulkUpdateStatus(List<Long> ids, String status) {
        productRepository.bulkUpdateStatus(ids, status);
        sendAuditLog("BULK_STATUS", "multiple", Map.of("ids", ids, "status", status));
    }

    @Override
    public List<Product> searchProductsByName(String name) {
        return productRepository.findByProductNameContainingIgnoreCaseAndIsDeletedFalse(name);
    }

    @Override
    public Optional<Product> getProductBySku(String sku) {
        return productRepository.findBySku(sku);
    }

    @Override
    public List<com.rainbowforest.productcatalogservice.document.ProductIndex> searchProductsAdvanced(String query) {
        return productSearchRepository.findByProductNameContainingIgnoreCaseOrDescriptionContainingIgnoreCase(query, query);
    }

    @Override
    public void reindexAll() {
        productSearchRepository.deleteAll();
        List<Product> products = productRepository.findAll();
        List<ProductIndex> indices = products.stream()
                .map(p -> ProductIndex.builder()
                        .id(p.getId().toString())
                        .productName(p.getProductName())
                        .sku(p.getSku())
                        .price(p.getPrice())
                        .description(p.getDiscription())
                        .categoryId(p.getCategoryId())
                        .brandId(p.getBrandId())
                        .status(p.getStatus())
                        .isDeleted(p.isDeleted())
                        .imageUrl(p.getImageUrl())
                        .variants(p.getVariants() != null ? p.getVariants().stream()
                                .map(v -> ProductVariantIndex.builder()
                                        .sku(v.getSku())
                                        .price(v.getPrice())
                                        .stockLevel(v.getStockLevel())
                                        .attributes(v.getAttributes())
                                        .build())
                                .collect(Collectors.toList()) : null)
                        .build())
                .collect(Collectors.toList());
        productSearchRepository.saveAll(indices);
    }
}
