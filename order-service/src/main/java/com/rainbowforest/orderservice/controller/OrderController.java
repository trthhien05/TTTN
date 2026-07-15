package com.rainbowforest.orderservice.controller;

import com.rainbowforest.orderservice.domain.Item;
import com.rainbowforest.orderservice.domain.Order;
import com.rainbowforest.orderservice.domain.User;
import com.rainbowforest.orderservice.http.model.RevenueStats;
import com.rainbowforest.orderservice.feignclient.UserClient;
import com.rainbowforest.orderservice.http.header.HeaderGenerator;
import com.rainbowforest.orderservice.service.CartService;
import com.rainbowforest.orderservice.service.OrderService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;
import com.rainbowforest.orderservice.event.OrderCreatedEvent;
import com.rainbowforest.orderservice.service.OrderEventPublisher;

import jakarta.servlet.http.HttpServletRequest;
import com.rainbowforest.orderservice.dto.OrderDTO;
import com.rainbowforest.orderservice.utilities.OrderMapper;
import org.springframework.transaction.annotation.Transactional;

@RestController
@RequestMapping("/order")
public class OrderController {

    @Autowired
    private UserClient userClient;

    @Autowired
    private OrderService orderService;

    @Autowired
    private OrderEventPublisher orderEventPublisher;

    @Autowired
    private CartService cartService;

    @Autowired
    private com.rainbowforest.orderservice.feignclient.ShippingClient shippingClient;

    @Autowired
    private com.rainbowforest.orderservice.service.VoucherService voucherService;

    @Autowired
    private HeaderGenerator headerGenerator;
    
    @PostMapping("/create")
    public ResponseEntity<?> saveOrder(
            @RequestBody java.util.Map<String, Object> payload,
    		@RequestHeader(value = "X-Cart-Id", required = false) String cartId,
            @CookieValue(value = "auth_token", required = false) String authToken,
    		HttpServletRequest request){
        
        String key = resolveCartKey(cartId, authToken);
        List<Item> tempCart = cartService.getAllItemsFromCart(key);

        // Fallback: Nếu giỏ hàng thành viên trống, kiểm tra giỏ hàng khách (X-Cart-Id)
        if ((tempCart == null || tempCart.isEmpty()) && authToken != null && cartId != null && !cartId.isBlank()) {
            String guestKey = "guest:" + cartId;
            tempCart = cartService.getAllItemsFromCart(guestKey);
        }

        final List<Item> cart = tempCart;

        if(cart == null || cart.isEmpty()){
            return ResponseEntity.badRequest().body(java.util.Map.of("error", "Giỏ hàng trống"));
        }

        Order order = new Order();
        order.setItems(cart);
        order.setOrderedDate(LocalDateTime.now());
        order.setStatus(com.rainbowforest.orderservice.domain.OrderStatus.PENDING);
        
        // Map shipping info from payload
        order.setShippingName((String) payload.get("shippingName"));
        order.setShippingPhone((String) payload.get("shippingPhone"));
        order.setShippingAddress((String) payload.get("shippingAddress"));
        order.setCarrier((String) payload.get("carrier"));
        
        java.math.BigDecimal shippingFee = new java.math.BigDecimal(payload.get("shippingFee").toString());
        order.setShippingFee(shippingFee);
        
        java.math.BigDecimal itemsTotal = com.rainbowforest.orderservice.utilities.OrderUtilities.countTotalPrice(cart);
        
        // Optional Voucher application
        String voucherCode = (String) payload.get("voucherCode");
        java.math.BigDecimal discount = java.math.BigDecimal.ZERO;
        if (voucherCode != null && !voucherCode.isBlank()) {
            try {
                discount = voucherService.applyVoucher(voucherCode, itemsTotal);
            } catch (Exception e) {
                return ResponseEntity.badRequest().body(java.util.Map.of("error", e.getMessage()));
            }
        }

        order.setTotal(itemsTotal.add(shippingFee).subtract(discount));
        
        if (discount.compareTo(java.math.BigDecimal.ZERO) > 0) {
            com.rainbowforest.orderservice.domain.OrderVoucher ov = new com.rainbowforest.orderservice.domain.OrderVoucher();
            ov.setOrder(order);
            ov.setVoucherCode(voucherCode);
            ov.setDiscountAmount(discount);
            order.getAppliedVouchers().add(ov);
        }

        // Mapping User properly
        if (payload.get("userId") != null) {
            try {
                Long uid = Long.valueOf(payload.get("userId").toString());
                User user = userClient.getUserById(uid);
                if (user != null) {
                    order.setUser(user);
                }
            } catch (Exception e) {
                System.err.println("Warning: Could not fetch user from user-service: " + e.getMessage());
            }
        }

        try {
            orderService.saveOrder(order);
            
            // Xóa giỏ hàng
            try {
                cartService.deleteCart(key);
            } catch (Exception e) {
                System.err.println("Warning: Failed to clear cart: " + e.getMessage());
            }
            
            // Create shipment record - Non-blocking
            final Order savedOrder = order;
            new Thread(() -> {
                try {
                    java.util.Map<String, Object> shipmentPayload = new java.util.HashMap<>();
                    shipmentPayload.put("orderId", savedOrder.getId());
                    shipmentPayload.put("address", savedOrder.getShippingAddress());
                    shipmentPayload.put("carrier", savedOrder.getCarrier());
                    shipmentPayload.put("shippingFee", savedOrder.getShippingFee());
                    shippingClient.createShipment(shipmentPayload);
                } catch (Exception e) {
                    System.err.println("Async Warning: Failed to create shipment record: " + e.getMessage());
                }
            }).start();

            // Publish event to Message Broker (Kafka) - Non-blocking
            new Thread(() -> {
                try {
                    OrderCreatedEvent event = new OrderCreatedEvent();
                    event.setOrderId(savedOrder.getId());
                    event.setTotalAmount(savedOrder.getTotal());
                    event.setOrderedDate(savedOrder.getOrderedDate());
                    event.setItems(cart.stream()
                            .map(i -> new OrderCreatedEvent.OrderItemEventDto(i.getProduct().getId(), i.getQuantity()))
                            .collect(Collectors.toList()));
                    orderEventPublisher.publishOrderCreatedEvent(event);
                } catch (Exception e) {
                    System.err.println("Async Warning: Failed to publish Kafka event: " + e.getMessage());
                }
            }).start();
            
            return new ResponseEntity<>(
                    java.util.Map.of(
                        "orderId", order.getId(), 
                        "message", "Đặt hàng thành công!",
                        "status", order.getStatus()
                    ),
                    HttpStatus.CREATED);
        } catch (Exception ex) {
            ex.printStackTrace();
            try {
                java.nio.file.Files.writeString(java.nio.file.Paths.get("d:/error.log"), ex.toString() + "\n" + java.util.Arrays.toString(ex.getStackTrace()));
            } catch (Exception ignored) {}
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(java.util.Map.of("error", "Lỗi khi lưu đơn hàng: " + ex.getMessage()));
        }
    }

