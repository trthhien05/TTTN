package com.rainbowforest.orderservice.controller;

import com.rainbowforest.orderservice.service.CartService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;
import jakarta.servlet.http.HttpServletRequest;

@RestController
@RequestMapping("/cart")
public class CartController {

    @Autowired
    CartService cartService;

    /** GET /api/cart — lấy giỏ hàng theo cartId (cookie/userId) */
    @GetMapping
    public ResponseEntity<?> getCart(@RequestHeader(value = "X-Cart-Id", required = false) String cartId,
                                     @CookieValue(value = "auth_token", required = false) String authToken) {
        String key = resolveCartKey(cartId, authToken);
        List<Object> cart = cartService.getCart(key);
        return ResponseEntity.ok(Map.of("items", cart, "cartId", key));
    }

    /** POST /api/cart/add?productId=1&quantity=2 — thêm sản phẩm (no variant) */
    @PostMapping("/add")
    public ResponseEntity<?> addItemToCart(
            @RequestParam("productId") Long productId,
            @RequestParam(value = "quantity", defaultValue = "1") Integer quantity,
            @RequestHeader(value = "X-Cart-Id", required = false) String cartId,
            @CookieValue(value = "auth_token", required = false) String authToken,
            HttpServletRequest request) {
        try {
            String key = resolveCartKey(cartId, authToken);
            if (cartService.checkIfItemIsExist(key, productId)) {
                cartService.changeItemQuantity(key, productId, quantity);
            } else {
                cartService.addItemToCart(key, productId, quantity);
            }
            List<Object> cart = cartService.getCart(key);
            return ResponseEntity.ok(Map.of("items", cart, "cartId", key, "message", "Đã thêm vào giỏ hàng!"));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    /**
     * POST /api/cart/add-with-variant — thêm sản phẩm kèm thông tin biến thể + kiểm tra tồn kho.
     * Body: { productId, quantity, variantId, attributes }
     */
    @PostMapping("/add-with-variant")
    public ResponseEntity<?> addItemWithVariant(
            @RequestBody Map<String, Object> body,
            @RequestHeader(value = "X-Cart-Id", required = false) String cartId,
            @CookieValue(value = "auth_token", required = false) String authToken) {
        try {
            Long productId = Long.parseLong(body.get("productId").toString());
            Integer quantity = body.containsKey("quantity") ? Integer.parseInt(body.get("quantity").toString()) : 1;
            Long variantId = body.containsKey("variantId") && body.get("variantId") != null
                    ? Long.parseLong(body.get("variantId").toString()) : null;
            String attributes = body.containsKey("attributes") ? (String) body.get("attributes") : null;

            String key = resolveCartKey(cartId, authToken);
            if (cartService.checkIfItemIsExist(key, productId)) {
                cartService.changeItemQuantityWithStockCheck(key, productId, quantity, variantId);
            } else {
                cartService.addItemToCartWithVariant(key, productId, quantity, variantId, attributes);
            }
            List<Object> cart = cartService.getCart(key);
            return ResponseEntity.ok(Map.of("items", cart, "cartId", key, "message", "Đã thêm vào giỏ hàng!"));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage(), "errorCode", "INSUFFICIENT_STOCK"));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    /** PUT /api/cart/update?productId=1&quantity=3 — cập nhật số lượng (có kiểm tra tồn kho nếu có variantId) */
    @PutMapping("/update")
    public ResponseEntity<?> updateItemQuantity(
            @RequestParam("productId") Long productId,
            @RequestParam("quantity") Integer quantity,
            @RequestParam(value = "variantId", required = false) Long variantId,
            @RequestHeader(value = "X-Cart-Id", required = false) String cartId,
            @CookieValue(value = "auth_token", required = false) String authToken) {
        if (quantity <= 0) {
            return ResponseEntity.badRequest().body(Map.of("error", "Số lượng phải lớn hơn 0"));
        }
        try {
            String key = resolveCartKey(cartId, authToken);
            if (variantId != null) {
                cartService.changeItemQuantityWithStockCheck(key, productId, quantity, variantId);
            } else {
                cartService.changeItemQuantity(key, productId, quantity);
            }
            return ResponseEntity.ok(Map.of("items", cartService.getCart(key), "message", "Đã cập nhật giỏ hàng"));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage(), "errorCode", "INSUFFICIENT_STOCK"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    /** DELETE /api/cart/item/{productId} — xóa một sản phẩm */
    @DeleteMapping("/item/{productId}")
    public ResponseEntity<?> removeItem(
            @PathVariable Long productId,
            @RequestHeader(value = "X-Cart-Id", required = false) String cartId,
            @CookieValue(value = "auth_token", required = false) String authToken) {
        String key = resolveCartKey(cartId, authToken);
        cartService.deleteItemFromCart(key, productId);
        return ResponseEntity.ok(Map.of("items", cartService.getCart(key), "message", "Đã xóa sản phẩm"));
    }

    /** DELETE /api/cart/clear — xóa toàn bộ giỏ hàng */
    @DeleteMapping("/clear")
    public ResponseEntity<?> clearCart(
            @RequestHeader(value = "X-Cart-Id", required = false) String cartId,
            @CookieValue(value = "auth_token", required = false) String authToken) {
        String key = resolveCartKey(cartId, authToken);
        cartService.deleteCart(key);
        return ResponseEntity.ok(Map.of("message", "Đã xóa toàn bộ giỏ hàng"));
    }

    /** GET /api/cart/count — đếm số lượng item trong giỏ */
    @GetMapping("/count")
    public ResponseEntity<?> getCartCount(
            @RequestHeader(value = "X-Cart-Id", required = false) String cartId,
            @CookieValue(value = "auth_token", required = false) String authToken) {
        String key = resolveCartKey(cartId, authToken);
        int count = cartService.getCart(key).size();
        return ResponseEntity.ok(Map.of("count", count));
    }

    /**
     * PUT /api/cart/items/{productId}/toggle — bật/tắt checkbox chọn sản phẩm thanh toán
     */
    @PutMapping("/items/{productId}/toggle")
    public ResponseEntity<?> toggleItemSelection(
            @PathVariable Long productId,
            @RequestHeader(value = "X-Cart-Id", required = false) String cartId,
            @CookieValue(value = "auth_token", required = false) String authToken) {
        try {
            String key = resolveCartKey(cartId, authToken);
            cartService.toggleItemSelection(key, productId);
            return ResponseEntity.ok(Map.of("items", cartService.getCart(key), "message", "Đã cập nhật lựa chọn"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    /**
     * Resolve cart key: nếu có auth cookie thì dùng "user:{token_prefix}",
     * ngược lại dùng cartId header (UUID từ frontend localStorage)
     */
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
}
