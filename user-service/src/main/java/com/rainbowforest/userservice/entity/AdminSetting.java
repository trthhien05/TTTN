package com.rainbowforest.userservice.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "admin_settings")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AdminSetting {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Builder.Default
    @Column(name = "theme")
    private String theme = "dark";

    @Builder.Default
    @Column(name = "email_notifications")
    private boolean emailNotifications = true;

    @Builder.Default
    @Column(name = "browser_notifications")
    private boolean browserNotifications = true;

    @Builder.Default
    @Column(name = "order_updates")
    private boolean orderUpdates = true;

    @Builder.Default
    @Column(name = "security_alerts")
    private boolean securityAlerts = true;

    @Builder.Default
    @Column(name = "maintenance_mode")
    private boolean maintenanceMode = false;

    @Builder.Default
    @Column(name = "language")
    private String language = "English (US)";

    @Builder.Default
    @Column(name = "automatic_backups")
    private boolean automaticBackups = false;

    @Builder.Default
    @Column(name = "two_factor_auth")
    private boolean twoFactorAuth = false;
}
