package com.rainbowforest.orderservice.redis;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Repository;

import java.util.ArrayList;
import java.util.List;
import java.util.Set;

@Repository
public class CartRedisRepositoryImpl implements CartRedisRepository {

    @Autowired
    private RedisTemplate<String, Object> redisTemplate;

    private final ObjectMapper objectMapper = new ObjectMapper();

    @Override
    public void addItemToCart(String key, Object item) {
        if (key == null) return;
        try {
            String jsonObject = objectMapper.writeValueAsString(item);
            redisTemplate.opsForSet().add(key, jsonObject);
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    @Override
    public <T> List<T> getCart(String key, Class<T> type) {
        List<T> cart = new ArrayList<>();
        if (key == null) return cart;
        Set<Object> members = redisTemplate.opsForSet().members(key);
        if (members == null) return cart;
        for (Object member : members) {
            try {
                T item = objectMapper.readValue(member.toString(), type);
                cart.add(item);
            } catch (Exception e) {
                e.printStackTrace();
            }
        }
        return cart;
    }

    @Override
    public void deleteItemFromCart(String key, Object item) {
        if (key == null) return;
        try {
            String jsonObject = objectMapper.writeValueAsString(item);
            redisTemplate.opsForSet().remove(key, jsonObject);
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    @Override
    public void deleteCart(String key) {
        if (key != null) {
            redisTemplate.delete(key);
        }
    }
}
