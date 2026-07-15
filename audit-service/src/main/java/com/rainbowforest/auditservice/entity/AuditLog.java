package com.rainbowforest.auditservice.entity;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

@Document(collection = "audit_logs")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AuditLog {
    @Id
    private String id;
    private String action; // CREATE, UPDATE, DELETE, BULK_DELETE, etc.
    private String serviceName; // BRAND-SERVICE, CATEGORY-SERVICE, etc.
    private String entityName; // Brand, Category, Product
    private String entityId;
    private String actionBy; // User ID or Username
    private Object details; // Can be a map of changes or small JSON
    private LocalDateTime timestamp;
}
