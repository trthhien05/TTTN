package com.rainbowforest.shippingservice.controller;

import com.rainbowforest.shippingservice.entity.Shipment;
import com.rainbowforest.shippingservice.service.ShippingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/shipping")
public class ShippingController {

    @Autowired
    private ShippingService shippingService;

    @GetMapping("/methods")
    public ResponseEntity<?> getMethods() {
        return ResponseEntity.ok(shippingService.getAllActiveMethods());
    }

    @PostMapping("/calculate")
    public ResponseEntity<?> calculate(@RequestBody java.util.Map<String, Object> payload) {
        Long methodId = Long.valueOf(payload.get("methodId").toString());
        java.math.BigDecimal total = new java.math.BigDecimal(payload.get("orderTotal").toString());
        return ResponseEntity.ok(java.util.Map.of("fee", shippingService.calculateShippingCost(methodId, total)));
    }

    @PostMapping("/create")
    public ResponseEntity<Shipment> createShipment(@RequestBody Shipment shipment) {
        return ResponseEntity.ok(shippingService.createShipment(shipment));
    }

    @GetMapping("/order/{orderId}")
    public ResponseEntity<Shipment> getShipmentByOrder(@PathVariable Long orderId) {
        return shippingService.getShipmentByOrder(orderId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/order/{orderId}/status")
    public ResponseEntity<Shipment> updateStatus(@PathVariable Long orderId, @RequestParam String status) {
        Shipment updated = shippingService.updateStatus(orderId, status);
        return updated != null ? ResponseEntity.ok(updated) : ResponseEntity.notFound().build();
    }
}
