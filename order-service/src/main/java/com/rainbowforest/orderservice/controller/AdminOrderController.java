package com.rainbowforest.orderservice.controller;

import com.rainbowforest.orderservice.domain.Order;
import com.rainbowforest.orderservice.domain.OrderHistory;
import com.rainbowforest.orderservice.domain.OrderStatus;
import com.rainbowforest.orderservice.repository.OrderHistoryRepository;
import com.rainbowforest.orderservice.repository.OrderRepository;
import com.rainbowforest.orderservice.repository.OrderSpecification;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import com.rainbowforest.orderservice.dto.OrderDTO;
import com.rainbowforest.orderservice.utilities.OrderMapper;
import com.rainbowforest.orderservice.repository.ItemRepository;
import com.rainbowforest.orderservice.service.OrderEventPublisher;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;
import org.springframework.data.domain.PageRequest;

@RestController
@RequestMapping("/admin/orders")
public class AdminOrderController {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private ItemRepository itemRepository;

    @Autowired
    private OrderHistoryRepository orderHistoryRepository;

    @Autowired
    private OrderEventPublisher orderEventPublisher;

    @Autowired
    private com.rainbowforest.orderservice.repository.ProductRepository productRepository;

    @GetMapping("/counts")
    public ResponseEntity<Map<String, Long>> getOrderCounts() {
        Map<String, Long> counts = new HashMap<>();
        for (OrderStatus s : OrderStatus.values()) {
            counts.put(s.name(), orderRepository.countByStatus(s));
        }
        counts.put("ALL", orderRepository.count());
        return ResponseEntity.ok(counts);
    }

