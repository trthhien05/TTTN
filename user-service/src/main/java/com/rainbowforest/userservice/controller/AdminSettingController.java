package com.rainbowforest.userservice.controller;

import com.rainbowforest.userservice.entity.AdminSetting;
import com.rainbowforest.userservice.entity.User;
import com.rainbowforest.userservice.repository.AdminSettingRepository;
import com.rainbowforest.userservice.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.Objects;
import java.util.Optional;

@RestController
@RequestMapping("/accounts/api/admin/settings")
public class AdminSettingController {

    @Autowired
    private AdminSettingRepository adminSettingRepository;

    @Autowired
    private UserService userService;

    @GetMapping
    @SuppressWarnings("null")
    public ResponseEntity<?> getSettings() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || "anonymousUser".equals(auth.getPrincipal())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        String username = (String) auth.getPrincipal();
        User user = userService.getUserByName(username);

        if (user == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();

        AdminSetting settings = adminSettingRepository.findByUser(user)
                .orElseGet(() -> {
                    AdminSetting newSettings = AdminSetting.builder()
                            .user(user)
                            .theme("dark")
                            .emailNotifications(true)
                            .browserNotifications(true)
                            .orderUpdates(true)
                            .securityAlerts(true)
                            .maintenanceMode(false)
                            .language("English (US)")
                            .automaticBackups(false)
                            .twoFactorAuth(false)
                            .build();
                    AdminSetting savedSettings = Objects.requireNonNull(adminSettingRepository.save(newSettings));
                    return savedSettings;
                });

        return ResponseEntity.ok(settings);
    }

    @PutMapping
    @SuppressWarnings("null")
    public ResponseEntity<?> updateSettings(@RequestBody Map<String, Object> data) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || "anonymousUser".equals(auth.getPrincipal())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        String username = (String) auth.getPrincipal();
        User user = userService.getUserByName(username);

        if (user == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();

        Optional<AdminSetting> settingsOpt = adminSettingRepository.findByUser(user);
        AdminSetting settings = settingsOpt.orElseGet(() -> {
            return AdminSetting.builder().user(user).build();
        });
        
        Objects.requireNonNull(settings);

        if (data.containsKey("theme")) settings.setTheme((String) data.get("theme"));
        if (data.containsKey("emailNotifications")) settings.setEmailNotifications((boolean) data.get("emailNotifications"));
        if (data.containsKey("browserNotifications")) settings.setBrowserNotifications((boolean) data.get("browserNotifications"));
        if (data.containsKey("orderUpdates")) settings.setOrderUpdates((boolean) data.get("orderUpdates"));
        if (data.containsKey("securityAlerts")) settings.setSecurityAlerts((boolean) data.get("securityAlerts"));
        if (data.containsKey("maintenanceMode")) settings.setMaintenanceMode((boolean) data.get("maintenanceMode"));
        if (data.containsKey("language")) settings.setLanguage((String) data.get("language"));
        if (data.containsKey("automaticBackups")) settings.setAutomaticBackups((boolean) data.get("automaticBackups"));
        if (data.containsKey("twoFactorAuth")) settings.setTwoFactorAuth((boolean) data.get("twoFactorAuth"));

        adminSettingRepository.save(settings);
        return ResponseEntity.ok("Settings updated successfully");
    }

    @GetMapping("/public/maintenance-status")
    public ResponseEntity<?> getMaintenanceStatus() {
        boolean isMaintenance = adminSettingRepository.findAll().stream()
                .anyMatch(AdminSetting::isMaintenanceMode);
        return ResponseEntity.ok(Map.of("maintenanceMode", isMaintenance));
    }
}
