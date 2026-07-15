package com.rainbowforest.userservice.controller;

import com.rainbowforest.userservice.entity.NewsletterSubscriber;
import com.rainbowforest.userservice.repository.NewsletterRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/accounts/newsletter")
@RequiredArgsConstructor
public class NewsletterController {

    private final NewsletterRepository newsletterRepository;

    @PostMapping("/subscribe")
    public ResponseEntity<?> subscribe(@RequestBody Map<String, String> request) {
        String email = request.get("email");
        
        if (email == null || !email.contains("@")) {
            return ResponseEntity.badRequest().body(Map.of("message", "Email không hợp lệ"));
        }

        if (newsletterRepository.existsByEmail(email)) {
            return ResponseEntity.ok(Map.of("message", "Email này đã đăng ký trước đó rồi!"));
        }

        NewsletterSubscriber subscriber = NewsletterSubscriber.builder()
                .email(email)
                .build();
        
        newsletterRepository.save(subscriber);

        return ResponseEntity.ok(Map.of("message", "Đăng ký thành công! Cảm ơn bạn đã quan tâm."));
    }
}
