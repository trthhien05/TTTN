package com.rainbowforest.campaignservice.service;

import com.rainbowforest.campaignservice.entity.FlashSaleItem;
import com.rainbowforest.campaignservice.repository.FlashSaleItemRepository;
import com.rainbowforest.campaignservice.repository.FlashSaleRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class FlashSaleService {

    @Autowired
    private FlashSaleRepository flashSaleRepository;

    @Autowired
    private FlashSaleItemRepository flashSaleItemRepository;

    @Autowired
    private StringRedisTemplate redisTemplate;

    private static final String REDIS_PREFIX = "flash_sale:stock:";

    public List<FlashSaleItem> getCurrentFlashSaleItems() {
        LocalDateTime now = LocalDateTime.now();
        return flashSaleRepository.findByIsActiveTrueAndStartsAtBeforeAndEndsAtAfter(now, now)
                .stream()
                .flatMap(fs -> flashSaleItemRepository.findByFlashSaleId(fs.getId()).stream())
                .peek(item -> {
                    String stock = redisTemplate.opsForValue().get(REDIS_PREFIX + item.getId());
                    if (stock != null) {
                        item.setStockLimit(Integer.parseInt(stock));
                    }
                })
                .toList();
    }

    @Transactional
    public boolean reserveStock(Long itemId, int quantity) {
        String key = REDIS_PREFIX + itemId;
        Long remaining = redisTemplate.opsForValue().decrement(key, quantity);
        
        if (remaining != null && remaining >= 0) {
            // Success
            return true;
        } else {
            // Rollback Redis decrement if it went below zero
            redisTemplate.opsForValue().increment(key, quantity);
            return false;
        }
    }

    public void initializeStockInRedis(Long itemId, int stock) {
        redisTemplate.opsForValue().set(REDIS_PREFIX + itemId, String.valueOf(stock));
    }
}
