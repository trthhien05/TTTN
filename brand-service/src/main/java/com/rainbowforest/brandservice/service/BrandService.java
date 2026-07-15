package com.rainbowforest.brandservice.service;

import com.rainbowforest.brandservice.entity.Brand;
import org.springframework.web.multipart.MultipartFile;
import java.util.List;

public interface BrandService {
    List<Brand> getAllBrands();
    Brand getBrandById(Long id);
    Brand createBrand(String name, String description, MultipartFile logoFile, boolean isFeatured);
    Brand updateBrand(Long id, String name, String description, MultipartFile logoFile, boolean isFeatured);
    void softDeleteBrand(Long id);
    void bulkSoftDelete(List<Long> ids);
    void bulkUpdateStatus(List<Long> ids, String status);
}
