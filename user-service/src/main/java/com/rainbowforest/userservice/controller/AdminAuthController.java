package com.rainbowforest.userservice.controller;

import com.rainbowforest.userservice.config.JwtProvider;
import com.rainbowforest.userservice.entity.User;
import com.rainbowforest.userservice.entity.AuditLog;
import com.rainbowforest.userservice.entity.PasswordResetToken;
import com.rainbowforest.userservice.repository.AuditLogRepository;
import com.rainbowforest.userservice.repository.PasswordResetTokenRepository;
import com.rainbowforest.userservice.service.AuditLogService;
import com.rainbowforest.userservice.service.EmailService;
import com.rainbowforest.userservice.service.ImageService;
import com.rainbowforest.userservice.service.UserService;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@RestController
@RequestMapping("/accounts/api/admin")
public class AdminAuthController {

    @Autowired
    private UserService userService;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private AuditLogService auditLogService;

    @Autowired
    private EmailService emailService;

    @Autowired
    private PasswordResetTokenRepository tokenRepository;

    @Autowired
    private ImageService imageService;

    @Autowired
    private AuditLogRepository auditLogRepository;

    @Autowired(required = false)
    private JwtProvider jwtProvider;

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> credentials, HttpServletRequest request, HttpServletResponse response) {
        String username = credentials.get("username");
        String password = credentials.get("password");

        User user = userService.getUserByName(username);

        if (user != null && passwordEncoder.matches(password, user.getUserPassword())) {
            // Check if user is ADMIN
            if (user.getRole() != null && "ROLE_ADMIN".equals(user.getRole().getRoleName())) {
                String token = jwtProvider.generateToken(username, "ROLE_ADMIN");

                if (token == null) {
                    return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Token generation failed");
                }

                ResponseCookie cookie = ResponseCookie.from("auth_token", token)
                        .httpOnly(true)
                        .secure(false) // Set to true if using HTTPS
                        .path("/")
                        .maxAge(86400) // 1 day
                        .sameSite("Lax")
                        .build();

                response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());

                auditLogService.log(username, "LOGIN_SUCCESS", "SUCCESS", "Admin logged in successfully", request);

                Map<String, Object> userInfo = new HashMap<>();
                userInfo.put("username", user.getUserName());
                userInfo.put("role", "ROLE_ADMIN");
                if (user.getUserDetails() != null) {
                    userInfo.put("email", user.getUserDetails().getEmail());
                    userInfo.put("avatarUrl", user.getUserDetails().getAvatarUrl());
                }

                return ResponseEntity.ok(userInfo);
            } else {
                auditLogService.log(username, "LOGIN_FAILURE", "FAILURE", "Role access denied", request);
                return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Access denied: Not an administrator.");
            }
        }

        auditLogService.log(username, "LOGIN_FAILURE", "FAILURE", "Invalid credentials", request);
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid username or password.");
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logout(HttpServletRequest request, HttpServletResponse response) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.isAuthenticated()) {
            auditLogService.log((String) auth.getPrincipal(), "LOGOUT", "SUCCESS", "User logged out", request);
        }

        ResponseCookie cookie = ResponseCookie.from("auth_token", "")
                .httpOnly(true)
                .path("/")
                .maxAge(0)
                .sameSite("Lax")
                .build();
        response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
        return ResponseEntity.ok("Logged out successfully.");
    }

    @GetMapping("/me")
    public ResponseEntity<?> getCurrentUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.isAuthenticated() && !"anonymousUser".equals(auth.getPrincipal())) {
            String username = (String) auth.getPrincipal();
            User user = userService.getUserByName(username);
            
            Map<String, Object> userInfo = new HashMap<>();
            userInfo.put("username", user.getUserName());
            userInfo.put("role", "ROLE_ADMIN");
            if (user.getUserDetails() != null) {
                userInfo.put("email", user.getUserDetails().getEmail());
                userInfo.put("avatarUrl", user.getUserDetails().getAvatarUrl());
            }
            return ResponseEntity.ok(userInfo);
        }
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgotPassword(@RequestBody Map<String, String> request) {
        String email = request.get("email");
        // We find user by email in UserDetails
        // Note: For simplicity, I'm assuming you have a way to find User by email.
        // Let's implement this logic properly if needed.
        // For now, let's assume we find the user.
        User user = null;
        List<User> allUsers = userService.getAllUsers();
        for(User u : allUsers) {
            if(u.getUserDetails() != null && email.equalsIgnoreCase(u.getUserDetails().getEmail())) {
                user = u;
                break;
            }
        }

        if (user == null || (user.getRole() != null && !"ROLE_ADMIN".equals(user.getRole().getRoleName()))) {
            // We return generic success to avoid email enumeration
            return ResponseEntity.ok("If an account exists with this email, you will receive reset instructions.");
        }

        // Clean up old tokens
        Optional<PasswordResetToken> existingToken = tokenRepository.findByUser(user);
        existingToken.ifPresent(tokenRepository::delete);

        String token = UUID.randomUUID().toString();
        PasswordResetToken resetToken = PasswordResetToken.builder()
                .token(token)
                .user(user)
                .expiryDate(LocalDateTime.now().plusMinutes(15))
                .build();
        
        if (resetToken != null) {
            tokenRepository.save(resetToken);
        }
        emailService.sendResetPasswordEmail(email, token);

        return ResponseEntity.ok("If an account exists with this email, you will receive reset instructions.");
    }

    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(@RequestBody Map<String, String> request) {
        String token = request.get("token");
        String newPassword = request.get("newPassword");

        Optional<PasswordResetToken> tokenOpt = tokenRepository.findByToken(token);
        if (tokenOpt.isEmpty() || tokenOpt.get().isExpired()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Invalid or expired token.");
        }

        User user = tokenOpt.get().getUser();
        // Set new password (it will be encoded inside userService.saveUser)
        user.setUserPassword(newPassword); 
        userService.saveUser(user);
        
        PasswordResetToken tokenToDelete = tokenOpt.get();
        if (tokenToDelete != null) {
            tokenRepository.delete(tokenToDelete);
        }

        return ResponseEntity.ok("Password reset successfully. You can now login with your new password.");
    }

    // --- Profile Management ---

    @GetMapping("/profile")
    public ResponseEntity<?> getProfile() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String username = (String) auth.getPrincipal();
        User user = userService.getUserByName(username);
        
        if (user == null) return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        
        Map<String, Object> profile = new HashMap<>();
        profile.put("username", user.getUserName());
        profile.put("role", user.getRole() != null ? user.getRole().getRoleName() : "N/A");
        
        // Extract real permissions from Spring Security Authorities
        List<String> permissions = auth.getAuthorities().stream()
                .map(grantedAuthority -> grantedAuthority.getAuthority())
                .toList();
        profile.put("permissions", permissions);
        
        if (user.getUserDetails() != null) {
            profile.put("firstName", user.getUserDetails().getFirstName());
            profile.put("lastName", user.getUserDetails().getLastName());
            profile.put("email", user.getUserDetails().getEmail());
            profile.put("phoneNumber", user.getUserDetails().getPhoneNumber());
            profile.put("avatarUrl", user.getUserDetails().getAvatarUrl());
            profile.put("isTwoFactorEnabled", user.getUserDetails().isTwoFactorEnabled());
        }

        return ResponseEntity.ok(profile);
    }

    @PutMapping("/profile")
    public ResponseEntity<?> updateProfile(@RequestBody Map<String, String> data) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String username = (String) auth.getPrincipal();
        User user = userService.getUserByName(username);
        
        String phoneNumber = data.get("phoneNumber");
        if (phoneNumber != null && !phoneNumber.matches("^0\\d{9}$")) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Phone number must be 10 digits and start with 0");
        }

        if (user != null && user.getUserDetails() != null) {
            user.getUserDetails().setFirstName(data.get("firstName"));
            user.getUserDetails().setLastName(data.get("lastName"));
            user.getUserDetails().setEmail(data.get("email"));
            user.getUserDetails().setPhoneNumber(data.get("phoneNumber"));
            
            userService.saveUser(user);
            return ResponseEntity.ok("Profile updated successfully");
        }
        return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
    }

    @PutMapping("/change-password")
    public ResponseEntity<?> changePassword(@RequestBody Map<String, String> data) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String username = (String) auth.getPrincipal();
        User user = userService.getUserByName(username);
        
        String currentPassword = data.get("currentPassword");
        String newPassword = data.get("newPassword");
        
        if (user != null && passwordEncoder.matches(currentPassword, user.getUserPassword())) {
            user.setUserPassword(newPassword);
            userService.saveUser(user);
            return ResponseEntity.ok("Password changed successfully");
        }
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Incorrect current password");
    }

    @PostMapping("/upload-avatar")
    public ResponseEntity<?> uploadAvatar(@RequestParam("file") MultipartFile file) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String username = (String) auth.getPrincipal();
        User user = userService.getUserByName(username);
        
        if (user != null && user.getUserDetails() != null) {
            try {
                Map<String, Object> result = imageService.uploadImage(file, "avatars");
                String url = (String) result.get("url");
                user.getUserDetails().setAvatarUrl(url);
                userService.saveUser(user);
                return ResponseEntity.ok(Map.of("url", url));
            } catch (IOException e) {
                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Failed to upload image");
            }
        }
        return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
    }

    @GetMapping("/settings/public")
    public ResponseEntity<?> getPublicSettings() {
        Map<String, Object> publicSettings = new HashMap<>();
        publicSettings.put("language", "vi"); // Default language
        publicSettings.put("theme", "dark");
        publicSettings.put("siteTitle", "Admin Panel");
        // You can add more non-sensitive fields here as needed
        return ResponseEntity.ok(publicSettings);
    }

    @GetMapping("/activities")
    public ResponseEntity<?> getActivities() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String username = (String) auth.getPrincipal();
        List<AuditLog> logs = auditLogRepository.findByUsernameOrderByTimestampDesc(username);
        // Limit to top 10
        return ResponseEntity.ok(logs.stream().limit(10).toList());
    }

    @GetMapping("/sessions")
    public ResponseEntity<?> getSessions() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String username = (String) auth.getPrincipal();
        List<AuditLog> logs = auditLogRepository.findByUsernameOrderByTimestampDesc(username);
        
        // Find unique login sessions based on User-Agent
        Map<String, AuditLog> uniqueSessions = new HashMap<>();
        for (AuditLog log : logs) {
            if ("LOGIN_SUCCESS".equals(log.getAction())) {
                if (!uniqueSessions.containsKey(log.getUserAgent())) {
                    uniqueSessions.put(log.getUserAgent(), log);
                }
            }
        }
        return ResponseEntity.ok(uniqueSessions.values().stream().limit(5).toList());
    }

    @PostMapping("/2fa/toggle")
    public ResponseEntity<?> toggleTwoFactor() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String username = (String) auth.getPrincipal();
        User user = userService.getUserByName(username);
        
        if (user != null && user.getUserDetails() != null) {
            boolean currentStatus = user.getUserDetails().isTwoFactorEnabled();
            user.getUserDetails().setTwoFactorEnabled(!currentStatus);
            userService.saveUser(user);
            return ResponseEntity.ok(Map.of("enabled", !currentStatus));
        }
        return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
    }
}
