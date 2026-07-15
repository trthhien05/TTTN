package com.rainbowforest.productcatalogservice.controller;

import com.rainbowforest.productcatalogservice.entity.Product;
import com.rainbowforest.productcatalogservice.entity.ProductSpecification;
import com.rainbowforest.productcatalogservice.repository.ProductSpecificationRepository;
import com.rainbowforest.productcatalogservice.http.header.HeaderGenerator;
import com.rainbowforest.productcatalogservice.service.ImageService;
import com.rainbowforest.productcatalogservice.service.ProductService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import jakarta.servlet.http.HttpServletRequest;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/admin")
public class AdminProductController {

    @Autowired
    private ProductService productService;
    
    @Autowired
    private ImageService imageService;

    @Autowired
    private com.rainbowforest.productcatalogservice.repository.ProductImageRepository productImageRepository;

    @Autowired
    private com.rainbowforest.productcatalogservice.repository.ProductRepository productRepository;

    @Autowired
    private ProductSpecificationRepository productSpecificationRepository;

    @Autowired
    private HeaderGenerator headerGenerator;

    @GetMapping(value = "/products")
    public ResponseEntity<List<Product>> getAllProducts() {
        List<Product> products = productService.getAllProduct();
        return new ResponseEntity<>(products, headerGenerator.getHeadersForSuccessGetMethod(), HttpStatus.OK);
    }

    @GetMapping(value = "/products/deleted")
    public ResponseEntity<List<Product>> getDeletedProducts() {
        List<Product> products = productService.getAllDeleted();
        return new ResponseEntity<>(products, headerGenerator.getHeadersForSuccessGetMethod(), HttpStatus.OK);
    }

    @PostMapping(value = "/products")
    public ResponseEntity<Product> addProduct(@RequestBody Product product, HttpServletRequest request){
    	if(product != null) {
    		try {
    			productService.addProduct(product);
    	        return new ResponseEntity<Product>(
    	        		product,
    	        		headerGenerator.getHeadersForSuccessPostMethod(request, product.getId()),
    	        		HttpStatus.CREATED);
    		}catch (Exception e) {
				e.printStackTrace();
				return new ResponseEntity<Product>(
						headerGenerator.getHeadersForError(),
						HttpStatus.INTERNAL_SERVER_ERROR);
			}
    	}
    	return new ResponseEntity<Product>(
    			headerGenerator.getHeadersForError(),
    			HttpStatus.BAD_REQUEST);       
    }

