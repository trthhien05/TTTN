package com.rainbowforest.userservice.controller;

import com.rainbowforest.userservice.entity.Seller;
import com.rainbowforest.userservice.entity.User;
import com.rainbowforest.userservice.repository.SellerRepository;
import com.rainbowforest.userservice.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/sellers")
public class SellerController {

    @Autowired
    private SellerRepository sellerRepository;

    @Autowired
    private UserRepository userRepository;

    @PostMapping("/register")
    public ResponseEntity<?> registerSeller(@RequestBody Map<String, Object> payload) {
        Object userIdObj = payload.get("userId");
        if (userIdObj == null) {
            return ResponseEntity.badRequest().body("userId is required");
        }
        
        Long userId = Long.valueOf(userIdObj.toString());
        User user = userRepository.findById(java.util.Objects.requireNonNull(userId))
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (sellerRepository.findByUserId(java.util.Objects.requireNonNull(userId)).isPresent()) {
            return ResponseEntity.badRequest().body("User is already a seller");
        }

        Seller seller = new Seller();
        seller.setUser(user);
        seller.setStoreName((String) payload.get("storeName"));
        seller.setStoreDescription((String) payload.get("storeDescription"));
        seller.setStorePhone((String) payload.get("storePhone"));
        seller.setStoreEmail((String) payload.get("storeEmail"));
        seller.setStoreAddress((String) payload.get("storeAddress"));

        return ResponseEntity.ok(sellerRepository.save(seller));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Seller> getSeller(@PathVariable Long id) {
        if (id == null) return ResponseEntity.badRequest().build();
        return sellerRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
}
