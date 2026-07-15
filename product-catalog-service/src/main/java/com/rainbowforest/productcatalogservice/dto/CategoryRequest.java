package com.rainbowforest.productcatalogservice.dto;

import lombok.Data;
import org.springframework.web.multipart.MultipartFile;

@Data
public class CategoryRequest {
    private String name;
    private Long parentId;
    private Integer sortIndex;
    private Boolean showOnHome;
    private MultipartFile icon;
    private MultipartFile banner;
}
