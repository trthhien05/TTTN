package com.rainbowforest.productcatalogservice.entity;

import com.fasterxml.jackson.annotation.JsonBackReference;
import jakarta.persistence.*;
import java.util.List;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;

@Entity
@Table(name = "product_variants")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ProductVariant {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "product_id")
    @JsonBackReference
    private Product product;

    @Column(name = "sku", unique = true)
    @NotNull
    private String sku;

    @Column(name = "price")
    private BigDecimal price; // Optional: Override base product price

    @Column(name = "stock_level")
    private int stockLevel;

    @Column(name = "attributes", columnDefinition = "TEXT")
    private String attributes; // JSON: {"Color": "Gradient Black", "Switch Type": "Linear White Jade"}

    @Column(name = "display_name")
    private String displayName; // Human-readable: "Gradient Black / Linear White Jade Switch"

    @Column(name = "image_url")
    private String imageUrl;

    @Column(name = "is_default")
    private boolean isDefault = false; // Whether this is the default selected variant

    @Transient
    private List<com.rainbowforest.productcatalogservice.dto.ProductImageDto> images;
}
