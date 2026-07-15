package com.rainbowforest.paymentservice.service;

import com.rainbowforest.paymentservice.config.VnPayConfig;
import com.rainbowforest.paymentservice.util.HMACUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.text.SimpleDateFormat;
import java.util.*;

@Service
public class VnPayService {

    @Autowired
    private VnPayConfig vnPayConfig;

    /**
     * Tạo URL thanh toán VNPay
     */
    public String createPaymentUrl(Long amount, String orderId, String orderInfo, String ipAddr) throws Exception {
        String vnpVersion = vnPayConfig.getVersion() != null ? vnPayConfig.getVersion() : "2.1.0";
        String vnpCommand = "pay";
        String vnpTmnCode = vnPayConfig.getTmnCode();
        String vnpLocale = "vn";
        String vnpCurrCode = "VND";
        String vnpTxnRef = orderId + "_" + System.currentTimeMillis(); 
        String vnpOrderInfo = orderInfo;
        String vnpOrderType = "other";
        Long vnpAmount = amount * 100;

        Calendar cld = Calendar.getInstance(TimeZone.getTimeZone("Asia/Ho_Chi_Minh"));
        SimpleDateFormat formatter = new SimpleDateFormat("yyyyMMddHHmmss");
        String vnpCreateDate = formatter.format(cld.getTime());

        cld.add(Calendar.MINUTE, 15);
        String vnpExpireDate = formatter.format(cld.getTime());

        Map<String, String> vnpParams = new HashMap<>(); 
        vnpParams.put("vnp_Version", vnpVersion);
        vnpParams.put("vnp_Command", vnpCommand);
        vnpParams.put("vnp_TmnCode", vnpTmnCode);
        vnpParams.put("vnp_Amount", String.valueOf(vnpAmount));
        vnpParams.put("vnp_CurrCode", vnpCurrCode);
        vnpParams.put("vnp_TxnRef", vnpTxnRef);
        vnpParams.put("vnp_OrderInfo", vnpOrderInfo);
        vnpParams.put("vnp_OrderType", vnpOrderType);
        vnpParams.put("vnp_Locale", vnpLocale);
        vnpParams.put("vnp_ReturnUrl", vnPayConfig.getReturnUrl());
        
        String finalIpAddr = "14.226.24.2"; 
        vnpParams.put("vnp_IpAddr", finalIpAddr);
        vnpParams.put("vnp_CreateDate", vnpCreateDate);
        vnpParams.put("vnp_ExpireDate", vnpExpireDate);

        // Code chuẩn từ tài liệu Java VNPay 2.1.0
        List<String> fieldNames = new ArrayList<>(vnpParams.keySet());
        Collections.sort(fieldNames);
        StringBuilder hashData = new StringBuilder();
        StringBuilder query = new StringBuilder();
        for (String fieldName : fieldNames) {
            String fieldValue = vnpParams.get(fieldName);
            if ((fieldValue != null) && (fieldValue.length() > 0)) {
                if (hashData.length() > 0) {
                    hashData.append('&');
                    query.append('&');
                }
                hashData.append(fieldName);
                hashData.append('=');
                hashData.append(URLEncoder.encode(fieldValue, StandardCharsets.US_ASCII.toString()));
                
                query.append(URLEncoder.encode(fieldName, StandardCharsets.UTF_8.toString()).replace("+", "%20"));
                query.append('=');
                query.append(URLEncoder.encode(fieldValue, StandardCharsets.UTF_8.toString()).replace("+", "%20"));
            }
        }
        
        String queryUrl = query.toString();
        String vnpSecureHash = HMACUtil.HmacSHA512(hashData.toString(), vnPayConfig.getHashSecret().trim());
        
        System.out.println("========== VNPay DEBUG ==========");
        System.out.println("TmnCode đang dùng: " + vnpTmnCode);
        System.out.println("VNPay Hash Data: " + hashData.toString());
        System.out.println("VNPay Hash Result: " + vnpSecureHash);
        System.out.println("=================================");
        
        return vnPayConfig.getEndpoint() + "?" + queryUrl + "&vnp_SecureHash=" + vnpSecureHash;
    }

    /**
     * Xác thực chữ ký VNPay trả về
     */
    public boolean validateReturn(Map<String, String> params) throws Exception {
        String receivedHash = params.get("vnp_SecureHash");
        if (receivedHash == null) return false;

        Map<String, String> sortedParams = new HashMap<>(params);
        sortedParams.remove("vnp_SecureHash");
        sortedParams.remove("vnp_SecureHashType");

        List<String> fieldNames = new ArrayList<>(sortedParams.keySet());
        Collections.sort(fieldNames);
        StringBuilder hashData = new StringBuilder();
        for (String fieldName : fieldNames) {
            String fieldValue = sortedParams.get(fieldName);
            if ((fieldValue != null) && (fieldValue.length() > 0)) {
                if (hashData.length() > 0) {
                    hashData.append('&');
                }
                hashData.append(fieldName);
                hashData.append('=');
                hashData.append(URLEncoder.encode(fieldValue, StandardCharsets.US_ASCII.toString()));
            }
        }

        String computedHash = HMACUtil.HmacSHA512(hashData.toString(), vnPayConfig.getHashSecret().trim());
        return computedHash.equalsIgnoreCase(receivedHash);
    }
}
