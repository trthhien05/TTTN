package com.rainbowforest.productcatalogservice.controller;

import com.rainbowforest.productcatalogservice.dto.ProductDetailResponse;
import com.rainbowforest.productcatalogservice.entity.Product;
import com.rainbowforest.productcatalogservice.entity.ProductVariant;
import com.rainbowforest.productcatalogservice.repository.ProductVariantRepository;

import com.rainbowforest.productcatalogservice.http.header.HeaderGenerator;
import com.rainbowforest.productcatalogservice.service.ProductService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
public class ProductController {

    @Autowired
    private ProductService productService;
    
    @Autowired
    private HeaderGenerator headerGenerator;

    @Autowired
    private ProductVariantRepository productVariantRepository;

    @GetMapping (value = "/products")
    public ResponseEntity<List<Product>> getAllProducts(){
        List<Product> products =  productService.getAllProduct();
        if(!products.isEmpty()) {
        	return new ResponseEntity<List<Product>>(
        			products,
        			headerGenerator.getHeadersForSuccessGetMethod(),
        			HttpStatus.OK);
        }
        return new ResponseEntity<List<Product>>(
        		products,
        		headerGenerator.getHeadersForSuccessGetMethod(),
        		HttpStatus.OK);       
    }

    @GetMapping(value = "/products", params = "categoryId")
    public ResponseEntity<List<Product>> getAllProductByCategory(@RequestParam("categoryId") Long categoryId){
        List<Product> products = productService.getAllProductByCategory(categoryId);
        return new ResponseEntity<List<Product>>(
                products,
                headerGenerator.getHeadersForSuccessGetMethod(),
                HttpStatus.OK);
    }

    @GetMapping (value = "/products/{id}")
    public ResponseEntity<Product> getOneProductById(@PathVariable ("id") long id){
        Product product =  productService.getProductById(id);
        if(product != null) {
        	return new ResponseEntity<Product>(
        			product,
        			headerGenerator.getHeadersForSuccessGetMethod(),
        			HttpStatus.OK);
        }
        return new ResponseEntity<Product>(
        		headerGenerator.getHeadersForError(),
        		HttpStatus.NOT_FOUND);
    }

    /**
     * Product Detail Page endpoint.
     * Returns a comprehensive aggregated response including the product's
     * variants, options (Color, Switch Type), specifications, and gallery images.
     * Designed to power the frontend PDP with a single API call.
     */
    @GetMapping(value = "/products/{id}/details")
    public ResponseEntity<ProductDetailResponse> getProductDetail(@PathVariable("id") long id) {
        ProductDetailResponse detail = productService.getProductDetail(id);
        if (detail != null) {
            return new ResponseEntity<>(
                    detail,
                    headerGenerator.getHeadersForSuccessGetMethod(),
                    HttpStatus.OK);
        }
        return new ResponseEntity<>(
                headerGenerator.getHeadersForError(),
                HttpStatus.NOT_FOUND);
    }

    @GetMapping (value = "/products", params = "name")
    public ResponseEntity<List<Product>> getAllProductsByName(@RequestParam ("name") String name){
        List<Product> products =  productService.searchProductsByName(name);
        return new ResponseEntity<List<Product>>(
                products,
                headerGenerator.getHeadersForSuccessGetMethod(),
                HttpStatus.OK);
    }

    @GetMapping(value = "/products/search", params = "query")
    public ResponseEntity<List<com.rainbowforest.productcatalogservice.document.ProductIndex>> search(@RequestParam("query") String query) {
        List<com.rainbowforest.productcatalogservice.document.ProductIndex> products = productService.searchProductsAdvanced(query);
        return new ResponseEntity<>(
                products,
                headerGenerator.getHeadersForSuccessGetMethod(),
                HttpStatus.OK);
    }
    @PostMapping("/products/bulk-delete")
    public ResponseEntity<Void> bulkDelete(@RequestBody List<Long> ids) {
        productService.bulkSoftDelete(ids);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/products/bulk-status")
    public ResponseEntity<Void> bulkUpdateStatus(@RequestBody Map<String, Object> payload) {
        @SuppressWarnings("unchecked")
        List<Long> ids = (List<Long>) payload.get("ids");
        String status = (String) payload.get("status");
        productService.bulkUpdateStatus(ids, status);
        return ResponseEntity.noContent().build();
    }

    /**
     * GET /products/variants/{id} — used by order-service to check stock before adding to cart.
     * Returns the variant with its stockLevel and attributes.
     */
    @GetMapping("/products/variants/{id}")
    public ResponseEntity<ProductVariant> getVariantById(@PathVariable("id") Long id) {
        return productVariantRepository.findById(id)
                .map(v -> new ResponseEntity<>(v, headerGenerator.getHeadersForSuccessGetMethod(), HttpStatus.OK))
                .orElse(new ResponseEntity<>(headerGenerator.getHeadersForError(), HttpStatus.NOT_FOUND));
    }

    @GetMapping("/products/sku/{sku}")
    public ResponseEntity<Product> getProductBySku(@PathVariable("sku") String sku) {
        return productService.getProductBySku(sku)
                .map(p -> new ResponseEntity<>(p, headerGenerator.getHeadersForSuccessGetMethod(), HttpStatus.OK))
                .orElse(new ResponseEntity<>(headerGenerator.getHeadersForError(), HttpStatus.NOT_FOUND));
    }
}
