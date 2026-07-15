package com.rainbowforest.categoryservice.service;

import com.rainbowforest.categoryservice.entity.Category;
import com.rainbowforest.categoryservice.repository.CategoryRepository;
import com.rainbowforest.categoryservice.client.AuditClient;
import com.rainbowforest.categoryservice.dto.AuditLogDTO;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import java.util.List;
import java.util.Map;

@Service
@Transactional
public class CategoryServiceImpl implements CategoryService {

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private ImageService imageService;

    @Autowired
    private AuditClient auditClient;

    @Autowired
    private com.rainbowforest.categoryservice.repository.CategoryAttributeRepository categoryAttributeRepository;

    private void sendAuditLog(String action, String entityId, Object details) {
        try {
            AuditLogDTO log = AuditLogDTO.builder()
                .action(action)
                .serviceName("CATEGORY-SERVICE")
                .entityName("Category")
                .entityId(entityId)
                .actionBy("admin")
                .details(details)
                .build();
            auditClient.sendLog(log);
        } catch (Exception e) {
            System.err.println("Audit log failed: " + e.getMessage());
        }
    }

    @Override
    public List<Category> getAllCategories() {
        return categoryRepository.findAllByIsDeletedFalseOrderBySortIndexAsc();
    }

    @Override
    public Category getCategoryById(Long id) {
        if (id == null) {
            return null;
        }
        return categoryRepository.findById(id).orElse(null);
    }

    @Override
    public Category createCategory(String name, Long parentId, int sortIndex, boolean showOnHome, MultipartFile iconFile, MultipartFile bannerFile, String seoTitle, String seoDescription) {
        Category category = new Category();
        category.setName(name);
        category.setParentId(parentId);
        category.setSortIndex(sortIndex);
        category.setShowOnHome(showOnHome);
        category.setSeoTitle(seoTitle);
        category.setSeoDescription(seoDescription);

        try {
            if (iconFile != null && !iconFile.isEmpty()) {
                Map<String, Object> iconResult = imageService.uploadImage(iconFile, "categories/icon");
                category.setIconUrl((String) iconResult.get("url"));
            }
            if (bannerFile != null && !bannerFile.isEmpty()) {
                Map<String, Object> bannerResult = imageService.uploadImage(bannerFile, "categories/banner");
                category.setBannerUrl((String) bannerResult.get("url"));
            }
        } catch (Exception e) {
            System.err.println("Could not upload category images: " + e.getMessage());
        }

        Category saved = categoryRepository.save(category);
        sendAuditLog("CREATE", saved.getId().toString(), Map.of("name", name));
        return saved;
    }

    @Override
    public Category updateCategory(Long id, String name, Long parentId, int sortIndex, boolean showOnHome, MultipartFile iconFile, MultipartFile bannerFile, String seoTitle, String seoDescription) {
        Category category = getCategoryById(id);
        if (category != null) {
            category.setName(name);
            category.setParentId(parentId);
            category.setSortIndex(sortIndex);
            category.setShowOnHome(showOnHome);
            category.setSeoTitle(seoTitle);
            category.setSeoDescription(seoDescription);

            try {
                if (iconFile != null && !iconFile.isEmpty()) {
                    Map<String, Object> iconResult = imageService.uploadImage(iconFile, "categories/icon");
                    category.setIconUrl((String) iconResult.get("url"));
                }
                if (bannerFile != null && !bannerFile.isEmpty()) {
                    Map<String, Object> bannerResult = imageService.uploadImage(bannerFile, "categories/banner");
                    category.setBannerUrl((String) bannerResult.get("url"));
                }
            } catch (Exception e) {
                 System.err.println("Could not upload category images: " + e.getMessage());
            }

            Category saved = categoryRepository.save(category);
            sendAuditLog("UPDATE", id.toString(), Map.of("name", name));
            return saved;
        }
        return null;
    }

    @Override
    public void softDeleteCategory(Long id) {
        Category category = getCategoryById(id);
        if (category != null) {
            category.setDeleted(true);
            categoryRepository.save(category);
            sendAuditLog("DELETE", id.toString(), null);
        }
    }

    @Override
    public void bulkSoftDelete(List<Long> ids) {
        categoryRepository.bulkSoftDelete(ids);
        sendAuditLog("BULK_DELETE", "multiple", Map.of("ids", ids));
    }

    @Override
    public void bulkUpdateStatus(List<Long> ids, String status) {
        categoryRepository.bulkUpdateStatus(ids, status);
        sendAuditLog("BULK_STATUS", "multiple", Map.of("ids", ids, "status", status));
    }

    @Override
    public List<com.rainbowforest.categoryservice.entity.CategoryAttribute> getAttributesByCategoryId(Long categoryId) {
        return categoryAttributeRepository.findByCategoryId(categoryId);
    }

    @Override
    public com.rainbowforest.categoryservice.entity.CategoryAttribute saveAttribute(com.rainbowforest.categoryservice.entity.CategoryAttribute attribute) {
        if (attribute == null) {
            return null;
        }
        return categoryAttributeRepository.save(attribute);
    }

    @Override
    public void deleteAttribute(Long attributeId) {
        if (attributeId != null) {
            categoryAttributeRepository.deleteById(attributeId);
        }
    }
}
