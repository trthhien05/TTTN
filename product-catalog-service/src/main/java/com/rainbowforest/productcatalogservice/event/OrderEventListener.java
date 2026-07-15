package com.rainbowforest.productcatalogservice.event;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.rainbowforest.productcatalogservice.entity.InventoryLog;
import com.rainbowforest.productcatalogservice.entity.Product;
import com.rainbowforest.productcatalogservice.repository.InventoryLogRepository;
import com.rainbowforest.productcatalogservice.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Optional;

@Service
public class OrderEventListener {

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private InventoryLogRepository inventoryLogRepository;

    @Autowired
    private ObjectMapper objectMapper;

    @KafkaListener(topics = "order-created-topic", groupId = "product-catalog-group")
    @Transactional
    public void handleOrderCreatedEvent(String eventJson) {
        try {
            OrderCreatedEvent event = objectMapper.readValue(eventJson, OrderCreatedEvent.class);
            
            if (event.getItems() != null) {
                for (OrderCreatedEvent.OrderItemEventDto itemDto : event.getItems()) {
                    Optional<Product> prodOpt = productRepository.findById(itemDto.getProductId());
                    if (prodOpt.isPresent()) {
                        Product product = prodOpt.get();
                        
                        // Deduct stock
                        product.setStockLevel(product.getStockLevel() - itemDto.getQuantity());
                        productRepository.save(product);
                        
                        // Log inventory movement
                        InventoryLog log = new InventoryLog();
                        log.setProduct(product);
                        log.setType("OUT");
                        log.setQuantityChanged(-itemDto.getQuantity());
                        log.setReferenceId("ORDER-" + event.getOrderId());
                        log.setNotes("Xuất kho do đơn hàng: " + event.getOrderId());
                        log.setTimestamp(LocalDateTime.now());
                        
                        inventoryLogRepository.save(log);
                    }
                }
            }
        } catch (Exception e) {
            System.err.println("Error processing OrderCreatedEvent in product-catalog-service: " + e.getMessage());
        }
    }

    @KafkaListener(topics = "order-cancelled-topic", groupId = "product-catalog-group")
    @Transactional
    public void handleOrderCancelledEvent(String eventJson) {
        try {
            OrderCancelledEvent event = objectMapper.readValue(eventJson, OrderCancelledEvent.class);
            
            if (event.getItems() != null) {
                for (OrderCancelledEvent.OrderItemEventDto itemDto : event.getItems()) {
                    Optional<Product> prodOpt = productRepository.findById(itemDto.getProductId());
                    if (prodOpt.isPresent()) {
                        Product product = prodOpt.get();
                        
                        // Restore stock
                        product.setStockLevel(product.getStockLevel() + itemDto.getQuantity());
                        productRepository.save(product);
                        
                        // Log inventory movement
                        InventoryLog log = new InventoryLog();
                        log.setProduct(product);
                        log.setType("IN");
                        log.setQuantityChanged(itemDto.getQuantity());
                        log.setReferenceId("ORDER-CANCEL-" + event.getOrderId());
                        log.setNotes("Nhập lại kho do hủy đơn hàng: " + event.getOrderId());
                        log.setTimestamp(LocalDateTime.now());
                        
                        inventoryLogRepository.save(log);
                        
                        System.out.println("Restored stock for Product ID " + product.getId() + " by +" + itemDto.getQuantity() + " due to Order #" + event.getOrderId() + " cancellation");
                    }
                }
            }
        } catch (Exception e) {
            System.err.println("Error processing OrderCancelledEvent in product-catalog-service: " + e.getMessage());
        }
    }
}