    private String resolveCartKey(String cartId, String authToken) {
        if (authToken != null && !authToken.isBlank()) {
            String prefix = authToken.length() > 20 ? authToken.substring(0, 20) : authToken;
            return "user:" + prefix;
        }
        if (cartId != null && !cartId.isBlank()) {
            return "guest:" + cartId;
        }
        return "guest:anonymous";
    }

    @GetMapping("/admin/stats/revenue")
    public ResponseEntity<List<RevenueStats>> getRevenueStats(@RequestParam(defaultValue = "7") int days) {
        List<RevenueStats> stats = orderService.getRevenueStats(days);
        return new ResponseEntity<List<RevenueStats>>(
                stats,
                headerGenerator.getHeadersForSuccessGetMethod(),
                HttpStatus.OK);
    }

    @GetMapping("/user/{userId}")
    @Transactional(readOnly = true)
    public ResponseEntity<org.springframework.data.domain.Page<OrderDTO>> getOrdersByUserId(
            @PathVariable Long userId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        
        org.springframework.data.domain.Pageable pageable = org.springframework.data.domain.PageRequest.of(
                page, size, org.springframework.data.domain.Sort.by("orderedDate").descending());
        
        org.springframework.data.domain.Page<OrderDTO> orders = orderService.getOrdersByUserId(userId, pageable)
                .map(OrderMapper::toDTO);
        return ResponseEntity.ok(orders);
    }

    @GetMapping("/{id}")
    @Transactional(readOnly = true)
    public ResponseEntity<OrderDTO> getOrderById(@PathVariable Long id) {
        return orderService.getOrderById(id)
                .map(OrderMapper::toDTO)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
}
