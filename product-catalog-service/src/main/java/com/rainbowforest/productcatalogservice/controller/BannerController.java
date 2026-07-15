package com.rainbowforest.productcatalogservice.controller;

import com.rainbowforest.productcatalogservice.entity.Banner;
import com.rainbowforest.productcatalogservice.service.BannerService;
import com.rainbowforest.productcatalogservice.service.ImageService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/banners")
public class BannerController {

    @Autowired
    private BannerService bannerService;

    @Autowired
    private ImageService imageService;

    // GET /api/banners
    @GetMapping
    public ResponseEntity<List<Banner>> getAllBanners(@RequestParam(required = false, defaultValue = "false") boolean activeOnly) {
        List<Banner> banners;
        if (activeOnly) {
            banners = bannerService.getActiveBanners();
        } else {
            banners = bannerService.getAllBanners();
        }
        return ResponseEntity.ok(banners);
    }

    // GET /api/banners/{id}
    @GetMapping("/{id}")
    public ResponseEntity<Banner> getBannerById(@PathVariable Long id) {
        Banner banner = bannerService.getBannerById(id);
        if (banner != null) {
            return ResponseEntity.ok(banner);
        }
        return ResponseEntity.notFound().build();
    }

    // POST /api/banners
    @PostMapping
    public ResponseEntity<Banner> createBanner(@RequestBody Banner banner) {
        Banner createdBanner = bannerService.createBanner(banner);
        return new ResponseEntity<>(createdBanner, HttpStatus.CREATED);
    }

    // PUT /api/banners/{id}
    @PutMapping("/{id}")
    public ResponseEntity<Banner> updateBanner(@PathVariable Long id, @RequestBody Banner banner) {
        Banner updatedBanner = bannerService.updateBanner(id, banner);
        if (updatedBanner != null) {
            return ResponseEntity.ok(updatedBanner);
        }
        return ResponseEntity.notFound().build();
    }

    // DELETE /api/banners/{id}
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteBanner(@PathVariable Long id) {
        bannerService.deleteBanner(id);
        return ResponseEntity.noContent().build();
    }

    // POST /api/banners/upload-image
    @PostMapping("/upload-image")
    public ResponseEntity<?> uploadBannerImage(@RequestParam("file") MultipartFile file) {
        try {
            Map<?, ?> result = imageService.uploadImage(file, "banners");
            return ResponseEntity.ok(result.get("url"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Failed to upload image");
        }
    }
}
