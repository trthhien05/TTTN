package com.rainbowforest.campaignservice.controller;

import com.rainbowforest.campaignservice.entity.FlashSaleItem;
import com.rainbowforest.campaignservice.service.FlashSaleService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/flash-sales")
public class FlashSaleController {

    @Autowired
    private FlashSaleService flashSaleService;

    @GetMapping("/current")
    public ResponseEntity<List<FlashSaleItem>> getCurrentFlashSale() {
        return ResponseEntity.ok(flashSaleService.getCurrentFlashSaleItems());
    }

    @PostMapping("/{itemId}/reserve")
    public ResponseEntity<?> reserveStock(@PathVariable Long itemId, @RequestBody Map<String, Integer> payload) {
        int quantity = payload.getOrDefault("quantity", 1);
        boolean success = flashSaleService.reserveStock(itemId, quantity);
        if (success) {
            return ResponseEntity.ok(Map.of("message", "Stock reserved"));
        } else {
            return ResponseEntity.badRequest().body(Map.of("error", "Out of stock"));
        }
    }
}
