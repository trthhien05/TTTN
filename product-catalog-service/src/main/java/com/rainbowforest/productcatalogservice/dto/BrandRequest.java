package com.rainbowforest.productcatalogservice.dto;

import lombok.Data;
import org.springframework.web.multipart.MultipartFile;

@Data
public class BrandRequest {
    private String name;
    private String description;
    private MultipartFile logo;
}
