package com.rainbowforest.orderservice.feignclient;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@FeignClient(name = "shipping-service")
public interface ShippingClient {

    @PostMapping("/shipping/calculate")
    Map<String, Object> calculateShipping(@RequestBody Map<String, Object> payload);

    @PostMapping("/shipping/create")
    Map<String, Object> createShipment(@RequestBody Map<String, Object> payload);
}
