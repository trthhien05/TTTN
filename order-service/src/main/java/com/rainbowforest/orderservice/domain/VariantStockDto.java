package com.rainbowforest.orderservice.domain;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

/**
 * Lightweight DTO used by order-service to receive variant info
 * (specifically stockLevel and attributes) from product-catalog-service
 * via Feign without pulling the full ProductVariant JPA entity.
 */
@JsonIgnoreProperties(ignoreUnknown = true)
public class VariantStockDto {

    private Long id;
    private String sku;
    private int stockLevel;
    private String attributes;
    private String displayName;
    private String imageUrl;

    public VariantStockDto() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getSku() { return sku; }
    public void setSku(String sku) { this.sku = sku; }

    public int getStockLevel() { return stockLevel; }
    public void setStockLevel(int stockLevel) { this.stockLevel = stockLevel; }

    public String getAttributes() { return attributes; }
    public void setAttributes(String attributes) { this.attributes = attributes; }

    public String getDisplayName() { return displayName; }
    public void setDisplayName(String displayName) { this.displayName = displayName; }

    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }
}
