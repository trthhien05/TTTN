package com.rainbowforest.orderservice.service;

import java.util.List;

import com.rainbowforest.orderservice.domain.Item;

public interface CartService {

    public void addItemToCart(String cartId, Long productId, Integer quantity);
    public void addItemToCartWithVariant(String cartId, Long productId, Integer quantity, Long variantId, String attributes);
    public List<Object> getCart(String cartId);
    public void changeItemQuantity(String cartId, Long productId, Integer quantity);
    public void changeItemQuantityWithStockCheck(String cartId, Long productId, Integer quantity, Long variantId);
    public void deleteItemFromCart(String cartId, Long productId);
    public boolean checkIfItemIsExist(String cartId, Long productId);
    public List<Item> getAllItemsFromCart(String cartId);
    public void deleteCart(String cartId);
    public void toggleItemSelection(String cartId, Long productId);
}
