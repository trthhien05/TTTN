package com.rainbowforest.recommendationservice.config;

import feign.RequestInterceptor;
import feign.RequestTemplate;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

@Configuration
public class FeignConfig {

    @Bean
    public RequestInterceptor requestInterceptor() {
        return new RequestInterceptor() {
            @Override
            public void apply(RequestTemplate template) {
                ServletRequestAttributes attributes = (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
                if (attributes != null) {
                    HttpServletRequest request = attributes.getRequest();
                    Cookie[] cookies = request.getCookies();
                    if (cookies != null) {
                        StringBuilder cookieHeader = new StringBuilder();
                        for (Cookie cookie : cookies) {
                            if (cookieHeader.length() > 0) {
                                cookieHeader.append("; ");
                            }
                            cookieHeader.append(cookie.getName()).append("=").append(cookie.getValue());
                        }
                        template.header("Cookie", cookieHeader.toString());
                    }
                }
            }
        };
    }
}
