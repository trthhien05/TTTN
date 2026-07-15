package com.rainbowforest.categoryservice.client;

import com.rainbowforest.categoryservice.dto.AuditLogDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

@FeignClient(name = "audit-service")
public interface AuditClient {
    @PostMapping("/v1/audit/logs")
    void sendLog(@RequestBody AuditLogDTO log);
}
