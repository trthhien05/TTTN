package com.rainbowforest.userservice.controller;

import com.rainbowforest.userservice.entity.Address;
import com.rainbowforest.userservice.service.AddressService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/accounts/api/v1/users/{userId}/addresses")
public class AddressController {

    @Autowired
    private AddressService addressService;

    @GetMapping
    public ResponseEntity<List<Address>> getAddresses(@PathVariable Long userId) {
        return ResponseEntity.ok(addressService.getAddressesByUserId(userId));
    }

    @PostMapping
    public ResponseEntity<Address> addAddress(@PathVariable Long userId, @RequestBody Address address) {
        return ResponseEntity.ok(addressService.addAddress(userId, address));
    }

    @PutMapping("/{addressId}")
    public ResponseEntity<Address> updateAddress(
            @PathVariable Long userId, 
            @PathVariable Long addressId, 
            @RequestBody Address address) {
        return ResponseEntity.ok(addressService.updateAddress(userId, addressId, address));
    }

    @DeleteMapping("/{addressId}")
    public ResponseEntity<Void> deleteAddress(@PathVariable Long userId, @PathVariable Long addressId) {
        addressService.deleteAddress(userId, addressId);
        return ResponseEntity.ok().build();
    }

    @PatchMapping("/{addressId}/default")
    public ResponseEntity<Void> setDefault(@PathVariable Long userId, @PathVariable Long addressId) {
        addressService.setDefault(userId, addressId);
        return ResponseEntity.ok().build();
    }
}
