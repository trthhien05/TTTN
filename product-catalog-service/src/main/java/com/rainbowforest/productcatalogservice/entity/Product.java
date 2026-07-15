package com.rainbowforest.productcatalogservice.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonManagedReference;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table (name = "products")
@EntityListeners(ProductEntityListener.class)
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Product {

    @Id
    @GeneratedValue (strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToMany(mappedBy = "product", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonManagedReference
    private List<ProductVariant> variants = new ArrayList<>();

    @Column (name = "product_name")
    @NotNull
    private String productName;

    @Column (name = "sku", unique = true)
    private String sku;

    @Column (name = "price")
    @NotNull
    private BigDecimal price;

    @Column (name = "cost_price")
    private BigDecimal costPrice;

    @Column (name = "discription", columnDefinition = "TEXT")
    private String discription;

    @Column(name = "category_id")
    private Long categoryId;

    @Column(name = "brand_id")
    private Long brandId;

    @Column (name = "stock_level")
    private int stockLevel;

    @Column (name = "min_stock_threshold")
    private int minStockThreshold = 10;

    @Column (name = "image_url")
    private String imageUrl;

    @Column (name = "hover_image_url")
    private String hoverImageUrl;

    @Column (name = "status")
    private String status = "ACTIVE";

    @Column (name = "is_deleted")
    private boolean isDeleted = false;

    @Column (name = "availability")
    @NotNull
    private int availability;

    @Column(name = "gallery_images", columnDefinition = "TEXT")
    private String galleryImages; // JSON array: ["url1","url2",...]

    @Column(name = "video_url")
    private String videoUrl;
}
