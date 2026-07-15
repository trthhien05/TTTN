package com.rainbowforest.userservice.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "audit_logs")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AuditLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String username;

    private String action; // LOGIN_SUCCESS, LOGIN_FAILURE, LOGOUT

    private String ipAddress;

    private String userAgent;

    private LocalDateTime timestamp;

    private String status; // SUCCESS, FAILURE

    private String message;
}
