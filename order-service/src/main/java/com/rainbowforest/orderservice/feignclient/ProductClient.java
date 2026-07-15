package com.rainbowforest.orderservice.feignclient;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

import com.rainbowforest.orderservice.domain.Product;
import com.rainbowforest.orderservice.domain.VariantStockDto;

@FeignClient(name = "product-catalog-service")
public interface ProductClient {

    @GetMapping(value = "/products/{id}")
    public Product getProductById(@PathVariable(value = "id") Long productId);

    @GetMapping(value = "/products/variants/{id}")
    public VariantStockDto getVariantById(@PathVariable(value = "id") Long variantId);

}

