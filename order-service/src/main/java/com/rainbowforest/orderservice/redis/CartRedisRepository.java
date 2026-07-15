package com.rainbowforest.orderservice.redis;


public interface CartRedisRepository {

    public void addItemToCart(String key, Object item);
    public <T> java.util.List<T> getCart(String key, Class<T> type);
    public void deleteItemFromCart(String key, Object item);
    public void deleteCart(String key);
}
