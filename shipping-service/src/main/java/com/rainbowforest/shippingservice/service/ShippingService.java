package com.rainbowforest.shippingservice.service;

import com.rainbowforest.shippingservice.entity.Shipment;
import com.rainbowforest.shippingservice.repository.ShipmentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Optional;
import java.util.UUID;

@Service
public class ShippingService {

    @Autowired
    private ShipmentRepository shipmentRepository;

    @Autowired
    private com.rainbowforest.shippingservice.repository.ShippingMethodRepository shippingMethodRepository;

    public java.util.List<com.rainbowforest.shippingservice.entity.ShippingMethod> getAllActiveMethods() {
        return shippingMethodRepository.findByActiveTrue();
    }

    public java.math.BigDecimal calculateShippingCost(Long methodId, java.math.BigDecimal orderTotal) {
        if (methodId == null) {
             return new java.math.BigDecimal("35000"); // Default fallback
        }
        // Free shipping for orders > 500,000 VND
        if (orderTotal.compareTo(new java.math.BigDecimal("500000")) >= 0) {
            return java.math.BigDecimal.ZERO;
        }

        return shippingMethodRepository.findById(methodId)
                .map(com.rainbowforest.shippingservice.entity.ShippingMethod::getBaseFee)
                .orElse(new java.math.BigDecimal("35000")); // Default fallback
    }

    public Shipment createShipment(Shipment shipment) {
        shipment.setTrackingNumber(UUID.randomUUID().toString());
        shipment.setStatus("PREPARING");
        return shipmentRepository.save(shipment);
    }
    
    public Optional<Shipment> getShipmentByOrder(Long orderId) {
        if (orderId == null) return Optional.empty();
        return shipmentRepository.findByOrderId(orderId);
    }
    
    public Shipment updateStatus(Long orderId, String status) {
        if (orderId == null) return null;
        Optional<Shipment> shipmentOpt = shipmentRepository.findByOrderId(orderId);
        if (shipmentOpt.isPresent()) {
            Shipment shipment = shipmentOpt.get();
            shipment.setStatus(status);
            if ("SHIPPED".equalsIgnoreCase(status)) {
                shipment.setShippedAt(LocalDateTime.now());
            } else if ("DELIVERED".equalsIgnoreCase(status)) {
                shipment.setDeliveredAt(LocalDateTime.now());
            }
            return shipmentRepository.save(shipment);
        }
        return null;
    }
}
