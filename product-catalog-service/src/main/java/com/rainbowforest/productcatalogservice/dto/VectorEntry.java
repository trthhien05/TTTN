package com.rainbowforest.productcatalogservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class VectorEntry {
    private Long productId;
    private String productName;
    private double price;
    private String sku;
    private String description;
    private float[] embedding;
}
