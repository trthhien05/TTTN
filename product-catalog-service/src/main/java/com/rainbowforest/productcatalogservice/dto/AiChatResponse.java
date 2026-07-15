package com.rainbowforest.productcatalogservice.dto;

import com.rainbowforest.productcatalogservice.entity.Product;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AiChatResponse {
    private String response;
    private String status;
    private List<Product> recommendedProducts;
}
