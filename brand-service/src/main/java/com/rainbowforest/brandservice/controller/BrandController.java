package com.rainbowforest.brandservice.controller;

import com.rainbowforest.brandservice.entity.Brand;
import com.rainbowforest.brandservice.service.BrandService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/v1/brands")
public class BrandController {

    @Autowired
    private BrandService brandService;

    @GetMapping
    public ResponseEntity<List<Brand>> getAllBrands() {
        return ResponseEntity.ok(brandService.getAllBrands());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Brand> getBrandById(@PathVariable Long id) {
        Brand brand = brandService.getBrandById(id);
        return brand != null ? ResponseEntity.ok(brand) : ResponseEntity.notFound().build();
    }

    @PostMapping
    public ResponseEntity<Brand> createBrand(
            @RequestParam("name") String name,
            @RequestParam(value = "description", required = false) String description,
            @RequestParam(value = "logo", required = false) MultipartFile logoFile,
            @RequestParam(value = "isFeatured", defaultValue = "false") boolean isFeatured) {
        return ResponseEntity.ok(brandService.createBrand(name, description, logoFile, isFeatured));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Brand> updateBrand(
            @PathVariable Long id,
            @RequestParam("name") String name,
            @RequestParam(value = "description", required = false) String description,
            @RequestParam(value = "logo", required = false) MultipartFile logoFile,
            @RequestParam(value = "isFeatured", defaultValue = "false") boolean isFeatured) {
        Brand updated = brandService.updateBrand(id, name, description, logoFile, isFeatured);
        return updated != null ? ResponseEntity.ok(updated) : ResponseEntity.notFound().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteBrand(@PathVariable Long id) {
        brandService.softDeleteBrand(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/bulk-delete")
    public ResponseEntity<Void> bulkDelete(@RequestBody List<Long> ids) {
        brandService.bulkSoftDelete(ids);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/bulk-status")
    public ResponseEntity<Void> bulkUpdateStatus(@RequestBody Map<String, Object> payload) {
        @SuppressWarnings("unchecked")
        List<Long> ids = (List<Long>) payload.get("ids");
        String status = (String) payload.get("status");
        brandService.bulkUpdateStatus(ids, status);
        return ResponseEntity.noContent().build();
    }
}
