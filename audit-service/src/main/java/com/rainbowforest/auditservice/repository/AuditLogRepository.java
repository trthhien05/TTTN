package com.rainbowforest.auditservice.repository;

import com.rainbowforest.auditservice.entity.AuditLog;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AuditLogRepository extends MongoRepository<AuditLog, String> {
    List<AuditLog> findAllByOrderByTimestampDesc();
    List<AuditLog> findByServiceName(String serviceName);
    List<AuditLog> findByEntityName(String entityName);
}
