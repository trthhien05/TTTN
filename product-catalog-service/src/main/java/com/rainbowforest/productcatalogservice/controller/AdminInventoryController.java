package com.rainbowforest.productcatalogservice.controller;

import com.rainbowforest.productcatalogservice.entity.*;
import com.rainbowforest.productcatalogservice.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/admin/inventory")
public class AdminInventoryController {

    @Autowired
    private PurchaseOrderRepository purchaseOrderRepository;

    @Autowired
    private SupplierRepository supplierRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private InventoryLogRepository inventoryLogRepository;

    @PostMapping("/purchase-orders")
    @Transactional
    public ResponseEntity<?> createPurchaseOrder(@RequestBody PurchaseOrder request) {
        if (request.getSupplier() == null || request.getSupplier().getId() == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "Supplier ID is required"));
        }

        Optional<Supplier> supplierOpt = supplierRepository.findById(request.getSupplier().getId());
        if (supplierOpt.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Supplier not found"));
        }

        PurchaseOrder po = new PurchaseOrder();
        po.setSupplier(supplierOpt.get());
        po.setOrderDate(LocalDateTime.now());
        po.setStatus("PENDING");
        po.setNotes(request.getNotes());
        po.setTotalAmount(request.getTotalAmount());

        if (request.getItems() != null) {
            for (PurchaseOrderItem item : request.getItems()) {
                Optional<Product> prodOpt = productRepository.findById(item.getProduct().getId());
                if (prodOpt.isPresent()) {
                    item.setProduct(prodOpt.get());
                    item.setPurchaseOrder(po);
                    po.getItems().add(item);
                }
            }
        }

        PurchaseOrder savedPo = purchaseOrderRepository.save(po);
        return ResponseEntity.status(HttpStatus.CREATED).body(savedPo);
    }

    @PutMapping("/purchase-orders/{id}/complete")
    @Transactional
    public ResponseEntity<?> completePurchaseOrder(@PathVariable Long id) {
        Optional<PurchaseOrder> poOpt = purchaseOrderRepository.findById(id);
        if (poOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        PurchaseOrder po = poOpt.get();
        if (!"PENDING".equals(po.getStatus())) {
            return ResponseEntity.badRequest().body(Map.of("error", "Only PENDING orders can be completed"));
        }

        po.setStatus("COMPLETED");

        // Update Inventory & create logs
        for (PurchaseOrderItem item : po.getItems()) {
            Product product = item.getProduct();
            product.setStockLevel(product.getStockLevel() + item.getQuantity());
            productRepository.save(product);

            InventoryLog log = new InventoryLog();
            log.setProduct(product);
            log.setType("IN");
            log.setQuantityChanged(item.getQuantity());
            log.setReferenceId("PO-" + po.getId());
            log.setNotes("Nhập kho từ phiếu nhập: " + po.getId());
            log.setTimestamp(LocalDateTime.now());
            inventoryLogRepository.save(log);
        }

        purchaseOrderRepository.save(po);
        return ResponseEntity.ok(Map.of("message", "Purchase order completed and inventory updated"));
    }

    @PutMapping("/purchase-orders/{id}")
    @Transactional
    public ResponseEntity<?> updatePurchaseOrder(@PathVariable Long id, @RequestBody PurchaseOrder requestDetails) {
        Optional<PurchaseOrder> poOpt = purchaseOrderRepository.findById(id);
        if (poOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        PurchaseOrder po = poOpt.get();
        if (!"PENDING".equals(po.getStatus())) {
            return ResponseEntity.badRequest().body(Map.of("error", "Only PENDING purchase orders can be edited"));
        }

        if (requestDetails.getSupplier() == null || requestDetails.getSupplier().getId() == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "Supplier ID is required"));
        }
        Optional<Supplier> supplierOpt = supplierRepository.findById(requestDetails.getSupplier().getId());
        if (supplierOpt.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Supplier not found"));
        }

        po.setSupplier(supplierOpt.get());
        po.setNotes(requestDetails.getNotes());
        po.setTotalAmount(requestDetails.getTotalAmount());

        po.getItems().clear();
        if (requestDetails.getItems() != null) {
            for (PurchaseOrderItem item : requestDetails.getItems()) {
                Optional<Product> prodOpt = productRepository.findById(item.getProduct().getId());
                if (prodOpt.isPresent()) {
                    PurchaseOrderItem newItem = new PurchaseOrderItem();
                    newItem.setProduct(prodOpt.get());
                    newItem.setQuantity(item.getQuantity());
                    newItem.setUnitCost(item.getUnitCost());
                    newItem.setPurchaseOrder(po);
                    po.getItems().add(newItem);
                }
            }
        }

        PurchaseOrder updatedPo = purchaseOrderRepository.save(po);
        return ResponseEntity.ok(updatedPo);
    }

    @GetMapping("/purchase-orders")
    public ResponseEntity<List<PurchaseOrder>> getAllPurchaseOrders() {
        return ResponseEntity.ok(purchaseOrderRepository.findAll());
    }

    @GetMapping("/logs")
    public ResponseEntity<List<InventoryLog>> getInventoryLogs(@RequestParam(required = false) Long productId) {
        if (productId != null) {
            return ResponseEntity.ok(inventoryLogRepository.findByProductIdOrderByTimestampDesc(productId));
        }
        return ResponseEntity.ok(inventoryLogRepository.findAll());
    }

    @GetMapping("/stats/value")
    public ResponseEntity<Map<String, Object>> getInventoryStats() {
        java.math.BigDecimal totalValue = productRepository.getTotalInventoryValue();
        Long lowStockCount = productRepository.countLowStockProducts();
        Map<String, Object> stats = new java.util.HashMap<>();
        stats.put("totalInventoryValue", totalValue != null ? totalValue : java.math.BigDecimal.ZERO);
        stats.put("lowStockProductCount", lowStockCount != null ? lowStockCount : 0L);
        return ResponseEntity.ok(stats);
    }

    @GetMapping("/low-stock")
    public ResponseEntity<List<Product>> getLowStockProducts() {
        List<Product> lowStock = productRepository.findAll().stream()
            .filter(p -> !p.isDeleted() && p.getStockLevel() <= p.getMinStockThreshold())
            .collect(java.util.stream.Collectors.toList());
        return ResponseEntity.ok(lowStock);
    }
}
