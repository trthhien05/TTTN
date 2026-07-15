package com.rainbowforest.categoryservice.service;

import com.rainbowforest.categoryservice.entity.Category;
import org.springframework.web.multipart.MultipartFile;
import java.util.List;

public interface CategoryService {
    List<Category> getAllCategories();
    Category getCategoryById(Long id);
    Category createCategory(String name, Long parentId, int sortIndex, boolean showOnHome, MultipartFile iconFile, MultipartFile bannerFile, String seoTitle, String seoDescription);
    Category updateCategory(Long id, String name, Long parentId, int sortIndex, boolean showOnHome, MultipartFile iconFile, MultipartFile bannerFile, String seoTitle, String seoDescription);
    void softDeleteCategory(Long id);
    void bulkSoftDelete(List<Long> ids);
    void bulkUpdateStatus(List<Long> ids, String status);

    // Attributes
    List<com.rainbowforest.categoryservice.entity.CategoryAttribute> getAttributesByCategoryId(Long categoryId);
    com.rainbowforest.categoryservice.entity.CategoryAttribute saveAttribute(com.rainbowforest.categoryservice.entity.CategoryAttribute attribute);
    void deleteAttribute(Long attributeId);
}
