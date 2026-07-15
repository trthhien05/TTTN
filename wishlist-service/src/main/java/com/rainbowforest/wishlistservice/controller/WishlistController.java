package com.rainbowforest.wishlistservice.controller;

import com.rainbowforest.wishlistservice.entity.Wishlist;
import com.rainbowforest.wishlistservice.entity.WishlistItem;
import com.rainbowforest.wishlistservice.repository.WishlistRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/wishlists")
public class WishlistController {

    @Autowired
    private WishlistRepository wishlistRepository;

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Wishlist>> getByUser(@PathVariable Long userId) {
        return ResponseEntity.ok(wishlistRepository.findByUserId(userId));
    }

    @PostMapping
    public ResponseEntity<Wishlist> create(@RequestBody Wishlist wishlist) {
        return ResponseEntity.ok(wishlistRepository.save(wishlist));
    }

    @PostMapping("/{id}/items")
    public ResponseEntity<Wishlist> addItem(@PathVariable Long id, @RequestBody WishlistItem item) {
        Wishlist wishlist = wishlistRepository.findById(id).orElseThrow();
        item.setWishlist(wishlist);
        wishlist.getItems().add(item);
        return ResponseEntity.ok(wishlistRepository.save(wishlist));
    }

    @DeleteMapping("/{id}/items/{itemId}")
    public ResponseEntity<Void> removeItem(@PathVariable Long id, @PathVariable Long itemId) {
        Wishlist wishlist = wishlistRepository.findById(id).orElseThrow();
        wishlist.getItems().removeIf(i -> i.getId().equals(itemId));
        wishlistRepository.save(wishlist);
        return ResponseEntity.ok().build();
    }
}
