package com.rainbowforest.productcatalogservice.entity;

import com.rainbowforest.productcatalogservice.document.ProductIndex;
import com.rainbowforest.productcatalogservice.elasticsearch.ProductSearchRepository;
import jakarta.persistence.PostPersist;
import jakarta.persistence.PostRemove;
import jakarta.persistence.PostUpdate;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Lazy;
import org.springframework.stereotype.Component;
import com.rainbowforest.productcatalogservice.document.ProductVariantIndex;
import java.util.stream.Collectors;

@Component
public class ProductEntityListener {

    private static ProductSearchRepository productSearchRepository;
    private static com.rainbowforest.productcatalogservice.service.RagService ragService;

    @Autowired
    public void setProductSearchRepository(@Lazy ProductSearchRepository productSearchRepository) {
        ProductEntityListener.productSearchRepository = productSearchRepository;
    }

    @Autowired
    public void setRagService(@Lazy com.rainbowforest.productcatalogservice.service.RagService ragService) {
        ProductEntityListener.ragService = ragService;
    }

    @PostPersist
    @PostUpdate
    public void onPostPersistOrUpdate(Product product) {
        try {
            float[] embedding = null;
            boolean needsRecompute = true;

            // Fetch existing document to check for changes and preserve vector
            java.util.Optional<ProductIndex> existingOpt = productSearchRepository.findById(product.getId().toString());
            if (existingOpt.isPresent()) {
                ProductIndex existing = existingOpt.get();
                if (existing.getProductName() != null && existing.getProductName().equals(product.getProductName()) &&
                    existing.getDescription() != null && existing.getDescription().equals(product.getDiscription())) {
                    embedding = existing.getEmbedding();
                    needsRecompute = false;
                }
            }

            ProductIndex productIndex = ProductIndex.builder()
                    .id(product.getId().toString())
                    .productName(product.getProductName())
                    .sku(product.getSku())
                    .price(product.getPrice())
                    .description(product.getDiscription())
                    .categoryId(product.getCategoryId())
                    .brandId(product.getBrandId())
                    .status(product.getStatus())
                    .isDeleted(product.isDeleted())
                    .imageUrl(product.getImageUrl())
                    .embedding(embedding)
                    .variants(product.getVariants() != null ? product.getVariants().stream()
                            .map(v -> ProductVariantIndex.builder()
                                    .sku(v.getSku())
                                    .price(v.getPrice())
                                    .stockLevel(v.getStockLevel())
                                    .attributes(v.getAttributes())
                                    .build())
                            .collect(Collectors.toList()) : null)
                    .build();

            productSearchRepository.save(productIndex);

            // Recompute embedding asynchronously if description/name changed
            if (needsRecompute) {
                String text = String.format("Product: %s. SKU: %s. Price: %.2f. Description: %s.",
                        product.getProductName(), product.getSku(), 
                        product.getPrice() != null ? product.getPrice().doubleValue() : 0.0, 
                        product.getDiscription());
                ragService.recomputeEmbeddingAsync(product.getId(), text);
            }
        } catch (Exception e) {
            System.err.println("Elasticsearch indexing failed: " + e.getMessage());
        }
    }

    @PostRemove
    public void onPostRemove(Product product) {
        try {
            productSearchRepository.deleteById(product.getId().toString());
        } catch (Exception e) {
            System.err.println("Elasticsearch deletion failed: " + e.getMessage());
        }
    }
}