    @GetMapping
    @Transactional(readOnly = true)
    public ResponseEntity<?> getOrders(
            @RequestParam(required = false) Long orderId,
            @RequestParam(required = false) String customerName,
            @RequestParam(required = false) String customerPhone,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fromDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate toDate,
            @RequestParam(required = false) BigDecimal minTotal,
            @RequestParam(required = false) BigDecimal maxTotal,
            @RequestParam(required = false) OrderStatus status,
            @RequestParam(required = false) Long userId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "DESC") String sortDir) {

        try {
            Sort sort = sortDir.equalsIgnoreCase(Sort.Direction.ASC.name()) ? Sort.by(sortBy).ascending()
                    : Sort.by(sortBy).descending();
            
            Pageable pageable = PageRequest.of(page, size, sort);

            Specification<Order> spec = OrderSpecification.getFilterSpecification(
                    orderId, customerName, customerPhone, fromDate, toDate, minTotal, maxTotal, status, userId);

            Page<Order> orders = orderRepository.findAll(spec, pageable);
            Page<OrderDTO> dtoPage = orders.map(OrderMapper::toDTO);
            return ResponseEntity.ok(dtoPage);
        } catch (Exception e) {
            e.printStackTrace();
            try {
                System.err.println("CRITICAL ERROR FETCHING ORDERS: " + e.getMessage());
                e.printStackTrace();
            } catch (Exception ignored) {}
            return ResponseEntity.internalServerError().body(Map.of(
                    "error", e.toString(),
                    "message", e.getMessage() != null ? e.getMessage() : "No message",
                    "details", java.util.Arrays.toString(e.getStackTrace())
            ));
        }
    }

    @GetMapping("/export")
    public ResponseEntity<String> exportOrders(
            @RequestParam(required = false) Long orderId,
            @RequestParam(required = false) String customerName,
            @RequestParam(required = false) String customerPhone,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fromDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate toDate,
            @RequestParam(required = false) BigDecimal minTotal,
            @RequestParam(required = false) BigDecimal maxTotal,
            @RequestParam(required = false) OrderStatus status,
            @RequestParam(required = false) Long userId) {

        Specification<Order> spec = OrderSpecification.getFilterSpecification(
                orderId, customerName, customerPhone, fromDate, toDate, minTotal, maxTotal, status, userId);

        List<Order> orders = orderRepository.findAll(spec, Sort.by(Sort.Direction.DESC, "id"));

        StringBuilder csv = new StringBuilder();
        csv.append("Order ID,Date,Customer,Phone,Address,Payment Method,Payment Status,Total,Status,Carrier,Tracking Number,Notes\n");

        for (Order o : orders) {
            csv.append(String.format("%d,%s,\"%s\",\"%s\",\"%s\",\"%s\",%s,%.2f,%s,\"%s\",\"%s\",\"%s\"\n",
                    o.getId(),
                    o.getOrderedDate(),
                    o.getShippingName() != null ? o.getShippingName().replace("\"", "'") : "",
                    o.getShippingPhone() != null ? o.getShippingPhone() : "",
                    o.getShippingAddress() != null ? o.getShippingAddress().replace("\"", "'") : "",
                    o.getPaymentMethod() != null ? o.getPaymentMethod() : "COD",
                    o.getPaymentStatus() != null ? o.getPaymentStatus() : "UNPAID",
                    o.getTotal(),
                    o.getStatus(),
                    o.getCarrier() != null ? o.getCarrier() : "",
                    o.getTrackingNumber() != null ? o.getTrackingNumber() : "",
                    o.getInternalNotes() != null ? o.getInternalNotes().replace("\"", "'").replace("\n", " ") : ""
            ));
        }

        return ResponseEntity.ok()
                .header("Content-Disposition", "attachment; filename=orders_export.csv")
                .header("Content-Type", "text/csv; charset=UTF-8")
                .body(csv.toString());
    }

    @GetMapping("/{id}")
    @Transactional(readOnly = true)
    public ResponseEntity<?> getOrderDetails(@PathVariable Long id) {
        return orderRepository.findById(id)
                .map(OrderMapper::toDTO)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<?> updateOrderStatus(@PathVariable Long id, @RequestBody Map<String, String> payload) {
        Optional<Order> optionalOrder = orderRepository.findById(id);
        if (optionalOrder.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Order order = optionalOrder.get();
        String newStatusStr = payload.get("status");

        if (newStatusStr == null || newStatusStr.trim().isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Status is required"));
        }

        try {
            OrderStatus newStatus = OrderStatus.valueOf(newStatusStr.toUpperCase());
            OrderStatus oldStatus = order.getStatus();
            order.setStatus(newStatus);
            orderRepository.save(order);
            
            // Record History
            orderHistoryRepository.save(new OrderHistory(order, newStatus, 
                "Status updated from " + oldStatus + " to " + newStatus, "Admin"));

            // If order cancelled, publish OrderCancelledEvent to restore stock
            if (newStatus == OrderStatus.CANCELLED && oldStatus != OrderStatus.CANCELLED) {
                try {
                    com.rainbowforest.orderservice.event.OrderCancelledEvent cancelEvent = new com.rainbowforest.orderservice.event.OrderCancelledEvent();
                    cancelEvent.setOrderId(order.getId());
                    cancelEvent.setItems(order.getItems().stream()
                        .map(i -> new com.rainbowforest.orderservice.event.OrderCancelledEvent.OrderItemEventDto(
                            i.getProduct().getId(), i.getQuantity()))
                        .collect(Collectors.toList()));
                    orderEventPublisher.publishOrderCancelledEvent(cancelEvent);
                } catch (Exception e) {
                    System.err.println("Failed to publish OrderCancelledEvent from Admin update: " + e.getMessage());
                }
            }
            
            return ResponseEntity.ok(Map.of("message", "Order status updated successfully", "newStatus", newStatus));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", "Invalid order status"));
        }
    }

    @PutMapping("/{id}/tracking-number")
    public ResponseEntity<?> updateTrackingNumber(@PathVariable Long id, @RequestBody Map<String, String> payload) {
        Optional<Order> optionalOrder = orderRepository.findById(id);
        if (optionalOrder.isEmpty()) return ResponseEntity.notFound().build();

        Order order = optionalOrder.get();
        order.setTrackingNumber(payload.get("trackingNumber"));
        order.setCarrier(payload.get("carrier"));
        orderRepository.save(order);
        
        orderHistoryRepository.save(new OrderHistory(order, order.getStatus(), 
            "Tracking number updated: " + order.getTrackingNumber() + " (" + order.getCarrier() + ")", "Admin"));

        return ResponseEntity.ok(Map.of("message", "Tracking number updated"));
    }

    @PostMapping("/bulk-status")
    public ResponseEntity<?> bulkUpdateStatus(@RequestBody Map<String, Object> payload) {
        List<?> ids = (List<?>) payload.get("ids");
        String statusStr = (String) payload.get("status");
        OrderStatus status = OrderStatus.valueOf(statusStr.toUpperCase());

        for (Object id : ids) {
            Long longId = Long.valueOf(id.toString());
            orderRepository.findById(longId).ifPresent(o -> {
                OrderStatus oldStatus = o.getStatus();
                o.setStatus(status);
                orderRepository.save(o);
                orderHistoryRepository.save(new OrderHistory(o, status, "Bulk status update to " + status, "Admin"));
                
                // If status changed to CANCELLED, publish OrderCancelledEvent
                if (status == OrderStatus.CANCELLED && oldStatus != OrderStatus.CANCELLED) {
                    try {
                        com.rainbowforest.orderservice.event.OrderCancelledEvent cancelEvent = new com.rainbowforest.orderservice.event.OrderCancelledEvent();
                        cancelEvent.setOrderId(o.getId());
                        cancelEvent.setItems(o.getItems().stream()
                            .map(i -> new com.rainbowforest.orderservice.event.OrderCancelledEvent.OrderItemEventDto(
                                i.getProduct().getId(), i.getQuantity()))
                            .collect(Collectors.toList()));
                        orderEventPublisher.publishOrderCancelledEvent(cancelEvent);
                    } catch (Exception e) {
                        System.err.println("Failed to publish OrderCancelledEvent in bulk update: " + e.getMessage());
                    }
                }
            });
        }
        return ResponseEntity.ok(Map.of("message", "Bulk status update successful"));
    }

    @PutMapping("/{id}/notes")
    public ResponseEntity<?> updateOrderNotes(@PathVariable Long id, @RequestBody Map<String, String> payload) {
        Optional<Order> optionalOrder = orderRepository.findById(id);
        if (optionalOrder.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Order order = optionalOrder.get();
        String notes = payload.get("internalNotes");
        
        order.setInternalNotes(notes);
        orderRepository.save(order);
        
        return ResponseEntity.ok(Map.of("message", "Internal notes updated successfully"));
    }

    @PutMapping("/{id}/shipping")
    public ResponseEntity<?> updateOrderShipping(@PathVariable Long id, @RequestBody Map<String, String> payload) {
        Optional<Order> optionalOrder = orderRepository.findById(id);
        if (optionalOrder.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Order order = optionalOrder.get();
        
        // Prevent editing if not in editable states
        if (order.getStatus() == OrderStatus.SHIPPING || order.getStatus() == OrderStatus.DELIVERED || order.getStatus() == OrderStatus.CANCELLED || order.getStatus() == OrderStatus.REFUNDED) {
            return ResponseEntity.badRequest().body(Map.of("error", "Không thể chỉnh sửa thông tin giao hàng cho đơn hàng ở trạng thái: " + order.getStatus()));
        }

        String name = payload.get("shippingName");
        String phone = payload.get("shippingPhone");
        String address = payload.get("shippingAddress");

        if (name != null) order.setShippingName(name);
        if (phone != null) order.setShippingPhone(phone);
        if (address != null) order.setShippingAddress(address);

        orderRepository.save(order);
        
        orderHistoryRepository.save(new OrderHistory(order, order.getStatus(), 
            "Thông tin giao hàng đã được cập nhật bởi Admin: Tên=" + name + ", SĐT=" + phone + ", Địa chỉ=" + address, "Admin"));

        return ResponseEntity.ok(Map.of("message", "Shipping information updated successfully"));
    }

    @PostMapping("/create")
    public ResponseEntity<?> createOrder(@RequestBody Map<String, Object> payload) {
        try {
            Order order = new Order();
            order.setOrderedDate(LocalDateTime.now());
            order.setStatus(OrderStatus.PENDING);
            
            order.setShippingName((String) payload.get("shippingName"));
            order.setShippingPhone((String) payload.get("shippingPhone"));
            order.setShippingAddress((String) payload.get("shippingAddress"));
            order.setCarrier(payload.get("carrier") != null ? (String) payload.get("carrier") : "GHN");
            order.setPaymentMethod(payload.get("paymentMethod") != null ? (String) payload.get("paymentMethod") : "COD");
            order.setPaymentStatus(payload.get("paymentStatus") != null ? (String) payload.get("paymentStatus") : "UNPAID");
            
            BigDecimal shippingFee = payload.get("shippingFee") != null ? 
                new BigDecimal(payload.get("shippingFee").toString()) : BigDecimal.ZERO;
            order.setShippingFee(shippingFee);
            
            List<Map<String, Object>> itemsPayload = (List<Map<String, Object>>) payload.get("items");
            if (itemsPayload == null || itemsPayload.isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("error", "Danh sách sản phẩm không được trống"));
            }
            
            List<com.rainbowforest.orderservice.domain.Item> items = new ArrayList<>();
            BigDecimal itemsTotal = BigDecimal.ZERO;
            
            for (Map<String, Object> it : itemsPayload) {
                Long catalogProductId = Long.valueOf(it.get("productId").toString());
                int quantity = Integer.parseInt(it.get("quantity").toString());
                String productName = (String) it.get("productName");
                BigDecimal price = new BigDecimal(it.get("price").toString());
                
                // Get or create product in order-service DB
                com.rainbowforest.orderservice.domain.Product product = productRepository.findByCatalogProductId(catalogProductId)
                    .orElseGet(() -> {
                        com.rainbowforest.orderservice.domain.Product newProd = new com.rainbowforest.orderservice.domain.Product();
                        newProd.setId(catalogProductId);
                        newProd.setProductName(productName);
                        newProd.setPrice(price);
                        return productRepository.save(newProd);
                    });
                
                BigDecimal subTotal = price.multiply(new BigDecimal(quantity));
                com.rainbowforest.orderservice.domain.Item item = new com.rainbowforest.orderservice.domain.Item(quantity, product, subTotal);
                // Save item first
                com.rainbowforest.orderservice.domain.Item savedItem = itemRepository.save(item);
                items.add(savedItem);
                itemsTotal = itemsTotal.add(subTotal);
            }
            
            order.setItems(items);
            order.setTotal(itemsTotal.add(shippingFee));
            
            // Save the order
            Order savedOrder = orderRepository.save(order);
            
            // Record History
            orderHistoryRepository.save(new OrderHistory(savedOrder, OrderStatus.PENDING, 
                "Đơn hàng được tạo thủ công bởi Admin", "Admin"));
            
            // Publish Event to deduct stocks (via Kafka) - Non-blocking
            new Thread(() -> {
                try {
                    com.rainbowforest.orderservice.event.OrderCreatedEvent event = new com.rainbowforest.orderservice.event.OrderCreatedEvent();
                    event.setOrderId(savedOrder.getId());
                    event.setTotalAmount(savedOrder.getTotal());
                    event.setOrderedDate(savedOrder.getOrderedDate());
                    event.setItems(savedOrder.getItems().stream()
                            .map(i -> new com.rainbowforest.orderservice.event.OrderCreatedEvent.OrderItemEventDto(i.getProduct().getId(), i.getQuantity()))
                            .collect(Collectors.toList()));
                    orderEventPublisher.publishOrderCreatedEvent(event);
                } catch (Exception e) {
                    System.err.println("Failed to publish OrderCreatedEvent for Admin order: " + e.getMessage());
                }
            }).start();
            
            return ResponseEntity.ok(Map.of("message", "Đơn hàng đã được tạo thành công", "orderId", savedOrder.getId()));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError().body(Map.of("error", e.getMessage() != null ? e.getMessage() : "Unknown error"));
        }
    }

    @GetMapping("/stats/revenue")
    public ResponseEntity<List<Map<String, Object>>> getRevenueStats(
            @RequestParam(defaultValue = "30") int days) {
        LocalDateTime startDate = LocalDate.now().minusDays(days).atStartOfDay();
        List<Object[]> rawStats = orderRepository.getRawRevenueStats(startDate);
        List<Map<String, Object>> result = new ArrayList<>();
        for (Object[] row : rawStats) {
            Map<String, Object> entry = new HashMap<>();
            entry.put("date", row[0].toString());
            entry.put("revenue", row[1]);
            result.add(entry);
        }
        return ResponseEntity.ok(result);
    }

    @GetMapping("/stats/top-products")
    public ResponseEntity<List<Map<String, Object>>> getTopProducts(
            @RequestParam(defaultValue = "10") int limit) {
        List<Object[]> rawStats = itemRepository.getTopProducts(PageRequest.of(0, limit));
        List<Map<String, Object>> result = new ArrayList<>();
        for (Object[] row : rawStats) {
            Map<String, Object> entry = new HashMap<>();
            entry.put("productId", row[0]);
            entry.put("productName", row[1]);
            entry.put("totalSold", row[2]);
            result.add(entry);
        }
        return ResponseEntity.ok(result);
    }
}
