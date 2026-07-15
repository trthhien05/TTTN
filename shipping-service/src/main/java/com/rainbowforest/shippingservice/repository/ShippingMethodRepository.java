package com.rainbowforest.shippingservice.repository;

import com.rainbowforest.shippingservice.entity.ShippingMethod;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ShippingMethodRepository extends JpaRepository<ShippingMethod, Long> {
    List<ShippingMethod> findByActiveTrue();
}
