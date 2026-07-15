package com.rainbowforest.paymentservice.controller;

import com.rainbowforest.paymentservice.entity.Payment;
import com.rainbowforest.paymentservice.service.MomoService;
import com.fasterxml.jackson.core.type.TypeReference;
import com.rainbowforest.paymentservice.service.PaymentService;
import com.rainbowforest.paymentservice.service.VnPayService;
import com.rainbowforest.paymentservice.service.ZaloPayService;
import com.rainbowforest.paymentservice.util.HMACUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.math.BigDecimal;
import java.net.URLEncoder;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/payments")
public class PaymentController {

    @Autowired
    private MomoService momoService;

    @Autowired
    private ZaloPayService zaloPayService;

    @Autowired
    private VnPayService vnPayService;

    @Autowired
    private PaymentService paymentService;

    @Autowired
    private com.rainbowforest.paymentservice.config.ZaloPayConfig zaloPayConfig;

    @Autowired
    private com.rainbowforest.paymentservice.service.PaymentEventProducer paymentEventProducer;

    // ─── MoMo ────────────────────────────────────────────

    @PostMapping("/momo/create")
    public ResponseEntity<?> createMomoPayment(@RequestBody Map<String, Object> request) {
        try {
            Long amount = new java.math.BigDecimal(request.get("amount").toString()).longValue();
            String orderId = request.get("orderId").toString();
            String orderInfo = request.get("orderInfo").toString().replace("#", "");
            String customerEmail = request.getOrDefault("customerEmail", "customer@example.com").toString();

            // Save pending payment to keep customer email
            Payment payment = paymentService.getPaymentByOrderId(Long.parseLong(orderId)).orElse(new Payment());
            payment.setOrderId(Long.parseLong(orderId));
            payment.setAmount(new BigDecimal(amount));
            payment.setCustomerEmail(customerEmail);
            payment.setPaymentMethod("MOMO");
            payment.setStatus("PENDING");
            payment.setTransactionDate(LocalDateTime.now());
            paymentService.savePayment(payment);

            return ResponseEntity.ok(momoService.createPayment(amount, orderId, orderInfo));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/momo/ipn")
    public ResponseEntity<?> momoIPN(@RequestBody Map<String, Object> body) {
        System.out.println("MoMo IPN: " + body);
        try {
            String rawOrderId = String.valueOf(body.get("orderId"));
            String orderId = rawOrderId.contains("_") ? rawOrderId.split("_")[0] : rawOrderId;
            String transId = String.valueOf(body.get("transId"));
            BigDecimal amount = new BigDecimal(String.valueOf(body.get("amount")));
            int resultCode = Integer.parseInt(String.valueOf(body.get("resultCode")));
            
            Payment payment = paymentService.getPaymentByOrderId(Long.parseLong(orderId))
                    .orElse(new Payment());
            
            payment.setOrderId(Long.parseLong(orderId));
            payment.setTransactionId(transId);
            payment.setAmount(amount);
            payment.setPaymentMethod("MOMO");
            payment.setRawResponse(new com.fasterxml.jackson.databind.ObjectMapper().writeValueAsString(body));
            payment.setTransactionDate(LocalDateTime.now());

            if (momoService.verifySignature(body)) {
                if (resultCode == 0) {
                    payment.setStatus("COMPLETED");
                    paymentEventProducer.sendPaymentSuccess(payment);
                } else {
                    payment.setStatus("FAILED");
                    paymentEventProducer.sendPaymentFailed(payment);
                }
                paymentService.savePayment(payment);
                return ResponseEntity.ok(Map.of("status", "OK"));
            } else {
                payment.setStatus("INVALID_SIGNATURE");
                paymentService.savePayment(payment);
                System.err.println("Invalid MoMo signature for IPN");
                return ResponseEntity.badRequest().body(Map.of("error", "Invalid signature"));
            }
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(e.getMessage());
        }
    }

    @GetMapping("/momo/return")
    public void momoReturn(@RequestParam Map<String, Object> params, HttpServletResponse response) throws Exception {
        System.out.println("MoMo Return: " + params);
        try {
            boolean valid = momoService.verifySignature(params);
            String resultCode = String.valueOf(params.getOrDefault("resultCode", "99"));
            String rawOrderId = String.valueOf(params.getOrDefault("orderId", ""));
            String orderId = rawOrderId.contains("_") ? rawOrderId.split("_")[0] : rawOrderId;
            String transId = String.valueOf(params.getOrDefault("transId", ""));
            String amount = String.valueOf(params.getOrDefault("amount", "0"));

            if (valid && "0".equals(resultCode)) {
                paymentService.getPaymentByOrderId(Long.parseLong(orderId)).ifPresent(p -> {
                    p.setStatus("COMPLETED");
                    p.setTransactionId(transId);
                    paymentService.savePayment(p);
                    System.out.println("🚀 [Payment] Sending SUCCESS event to Kafka for Order #" + orderId + " (Method: MOMO)");
                    paymentEventProducer.sendPaymentSuccess(p);
                });
                response.sendRedirect("http://localhost:3001/payment/callback?status=success"
                        + "&method=momo&orderId=" + orderId + "&amount=" + amount);
            } else {
                response.sendRedirect("http://localhost:3001/payment/callback?status=failed"
                        + "&method=momo&code=" + resultCode);
            }
        } catch (Exception e) {
            response.sendRedirect("http://localhost:3001/payment/callback?status=error&message=" + e.getMessage());
        }
    }

    // ─── VNPay ───────────────────────────────────────────

    @PostMapping("/vnpay/create")
    public ResponseEntity<?> createVnPayPayment(
            @RequestBody Map<String, Object> request,
            HttpServletRequest httpRequest) {
        try {
            Long amount = new java.math.BigDecimal(request.get("amount").toString()).longValue();
            String orderId = request.get("orderId").toString();
            String orderInfo = request.get("orderInfo") != null
                    ? request.get("orderInfo").toString()
                    : "Thanh toan don hang " + orderId + " - Kyubee";
            String customerEmail = request.getOrDefault("customerEmail", "customer@example.com").toString();

            // Save pending payment
            Payment payment = paymentService.getPaymentByOrderId(Long.parseLong(orderId)).orElse(new Payment());
            payment.setOrderId(Long.parseLong(orderId));
            payment.setAmount(new BigDecimal(amount));
            payment.setCustomerEmail(customerEmail);
            payment.setPaymentMethod("VNPAY");
            payment.setStatus("PENDING");
            payment.setTransactionDate(LocalDateTime.now());
            paymentService.savePayment(payment);

            String ipAddr = httpRequest.getHeader("X-Forwarded-For");
            if (ipAddr == null || ipAddr.isEmpty() || "0:0:0:0:0:0:0:1".equals(ipAddr)) {
                ipAddr = "127.0.0.1";
            }

            String paymentUrl = vnPayService.createPaymentUrl(amount, orderId, orderInfo, ipAddr);
            return ResponseEntity.ok(Map.of("paymentUrl", paymentUrl));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/vnpay/return")
    public void vnPayReturn(
            @RequestParam Map<String, String> params,
            HttpServletResponse response) throws Exception {
        try {
            boolean valid = vnPayService.validateReturn(params);
            String responseCode = params.getOrDefault("vnp_ResponseCode", "99");
            String vnpTxnRef = params.getOrDefault("vnp_TxnRef", "");
            String orderId = vnpTxnRef.contains("_") ? vnpTxnRef.split("_")[0] : vnpTxnRef;
            String transId = params.getOrDefault("vnp_TransactionNo", "");
            String amount = params.getOrDefault("vnp_Amount", "0");

            if (valid && "00".equals(responseCode)) {
                paymentService.getPaymentByOrderId(Long.parseLong(orderId)).ifPresent(p -> {
                    p.setStatus("COMPLETED");
                    p.setTransactionId(transId);
                    paymentService.savePayment(p);
                    System.out.println("🚀 [Payment] Sending SUCCESS event to Kafka for Order #" + orderId + " (Method: VNPAY)");
                    paymentEventProducer.sendPaymentSuccess(p);
                });
                response.sendRedirect("http://localhost:3001/payment/callback?status=success"
                        + "&method=vnpay&orderId=" + orderId + "&amount=" + amount);
            } else {
                response.sendRedirect("http://localhost:3001/payment/callback?status=failed"
                        + "&method=vnpay&code=" + responseCode);
            }
        } catch (Exception e) {
            e.printStackTrace();
            response.sendRedirect("http://localhost:3001/payment/callback?status=error&message=" + URLEncoder.encode(e.getMessage() != null ? e.getMessage() : "Internal Server Error", "UTF-8"));
        }
    }

    @GetMapping("/vnpay/ipn")
    public ResponseEntity<?> vnPayIPN(@RequestParam Map<String, String> params) {
        System.out.println("VNPay IPN: " + params);
        try {
            String vnpTxnRef = params.getOrDefault("vnp_TxnRef", "");
            String orderId = vnpTxnRef.contains("_") ? vnpTxnRef.split("_")[0] : vnpTxnRef;
            String transId = params.getOrDefault("vnp_TransactionNo", "");
            BigDecimal amount = new BigDecimal(params.getOrDefault("vnp_Amount", "0")).divide(new BigDecimal(100));
            String responseCode = params.getOrDefault("vnp_ResponseCode", "");

            Payment payment = paymentService.getPaymentByOrderId(Long.parseLong(orderId))
                    .orElse(new Payment());
            
            payment.setOrderId(Long.parseLong(orderId));
            payment.setTransactionId(transId);
            payment.setAmount(amount);
            payment.setPaymentMethod("VNPAY");
            payment.setRawResponse(new com.fasterxml.jackson.databind.ObjectMapper().writeValueAsString(params));
            payment.setTransactionDate(LocalDateTime.now());

            boolean valid = vnPayService.validateReturn(params);
            if (valid) {
                if ("00".equals(responseCode)) {
                    payment.setStatus("COMPLETED");
                    paymentEventProducer.sendPaymentSuccess(payment);
                    paymentService.savePayment(payment);
                    return ResponseEntity.ok(Map.of("RspCode", "00", "Message", "Confirm Success"));
                } else {
                    payment.setStatus("FAILED");
                    paymentEventProducer.sendPaymentFailed(payment);
                    paymentService.savePayment(payment);
                    return ResponseEntity.ok(Map.of("RspCode", "00", "Message", "Transaction Failed"));
                }
            } else {
                payment.setStatus("INVALID_SIGNATURE");
                paymentService.savePayment(payment);
                return ResponseEntity.ok(Map.of("RspCode", "97", "Message", "Invalid Checksum"));
            }
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.ok(Map.of("RspCode", "99", "Message", "Unknown error"));
        }
    }

    // ─── ZaloPay ─────────────────────────────────────────

    @PostMapping("/zalopay/create")
    public ResponseEntity<?> createZaloPayOrder(@RequestBody Map<String, Object> request) {
        try {
            Long amount = Long.parseLong(request.get("amount").toString());
            String description = request.get("description").toString();
            String orderId = request.get("orderId").toString();
            String customerEmail = request.getOrDefault("customerEmail", "customer@example.com").toString();

            // Save pending payment
            Payment payment = paymentService.getPaymentByOrderId(Long.parseLong(orderId)).orElse(new Payment());
            payment.setOrderId(Long.parseLong(orderId));
            payment.setAmount(new BigDecimal(amount));
            payment.setCustomerEmail(customerEmail);
            payment.setPaymentMethod("ZALOPAY");
            payment.setStatus("PENDING");
            payment.setTransactionDate(LocalDateTime.now());
            paymentService.savePayment(payment);

            return ResponseEntity.ok(zaloPayService.createOrder(amount, description));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/zalopay/callback")
    public ResponseEntity<?> zalopayCallback(@RequestBody Map<String, Object> body) {
        try {
            String data = body.get("data").toString();
            String mac = body.get("mac").toString();
            String expectedMac = HMACUtil.HmacSHA256(data, zaloPayConfig.getKey2());

            com.fasterxml.jackson.databind.ObjectMapper mapper = new com.fasterxml.jackson.databind.ObjectMapper();
            Map<String, Object> dataMap = mapper.readValue(data, new TypeReference<>() {});
            String appTransId = dataMap.get("app_trans_id").toString();
            String orderIdStr = appTransId.split("_")[0];
            String transId = dataMap.get("zp_trans_id") != null ? dataMap.get("zp_trans_id").toString() : "N/A";
            BigDecimal amount = new BigDecimal(dataMap.get("amount").toString());

            Payment payment = paymentService.getPaymentByOrderId(Long.parseLong(orderIdStr))
                    .orElse(new Payment());
            payment.setOrderId(Long.parseLong(orderIdStr));
            payment.setTransactionId(transId);
            payment.setAmount(amount);
            payment.setPaymentMethod("ZALOPAY");
            payment.setRawResponse(data);
            payment.setTransactionDate(LocalDateTime.now());

            if (mac.equals(expectedMac)) {
                payment.setStatus("COMPLETED");
                paymentEventProducer.sendPaymentSuccess(payment);
                paymentService.savePayment(payment);
                return ResponseEntity.ok(Map.of("return_code", 1, "return_message", "success"));
            } else {
                payment.setStatus("INVALID_SIGNATURE");
                paymentService.savePayment(payment);
                return ResponseEntity.badRequest().body(Map.of("return_code", -1, "return_message", "invalid mac"));
            }
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(e.getMessage());
        }
    }

    // ─── Admin Endpoints ─────────────────────────────────

    @GetMapping("/admin/all")
    public ResponseEntity<?> getAllPayments(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "ALL") String status,
            @RequestParam(defaultValue = "ALL") String method,
            @RequestParam(required = false) String query,
            @RequestParam(defaultValue = "id,desc") String sort) {
        
        String[] sortParams = sort.split(",");
        Sort sortObj = Sort.by(sortParams[1].equalsIgnoreCase("desc") ? Sort.Direction.DESC : Sort.Direction.ASC, sortParams[0]);
        
        return ResponseEntity.ok(paymentService.getAllPayments(status, method, query, PageRequest.of(page, size, sortObj)));
    }

    @GetMapping("/admin/stats")
    public ResponseEntity<?> getPaymentStats() {
        return ResponseEntity.ok(paymentService.getPaymentStats());
    }

    @GetMapping("/admin/{id}")
    public ResponseEntity<?> getPaymentById(@PathVariable Long id) {
        return paymentRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/admin/{id}/status")
    public ResponseEntity<?> updatePaymentStatus(@PathVariable Long id, @RequestBody Map<String, String> payload) {
        System.out.println("====== UPDATE PAYMENT STATUS START ======");
        System.out.println("ID: " + id + ", Payload: " + payload);
        try {
            Optional<Payment> optionalPayment = paymentRepository.findById(id);
            if (optionalPayment.isEmpty()) {
                System.out.println("Payment not found with ID: " + id);
                return ResponseEntity.notFound().build();
            }

            Payment payment = optionalPayment.get();
            String newStatus = payload.get("status");

            if (newStatus == null || newStatus.trim().isEmpty()) {
                System.out.println("Status is empty!");
                return ResponseEntity.badRequest().body(Map.of("error", "Status is required"));
            }

            String oldStatus = payment.getStatus();
            System.out.println("Old Status: " + oldStatus + ", New Status: " + newStatus);
            payment.setStatus(newStatus.toUpperCase());
            paymentRepository.save(payment);
            System.out.println("Saved payment to DB");

            // If updated to COMPLETED, notify order service
            if ("COMPLETED".equalsIgnoreCase(payment.getStatus()) && !"COMPLETED".equalsIgnoreCase(oldStatus)) {
                System.out.println("Sending payment success event");
                paymentEventProducer.sendPaymentSuccess(payment);
            } else if ("FAILED".equalsIgnoreCase(payment.getStatus()) && !"FAILED".equalsIgnoreCase(oldStatus)) {
                System.out.println("Sending payment failed event");
                paymentEventProducer.sendPaymentFailed(payment);
            }

            System.out.println("====== UPDATE PAYMENT STATUS SUCCESS ======");
            return ResponseEntity.ok(Map.of("message", "Payment status updated successfully"));
        } catch (Throwable t) {
            System.out.println("CRITICAL ERROR IN UPDATE PAYMENT STATUS:");
            t.printStackTrace();
            return ResponseEntity.internalServerError().body(Map.of("error", t.toString(), "message", t.getMessage()));
        }
    }

    @Autowired
    private com.rainbowforest.paymentservice.repository.PaymentRepository paymentRepository;
}
