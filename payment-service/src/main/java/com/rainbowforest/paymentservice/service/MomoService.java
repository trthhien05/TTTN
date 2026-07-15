package com.rainbowforest.paymentservice.service;

import com.rainbowforest.paymentservice.util.HMACUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.Map;

@Service
public class MomoService {

    @Autowired
    private com.rainbowforest.paymentservice.config.MomoConfig momoConfig;

    private final RestTemplate restTemplate = new RestTemplate();

    public Map<String, Object> createPayment(Long amount, String orderId, String orderInfo) throws Exception {
        String requestId = String.valueOf(System.currentTimeMillis());
        String uniqueOrderId = orderId + "_" + System.currentTimeMillis();
        String requestType = "captureWallet";
        String extraData = "";

        String partnerCode = momoConfig.getPartnerCode().trim();
        String accessKey = momoConfig.getAccessKey().trim();
        String secretKey = momoConfig.getSecretKey().trim();
        String ipnUrl = momoConfig.getIpnUrl().trim();
        String returnUrl = momoConfig.getReturnUrl().trim();

        // Raw: accessKey=$accessKey&amount=$amount&extraData=$extraData&ipnUrl=$ipnUrl&orderId=$orderId&orderInfo=$orderInfo&partnerCode=$partnerCode&redirectUrl=$redirectUrl&requestId=$requestId&requestType=$requestType
        String rawSignature = "accessKey=" + accessKey +
                "&amount=" + amount +
                "&extraData=" + extraData +
                "&ipnUrl=" + ipnUrl +
                "&orderId=" + uniqueOrderId +
                "&orderInfo=" + orderInfo +
                "&partnerCode=" + partnerCode +
                "&redirectUrl=" + returnUrl +
                "&requestId=" + requestId +
                "&requestType=" + requestType;

        System.out.println("DEBUG: MoMo Raw Signature String: [" + rawSignature + "]");
        
        String signature = HMACUtil.HmacSHA256(rawSignature, secretKey);

        Map<String, Object> payload = new HashMap<>();
        payload.put("partnerCode", momoConfig.getPartnerCode());
        payload.put("accessKey", momoConfig.getAccessKey());
        payload.put("requestId", requestId);
        payload.put("amount", amount);
        payload.put("orderId", uniqueOrderId);
        payload.put("orderInfo", orderInfo);
        payload.put("redirectUrl", momoConfig.getReturnUrl());
        payload.put("ipnUrl", momoConfig.getIpnUrl());
        payload.put("extraData", extraData);
        payload.put("requestType", requestType);
        payload.put("signature", signature);
        payload.put("lang", "vi");

        if (momoConfig.getEndpoint() == null || momoConfig.getEndpoint().isBlank()) {
            throw new RuntimeException("Momo endpoint is not configured.");
        }

        HttpMethod method = HttpMethod.POST;
        ResponseEntity<Map<String, Object>> response = restTemplate.exchange(
            momoConfig.getEndpoint(),
            method,
            new HttpEntity<>(payload),
            new ParameterizedTypeReference<Map<String, Object>>() {}
        );
        return response.getBody();
    }

    private String getSafeString(Map<String, Object> params, String key) {
        Object value = params.get(key);
        if (value == null) return "";
        return String.valueOf(value);
    }

    public boolean verifySignature(Map<String, Object> params) throws Exception {
        String signature = (String) params.get("signature");
        if (signature == null) return false;
        
        // build raw signature
        String rawSignature = "accessKey=" + momoConfig.getAccessKey() +
                "&amount=" + getSafeString(params, "amount") +
                "&extraData=" + getSafeString(params, "extraData") +
                "&message=" + getSafeString(params, "message") +
                "&orderId=" + getSafeString(params, "orderId") +
                "&orderInfo=" + getSafeString(params, "orderInfo") +
                "&orderType=" + getSafeString(params, "orderType") +
                "&partnerCode=" + getSafeString(params, "partnerCode") +
                "&payType=" + getSafeString(params, "payType") +
                "&requestId=" + getSafeString(params, "requestId") +
                "&responseTime=" + getSafeString(params, "responseTime") +
                "&resultCode=" + getSafeString(params, "resultCode") +
                "&transId=" + getSafeString(params, "transId");

        String expectedSignature = HMACUtil.HmacSHA256(rawSignature, momoConfig.getSecretKey());
        return expectedSignature.equalsIgnoreCase(signature);
    }

    public Map<String, Object> queryPaymentStatus(String orderId) throws Exception {
        String requestId = String.valueOf(System.currentTimeMillis());
        
        // Raw: accessKey=$accessKey&orderId=$orderId&partnerCode=$partnerCode&requestId=$requestId
        String rawSignature = "accessKey=" + momoConfig.getAccessKey() +
                "&orderId=" + orderId +
                "&partnerCode=" + momoConfig.getPartnerCode() +
                "&requestId=" + requestId;

        String signature = HMACUtil.HmacSHA256(rawSignature, momoConfig.getSecretKey());

        Map<String, Object> payload = new HashMap<>();
        payload.put("partnerCode", momoConfig.getPartnerCode());
        payload.put("requestId", requestId);
        payload.put("orderId", orderId);
        payload.put("signature", signature);
        payload.put("lang", "vi");

        String queryEndpoint = momoConfig.getEndpoint().replace("/create", "/query");
        
        ResponseEntity<Map<String, Object>> response = restTemplate.exchange(
            queryEndpoint,
            HttpMethod.POST,
            new HttpEntity<>(payload),
            new ParameterizedTypeReference<Map<String, Object>>() {}
        );
        return response.getBody();
    }
}
