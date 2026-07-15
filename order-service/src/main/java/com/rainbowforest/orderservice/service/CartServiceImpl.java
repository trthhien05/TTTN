package com.rainbowforest.orderservice.service;

import com.rainbowforest.orderservice.domain.Item;
import com.rainbowforest.orderservice.domain.Product;
import com.rainbowforest.orderservice.domain.VariantStockDto;
import com.rainbowforest.orderservice.feignclient.ProductClient;
import com.rainbowforest.orderservice.redis.CartRedisRepository;
import com.rainbowforest.orderservice.utilities.CartUtilities;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class CartServiceImpl implements CartService {

    @Autowired
    private ProductClient productClient;

    @Autowired
    private CartRedisRepository cartRedisRepository;

    // ── Original: add without variant (backward compat) ──────────────────────
    @Override
    public void addItemToCart(String cartId, Long productId, Integer quantity) {
        Product product = productClient.getProductById(productId);
        Item item = new Item(quantity, product, CartUtilities.getSubTotalForItem(product, quantity));
        cartRedisRepository.addItemToCart(cartId, item);
    }

    // ── New: add with variant info + stock check ──────────────────────────────
    @Override
    public void addItemToCartWithVariant(String cartId, Long productId, Integer quantity,
                                         Long variantId, String attributes) {
        // Stock check
        if (variantId != null) {
            try {
                VariantStockDto variant = productClient.getVariantById(variantId);
                if (variant != null && variant.getStockLevel() < quantity) {
                    throw new IllegalArgumentException(
                        "Chỉ còn " + variant.getStockLevel() + " sản phẩm trong kho."
                    );
                }
            } catch (feign.FeignException e) {
                // Variant not found or catalog-service unavailable — allow with warning
            }
        }
        Product product = productClient.getProductById(productId);
        // Use variant imageUrl if present
        if (variantId != null) {
            try {
                VariantStockDto variant = productClient.getVariantById(variantId);
                if (variant != null && variant.getImageUrl() != null && !variant.getImageUrl().isEmpty()) {
                    product.setImageUrl(variant.getImageUrl());
                }
            } catch (feign.FeignException ignored) {}
        }
        Item item = new Item(quantity, product, CartUtilities.getSubTotalForItem(product, quantity), variantId, attributes);
        cartRedisRepository.addItemToCart(cartId, item);
    }

    @Override
    public List<Object> getCart(String cartId) {
        return cartRedisRepository.getCart(cartId, Object.class);
    }

    @Override
    public void changeItemQuantity(String cartId, Long productId, Integer quantity) {
        List<Item> cart = cartRedisRepository.getCart(cartId, Item.class);
        for (Item item : cart) {
            if ((item.getProduct().getId()).equals(productId)) {
                cartRedisRepository.deleteItemFromCart(cartId, item);
                item.setQuantity(quantity);
                item.setSubTotal(CartUtilities.getSubTotalForItem(item.getProduct(), quantity));
                cartRedisRepository.addItemToCart(cartId, item);
            }
        }
    }

    // ── New: update quantity with stock check ─────────────────────────────────
    @Override
    public void changeItemQuantityWithStockCheck(String cartId, Long productId, Integer quantity, Long variantId) {
        if (variantId != null) {
            try {
                VariantStockDto variant = productClient.getVariantById(variantId);
                if (variant != null && variant.getStockLevel() < quantity) {
                    throw new IllegalArgumentException(
                        "Chỉ còn " + variant.getStockLevel() + " sản phẩm trong kho."
                    );
                }
            } catch (feign.FeignException e) {
                // Catalog unavailable — allow
            }
        }
        changeItemQuantity(cartId, productId, quantity);
    }

    @Override
    public void deleteItemFromCart(String cartId, Long productId) {
        List<Item> cart = cartRedisRepository.getCart(cartId, Item.class);
        for (Item item : cart) {
            if ((item.getProduct().getId()).equals(productId)) {
                cartRedisRepository.deleteItemFromCart(cartId, item);
            }
        }
    }

    @Override
    public boolean checkIfItemIsExist(String cartId, Long productId) {
        List<Item> cart = cartRedisRepository.getCart(cartId, Item.class);
        for (Item item : cart) {
            if ((item.getProduct().getId()).equals(productId)) {
                return true;
            }
        }
        return false;
    }

    @Override
    public List<Item> getAllItemsFromCart(String cartId) {
        return cartRedisRepository.getCart(cartId, Item.class);
    }

    @Override
    public void deleteCart(String cartId) {
        cartRedisRepository.deleteCart(cartId);
    }

    // ── Toggle isSelected for checkbox ────────────────────────────────────────
    @Override
    public void toggleItemSelection(String cartId, Long productId) {
        List<Item> cart = cartRedisRepository.getCart(cartId, Item.class);
        for (Item item : cart) {
            if ((item.getProduct().getId()).equals(productId)) {
                cartRedisRepository.deleteItemFromCart(cartId, item);
                item.setSelected(!item.isSelected());
                cartRedisRepository.addItemToCart(cartId, item);
                break;
            }
        }
    }
}