    @PostMapping(value = "/products/bulk")
    public ResponseEntity<List<Product>> addProducts(@RequestBody List<Product> products) {
        try {
            List<Product> savedProducts = products.stream()
                .map(productService::addProduct)
                .toList();
            return new ResponseEntity<>(savedProducts, headerGenerator.getHeadersForSuccessGetMethod(), HttpStatus.CREATED);
        } catch (Exception e) {
            e.printStackTrace();
            return new ResponseEntity<>(headerGenerator.getHeadersForError(), HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @PutMapping(value = "/products/{id}")
    public ResponseEntity<Product> updateProduct(@PathVariable("id") Long id, @RequestBody Product product) {
        Product updatedProduct = productService.updateProduct(id, product);
        if (updatedProduct != null) {
            return new ResponseEntity<>(updatedProduct, headerGenerator.getHeadersForSuccessGetMethod(), HttpStatus.OK);
        }
        return new ResponseEntity<>(headerGenerator.getHeadersForError(), HttpStatus.NOT_FOUND);
    }
    
    @DeleteMapping(value = "/products/{id}")
    public ResponseEntity<Void> deleteProduct(@PathVariable("id") Long id){
    	Product product = productService.getProductById(id);
    	if(product != null) {
    		try {
    			productService.softDeleteProduct(id);
    	        return new ResponseEntity<Void>(
    	        		headerGenerator.getHeadersForSuccessGetMethod(),
    	        		HttpStatus.OK);
    		}catch (Exception e) {
				e.printStackTrace();
    	        return new ResponseEntity<Void>(
    	        		headerGenerator.getHeadersForError(),
    	        		HttpStatus.INTERNAL_SERVER_ERROR);
			}
    	}
    	return new ResponseEntity<Void>(headerGenerator.getHeadersForError(), HttpStatus.NOT_FOUND);      
    }

    @PostMapping("/products/upload-image")
    public ResponseEntity<?> uploadProductImage(@RequestParam("file") MultipartFile file) {
        try {
            Map<?, ?> result = imageService.uploadImage(file, "products");
            return ResponseEntity.ok(result.get("url"));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Failed to upload image: " + e.getMessage());
        }
    }

    @PostMapping("/products/upload-images")
    public ResponseEntity<?> uploadProductImages(@RequestParam("files") List<MultipartFile> files) {
        try {
            List<String> urls = files.stream()
                .map(file -> {
                    try {
                        Map<?, ?> result = imageService.uploadImage(file, "products");
                        return (String) result.get("url");
                    } catch (Exception e) {
                        throw new RuntimeException("Failed to upload: " + file.getOriginalFilename(), e);
                    }
                })
                .toList();
            return ResponseEntity.ok(urls);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Failed to upload images: " + e.getMessage());
        }
    }

    @PostMapping("/products/reindex")
    public ResponseEntity<String> reindex() {
        productService.reindexAll();
        return ResponseEntity.ok("Reindexing triggered successfully");
    }

    @PostMapping("/products/{id}/restore")
    public ResponseEntity<Void> restoreProduct(@PathVariable("id") Long id) {
        productService.restoreProduct(id);
        return new ResponseEntity<>(headerGenerator.getHeadersForSuccessGetMethod(), HttpStatus.OK);
    }

    @PostMapping("/products/bulk-delete")
    public ResponseEntity<Void> bulkDelete(@RequestBody List<Long> ids) {
        productService.bulkSoftDelete(ids);
        return new ResponseEntity<>(headerGenerator.getHeadersForSuccessGetMethod(), HttpStatus.OK);
    }

    @PostMapping("/products/bulk-restore")
    public ResponseEntity<Void> bulkRestore(@RequestBody List<Long> ids) {
        productService.bulkRestore(ids);
        return new ResponseEntity<>(headerGenerator.getHeadersForSuccessGetMethod(), HttpStatus.OK);
    }

    @PostMapping("/products/bulk-status")
    @SuppressWarnings("unchecked")
    public ResponseEntity<Void> bulkStatus(@RequestBody Map<String, Object> payload) {
        List<Long> ids = (List<Long>) payload.get("ids");
        String status = (String) payload.get("status");
        productService.bulkUpdateStatus(ids, status);
        return new ResponseEntity<>(headerGenerator.getHeadersForSuccessGetMethod(), HttpStatus.OK);
    }

    // ── Product Images ─────────────────────────────────────
    @GetMapping("/products/{id}/images")
    public ResponseEntity<List<com.rainbowforest.productcatalogservice.entity.ProductImage>> getProductImages(@PathVariable Long id) {
        return ResponseEntity.ok(productImageRepository.findByProductIdOrderByDisplayOrderAsc(id));
    }

    @PostMapping("/products/{id}/images")
    public ResponseEntity<com.rainbowforest.productcatalogservice.entity.ProductImage> addProductImage(
            @PathVariable Long id,
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "variantId", required = false) Long variantId,
            @RequestParam("imageType") com.rainbowforest.productcatalogservice.entity.ProductImage.ImageType imageType,
            @RequestParam(value = "displayOrder", defaultValue = "0") int displayOrder) {
        try {
            Map<?, ?> result = imageService.uploadImage(file, "products");
            String url = (String) result.get("url");
            
            com.rainbowforest.productcatalogservice.entity.ProductImage image = com.rainbowforest.productcatalogservice.entity.ProductImage.builder()
                    .productId(id)
                    .variantId(variantId)
                    .url(url)
                    .imageType(imageType)
                    .displayOrder(displayOrder)
                    .build();
            
            com.rainbowforest.productcatalogservice.entity.ProductImage savedImage = productImageRepository.save(image);
            
            // Way 1 (Standard Fix) - Sync main/hover image fields in Product entity
            if (variantId == null) {
                productRepository.findById(id).ifPresent(p -> {
                    if (imageType == com.rainbowforest.productcatalogservice.entity.ProductImage.ImageType.MAIN) {
                        p.setImageUrl(url);
                    } else if (imageType == com.rainbowforest.productcatalogservice.entity.ProductImage.ImageType.HOVER) {
                        p.setHoverImageUrl(url);
                    }
                    productRepository.save(p);
                });
            }
            
            return ResponseEntity.ok(savedImage);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @DeleteMapping("/products/{productId}/images/{imageId}")
    public ResponseEntity<Void> deleteProductImage(@PathVariable Long productId, @PathVariable Long imageId) {
        productImageRepository.findById(imageId).ifPresent(image -> {
            String url = image.getUrl();
            productRepository.findById(productId).ifPresent(product -> {
                boolean changed = false;
                if (url.equals(product.getImageUrl())) {
                    product.setImageUrl(null);
                    changed = true;
                }
                if (url.equals(product.getHoverImageUrl())) {
                    product.setHoverImageUrl(null);
                    changed = true;
                }
                if (changed) {
                    productRepository.save(product);
                }
            });
            productImageRepository.delete(image);
        });
        return ResponseEntity.ok().build();
    }

    @PutMapping("/products/{id}/images/reorder")
    public ResponseEntity<Void> reorderImages(@PathVariable Long id, @RequestBody List<Long> imageIds) {
        for (int i = 0; i < imageIds.size(); i++) {
            final int displayOrder = i;
            Long imageId = imageIds.get(i);
            productImageRepository.findById(imageId).ifPresent(img -> {
                img.setDisplayOrder(displayOrder);
                productImageRepository.save(img);
            });
        }
        return ResponseEntity.ok().build();
    }

    // ── Product Specifications ─────────────────────────────
    @GetMapping("/products/{id}/specifications")
    public ResponseEntity<List<ProductSpecification>> getProductSpecifications(@PathVariable Long id) {
        return ResponseEntity.ok(productSpecificationRepository.findByProductIdOrderByPositionAsc(id));
    }

    @PostMapping("/products/{id}/specifications")
    @Transactional
    public ResponseEntity<List<ProductSpecification>> updateProductSpecifications(
            @PathVariable Long id, 
            @RequestBody List<ProductSpecification> specs) {
        productSpecificationRepository.deleteByProductId(id);
        if (specs != null) {
            for (int i = 0; i < specs.size(); i++) {
                ProductSpecification spec = specs.get(i);
                spec.setProductId(id);
                spec.setPosition(i);
            }
            List<ProductSpecification> savedSpecs = productSpecificationRepository.saveAll(specs);
            return ResponseEntity.ok(savedSpecs);
        }
        return ResponseEntity.ok(java.util.Collections.emptyList());
    }
}
