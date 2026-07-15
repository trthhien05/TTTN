package com.rainbowforest.userservice.service;

import com.rainbowforest.userservice.entity.Address;
import com.rainbowforest.userservice.entity.User;
import com.rainbowforest.userservice.repository.AddressRepository;
import com.rainbowforest.userservice.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AddressService {

    @Autowired
    private AddressRepository addressRepository;

    @Autowired
    private UserRepository userRepository;

    public List<Address> getAddressesByUserId(Long userId) {
        if (userId == null) return java.util.Collections.emptyList();
        return addressRepository.findByUserId(userId);
    }

    @Transactional
    public Address addAddress(Long userId, Address address) {
        if (userId == null) throw new RuntimeException("User ID must not be null");
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        if (address.isDefault()) {
            clearDefault(userId);
        } else if (addressRepository.findByUserId(userId).isEmpty()) {
            address.setDefault(true);
        }
        
        address.setUser(user);
        return addressRepository.save(address);
    }

    @Transactional
    public Address updateAddress(Long userId, Long addressId, Address addressDetails) {
        if (addressId == null || userId == null) {
            throw new RuntimeException("Address ID and User ID must not be null");
        }
        Address address = addressRepository.findById(addressId)
                .orElseThrow(() -> new RuntimeException("Address not found"));
        
        if (!address.getUser().getId().equals(userId)) {
            throw new RuntimeException("Unauthorized");
        }

        if (addressDetails.isDefault() && !address.isDefault()) {
            clearDefault(userId);
        }

        address.setFullName(addressDetails.getFullName());
        address.setPhoneNumber(addressDetails.getPhoneNumber());
        address.setAddressLine(addressDetails.getAddressLine());
        address.setCity(addressDetails.getCity());
        address.setDistrict(addressDetails.getDistrict());
        address.setWard(addressDetails.getWard());
        address.setDefault(addressDetails.isDefault());

        return addressRepository.save(address);
    }

    @Transactional
    public void deleteAddress(Long userId, Long addressId) {
        if (addressId == null || userId == null) return;
        Address address = addressRepository.findById(addressId)
                .orElseThrow(() -> new RuntimeException("Address not found"));
        
        if (!address.getUser().getId().equals(userId)) {
            throw new RuntimeException("Unauthorized");
        }

        addressRepository.delete(address);
    }

    @Transactional
    public void setDefault(Long userId, Long addressId) {
        if (addressId == null || userId == null) return;
        clearDefault(userId);
        Address address = addressRepository.findById(addressId)
                .orElseThrow(() -> new RuntimeException("Address not found"));
        address.setDefault(true);
        addressRepository.save(address);
    }

    private void clearDefault(Long userId) {
        if (userId == null) return;
        List<Address> defaults = addressRepository.findByUserIdAndIsDefaultTrue(userId);
        for (Address a : defaults) {
            a.setDefault(false);
            addressRepository.save(a);
        }
    }
}
