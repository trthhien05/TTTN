package com.rainbowforest.productcatalogservice.dto;

import com.rainbowforest.productcatalogservice.entity.ProductImage;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProductImageDto {
    private Long id;
    private String url;
    private ProductImage.ImageType imageType;
    private Long variantId;
    private int displayOrder;
}
