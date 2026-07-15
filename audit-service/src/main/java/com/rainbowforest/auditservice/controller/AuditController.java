package com.rainbowforest.auditservice.controller;

import com.rainbowforest.auditservice.entity.AuditLog;
import com.rainbowforest.auditservice.service.AuditService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/audit")
public class AuditController {

    @Autowired
    private AuditService auditService;

    @PostMapping("/logs")
    public AuditLog addLog(@RequestBody AuditLog log) {
        return auditService.saveLog(log);
    }

    @GetMapping("/logs")
    public List<AuditLog> getAllLogs() {
        return auditService.getAllLogs();
    }

    @GetMapping("/logs/service/{service}")
    public List<AuditLog> getLogsByService(@PathVariable String service) {
        return auditService.getLogsByService(service);
    }
}
