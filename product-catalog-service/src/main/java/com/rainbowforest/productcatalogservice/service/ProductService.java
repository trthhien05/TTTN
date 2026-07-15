package com.rainbowforest.productcatalogservice.service;

import java.util.List;
import java.util.Optional;

import com.rainbowforest.productcatalogservice.dto.ProductDetailResponse;
import com.rainbowforest.productcatalogservice.entity.Product;

public interface ProductService {
    public List<Product> getAllProduct();
    public List<Product> getAllProductByCategory(Long categoryId);
    public Product getProductById(Long id);
    public ProductDetailResponse getProductDetail(Long id);
    public Product addProduct(Product product);
    public Product updateProduct(Long id, Product product);
    public void deleteProduct(Long productId);
    public void softDeleteProduct(Long productId);
    public void restoreProduct(Long productId);
    public List<Product> getAllDeleted();
    public List<Product> searchProductsByName(String name);
    public List<com.rainbowforest.productcatalogservice.document.ProductIndex> searchProductsAdvanced(String query);
    public Optional<Product> getProductBySku(String sku);
    public void bulkSoftDelete(List<Long> ids);
    public void bulkRestore(List<Long> ids);
    public void bulkUpdateStatus(List<Long> ids, String status);
    public void reindexAll();
}
