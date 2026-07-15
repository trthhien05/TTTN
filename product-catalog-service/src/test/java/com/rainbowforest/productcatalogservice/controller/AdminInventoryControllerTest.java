package com.rainbowforest.productcatalogservice.controller;

import com.rainbowforest.productcatalogservice.entity.*;
import com.rainbowforest.productcatalogservice.repository.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AdminInventoryControllerTest {

    @Mock
    private PurchaseOrderRepository purchaseOrderRepository;

    @Mock
    private SupplierRepository supplierRepository;

    @Mock
    private ProductRepository productRepository;

    @Mock
    private InventoryLogRepository inventoryLogRepository;

    @InjectMocks
    private AdminInventoryController adminInventoryController;

    private Product testProduct;
    private Supplier testSupplier;
    private PurchaseOrder testPurchaseOrder;

    @BeforeEach
    void setUp() {
        testProduct = new Product();
        testProduct.setId(1L);
        testProduct.setProductName("Test Product");
        testProduct.setStockLevel(50);

        testSupplier = new Supplier();
        testSupplier.setId(1L);
        testSupplier.setName("Test Supplier");

        PurchaseOrderItem item = new PurchaseOrderItem();
        item.setProduct(testProduct);
        item.setQuantity(20);
        item.setUnitCost(BigDecimal.valueOf(100));

        testPurchaseOrder = new PurchaseOrder();
        testPurchaseOrder.setId(1L);
        testPurchaseOrder.setSupplier(testSupplier);
        testPurchaseOrder.setStatus("PENDING");
        testPurchaseOrder.setOrderDate(LocalDateTime.now());
        testPurchaseOrder.setItems(new ArrayList<>(List.of(item)));
        item.setPurchaseOrder(testPurchaseOrder);
    }

    @Test
    void completePurchaseOrder_ShouldUpdateStockLevel() {
        // Given
        when(purchaseOrderRepository.findById(1L)).thenReturn(Optional.of(testPurchaseOrder));
        when(productRepository.save(any(Product.class))).thenReturn(testProduct);
        when(purchaseOrderRepository.save(any(PurchaseOrder.class))).thenReturn(testPurchaseOrder);

        // When
        ResponseEntity<?> response = adminInventoryController.completePurchaseOrder(1L);

        // Then
        assertEquals(HttpStatus.OK, response.getStatusCode());
        // Stock should be updated: 50 (original) + 20 (quantity) = 70
        assertEquals(70, testProduct.getStockLevel());
        assertEquals("COMPLETED", testPurchaseOrder.getStatus());
        verify(inventoryLogRepository, times(1)).save(any(InventoryLog.class));
    }

    @Test
    void completePurchaseOrder_ShouldReturnNotFound_WhenOrderDoesNotExist() {
        // Given
        when(purchaseOrderRepository.findById(999L)).thenReturn(Optional.empty());

        // When
        ResponseEntity<?> response = adminInventoryController.completePurchaseOrder(999L);

        // Then
        assertEquals(HttpStatus.NOT_FOUND, response.getStatusCode());
        verify(productRepository, never()).save(any());
    }

    @Test
    void completePurchaseOrder_ShouldReturnBadRequest_WhenOrderAlreadyCompleted() {
        // Given
        testPurchaseOrder.setStatus("COMPLETED");
        when(purchaseOrderRepository.findById(1L)).thenReturn(Optional.of(testPurchaseOrder));

        // When
        ResponseEntity<?> response = adminInventoryController.completePurchaseOrder(1L);

        // Then
        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        @SuppressWarnings("unchecked")
        Map<String, Object> body = (Map<String, Object>) response.getBody();
        assertNotNull(body);
        assertTrue(body.containsKey("error"));
    }

    @Test
    void getInventoryStats_ShouldReturnStats() {
        // Given
        when(productRepository.getTotalInventoryValue()).thenReturn(BigDecimal.valueOf(500000));
        when(productRepository.countLowStockProducts()).thenReturn(3L);

        // When
        ResponseEntity<Map<String, Object>> response = adminInventoryController.getInventoryStats();

        // Then
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertEquals(BigDecimal.valueOf(500000), response.getBody().get("totalInventoryValue"));
        assertEquals(3L, response.getBody().get("lowStockProductCount"));
    }
}
