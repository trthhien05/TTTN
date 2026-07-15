package com.rainbowforest.productcatalogservice.dto;

import com.rainbowforest.productcatalogservice.entity.ProductOption;
import com.rainbowforest.productcatalogservice.entity.ProductSpecification;
import com.rainbowforest.productcatalogservice.entity.ProductVariant;
import lombok.Builder;
import lombok.Data;
import java.math.BigDecimal;
import java.util.List;

/**
 * Comprehensive response DTO for the Product Detail Page.
 * Aggregates all information needed to render the page in a single API call,
 * avoiding N+1 queries on the frontend.
 */
@Data
@Builder
public class ProductDetailResponse {

    // ── Basic Info ─────────────────────────────────────────
    private Long id;
    private String productName;
    private String sku;
    private BigDecimal basePrice;        // Default/starting price
    private String description;          // Rich text / HTML description
    private String status;               // ACTIVE, INACTIVE, etc.
    private int stockLevel;

    // ── Images ─────────────────────────────────────────────
    private String mainImageUrl;         // Primary display image
    private String hoverImageUrl;        // Secondary image shown on hover
    private List<String> galleryImages;  // Parsed from JSON in Product.galleryImages
    private List<ProductImageDto> images; // Structured images (shared + variant-specific)
    private String videoUrl;

    // ── Variants & Options ─────────────────────────────────
    /**
     * Product options define the axes of variation (e.g., "Color", "Switch Type").
     * The frontend renders these as selectors (swatches, dropdowns, etc.).
     */
    private List<ProductOption> options;

    /**
     * All concrete purchasable variants. Each variant's `attributes` JSON maps
     * option names to the selected value (e.g., {"Color": "Gradient Black", "Switch Type": "Linear White Jade"}).
     */
    private List<ProductVariant> variants;

    // ── Specifications ─────────────────────────────────────
    /**
     * Structured key-value technical specifications, displayed in the Specs tab.
     * Example: [{specKey: "Layout", specValue: "75%"}, {specKey: "Connectivity", specValue: "Tri-mode"}]
     */
    private List<ProductSpecification> specifications;

    // ── Metadata ───────────────────────────────────────────
    private Long categoryId;
    private Long brandId;
}
