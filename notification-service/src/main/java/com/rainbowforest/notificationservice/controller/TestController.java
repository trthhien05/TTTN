package com.rainbowforest.notificationservice.controller;

import com.rainbowforest.notificationservice.service.EmailService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class TestController {

    @Autowired
    private EmailService emailService;

    @GetMapping("/test-email")
    public String testEmail(@RequestParam String email) {
        try {
            emailService.sendPaymentSuccessEmail(email, "TEST-123", 150000.0);
            return "✅ Request sent to Email Service! Check your inbox: " + email;
        } catch (Exception e) {
            return "❌ Error: " + e.getMessage();
        }
    }
}
