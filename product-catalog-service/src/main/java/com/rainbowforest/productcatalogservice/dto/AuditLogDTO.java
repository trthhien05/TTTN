package com.rainbowforest.productcatalogservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AuditLogDTO {
    private String action;
    private String serviceName;
    private String entityName;
    private String entityId;
    private String actionBy;
    private Object details;
    private LocalDateTime timestamp;
}
