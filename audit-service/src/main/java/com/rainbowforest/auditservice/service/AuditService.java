package com.rainbowforest.auditservice.service;

import com.rainbowforest.auditservice.entity.AuditLog;
import java.util.List;

public interface AuditService {
    AuditLog saveLog(AuditLog log);
    List<AuditLog> getAllLogs();
    List<AuditLog> getLogsByService(String serviceName);
}
