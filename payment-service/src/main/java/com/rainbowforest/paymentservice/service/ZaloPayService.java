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
import java.text.SimpleDateFormat;
import java.util.Date;

@Service
public class ZaloPayService {

    @Autowired
    private com.rainbowforest.paymentservice.config.ZaloPayConfig zaloPayConfig;

    private final RestTemplate restTemplate = new RestTemplate();

    public Map<String, Object> createOrder(Long amount, String description) throws Exception {
        String appTransId = new SimpleDateFormat("yyMMdd").format(new Date()) + "_" + System.currentTimeMillis();
        String appUser = "demo_user";
        long appTime = System.currentTimeMillis();
        String embedData = "{\"redirecturl\": \"" + zaloPayConfig.getReturnUrl() + "\"}";
        String item = "[]";

        // Raw: app_id|app_trans_id|app_user|amount|app_time|embed_data|item
        String raw = zaloPayConfig.getAppId() + "|" + appTransId + "|" + appUser + "|" + amount + "|" + appTime + "|" + embedData + "|" + item;
        String mac = HMACUtil.HmacSHA256(raw, zaloPayConfig.getKey1());

        Map<String, Object> payload = new HashMap<>();
        payload.put("app_id", Integer.parseInt(zaloPayConfig.getAppId()));
        payload.put("app_trans_id", appTransId);
        payload.put("app_user", appUser);
        payload.put("app_time", appTime);
        payload.put("amount", amount);
        payload.put("item", item);
        payload.put("embed_data", embedData);
        payload.put("description", description);
        payload.put("callback_url", zaloPayConfig.getCallbackUrl());
        payload.put("mac", mac);

        if (zaloPayConfig.getEndpoint() == null || zaloPayConfig.getEndpoint().isBlank()) {
            throw new RuntimeException("ZaloPay endpoint is not configured.");
        }

        HttpMethod method = HttpMethod.POST;
        ResponseEntity<Map<String, Object>> response = restTemplate.exchange(
            zaloPayConfig.getEndpoint(),
            method,
            new HttpEntity<>(payload),
            new ParameterizedTypeReference<Map<String, Object>>() {}
        );
        return response.getBody();
    }
}
