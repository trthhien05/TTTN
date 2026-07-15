package com.rainbowforest.categoryservice.controller;

import com.rainbowforest.categoryservice.entity.Category;
import com.rainbowforest.categoryservice.service.CategoryService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/v1/categories")
public class CategoryController {

    @Autowired
    private CategoryService categoryService;

    @GetMapping
    public ResponseEntity<List<Category>> getAllCategories() {
        return ResponseEntity.ok(categoryService.getAllCategories());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Category> getCategoryById(@PathVariable Long id) {
        Category category = categoryService.getCategoryById(id);
        return category != null ? ResponseEntity.ok(category) : ResponseEntity.notFound().build();
    }

    @PostMapping
    public ResponseEntity<Category> createCategory(
            @RequestParam("name") String name,
            @RequestParam(value = "parentId", required = false) Long parentId,
            @RequestParam(value = "sortIndex", defaultValue = "0") int sortIndex,
            @RequestParam(value = "showOnHome", defaultValue = "false") boolean showOnHome,
            @RequestParam(value = "icon", required = false) MultipartFile iconFile,
            @RequestParam(value = "banner", required = false) MultipartFile bannerFile,
            @RequestParam(value = "seoTitle", required = false) String seoTitle,
            @RequestParam(value = "seoDescription", required = false) String seoDescription) {
        return ResponseEntity.ok(categoryService.createCategory(name, parentId, sortIndex, showOnHome, iconFile, bannerFile, seoTitle, seoDescription));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Category> updateCategory(
            @PathVariable Long id,
            @RequestParam("name") String name,
            @RequestParam(value = "parentId", required = false) Long parentId,
            @RequestParam(value = "sortIndex", defaultValue = "0") int sortIndex,
            @RequestParam(value = "showOnHome", defaultValue = "false") boolean showOnHome,
            @RequestParam(value = "icon", required = false) MultipartFile iconFile,
            @RequestParam(value = "banner", required = false) MultipartFile bannerFile,
            @RequestParam(value = "seoTitle", required = false) String seoTitle,
            @RequestParam(value = "seoDescription", required = false) String seoDescription) {
        Category updated = categoryService.updateCategory(id, name, parentId, sortIndex, showOnHome, iconFile, bannerFile, seoTitle, seoDescription);
        return updated != null ? ResponseEntity.ok(updated) : ResponseEntity.notFound().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCategory(@PathVariable Long id) {
        categoryService.softDeleteCategory(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/bulk-delete")
    public ResponseEntity<Void> bulkDelete(@RequestBody List<Long> ids) {
        categoryService.bulkSoftDelete(ids);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/bulk-status")
    public ResponseEntity<Void> bulkUpdateStatus(@RequestBody Map<String, Object> payload) {
        @SuppressWarnings("unchecked")
        List<Long> ids = (List<Long>) payload.get("ids");
        String status = (String) payload.get("status");
        categoryService.bulkUpdateStatus(ids, status);
        return ResponseEntity.noContent().build();
    }

    // --- Attributes ---
    @GetMapping("/{id}/attributes")
    public ResponseEntity<List<com.rainbowforest.categoryservice.entity.CategoryAttribute>> getAttributes(@PathVariable Long id) {
        return ResponseEntity.ok(categoryService.getAttributesByCategoryId(id));
    }

    @PostMapping("/{id}/attributes")
    public ResponseEntity<com.rainbowforest.categoryservice.entity.CategoryAttribute> addAttribute(
            @PathVariable Long id, 
            @RequestBody com.rainbowforest.categoryservice.entity.CategoryAttribute attribute) {
        attribute.setCategoryId(id);
        return ResponseEntity.ok(categoryService.saveAttribute(attribute));
    }

    @DeleteMapping("/attributes/{attrId}")
    public ResponseEntity<Void> deleteAttribute(@PathVariable Long attrId) {
        categoryService.deleteAttribute(attrId);
        return ResponseEntity.noContent().build();
    }
}
