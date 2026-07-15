package com.rainbowforest.userservice.controller;

import com.rainbowforest.userservice.config.JwtProvider;
import com.rainbowforest.userservice.entity.User;
import com.rainbowforest.userservice.service.AuditLogService;
import com.rainbowforest.userservice.service.UserService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/accounts/api/auth")
public class AuthController {

    @Autowired
    private UserService userService;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private AuditLogService auditLogService;

    @Autowired(required = false)
    private JwtProvider jwtProvider;

    @Autowired
    private com.rainbowforest.userservice.service.RefreshTokenService refreshTokenService;

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> credentials, HttpServletRequest request, HttpServletResponse response) {
        String username = credentials.get("username");
        String password = credentials.get("password");

        User user = userService.getUserByName(username);

        if (user != null && passwordEncoder.matches(password, user.getUserPassword())) {
            String role = user.getRole() != null ? user.getRole().getRoleName() : "ROLE_USER";
            String token = jwtProvider.generateToken(username, role);
            if (token == null) return ResponseEntity.internalServerError().build();
            ResponseCookie cookie = ResponseCookie.from("auth_token", token)
                    .httpOnly(true)
                    .secure(false) // Set to true if using HTTPS
                    .path("/")
                    .maxAge(86400) // 1 day
                    .sameSite("Lax")
                    .build();

            response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());

            com.rainbowforest.userservice.entity.RefreshToken refreshToken = refreshTokenService.createRefreshToken(user.getId());
            String refreshTokenStr = refreshToken != null ? refreshToken.getToken() : null;
            if (refreshTokenStr == null) {
                return ResponseEntity.internalServerError().build();
            }
            ResponseCookie refreshCookie = ResponseCookie.from("refresh_token", refreshTokenStr)
                    .httpOnly(true)
                    .secure(false)
                    .path("/")
                    .maxAge(604800) // 7 days
                    .sameSite("Lax")
                    .build();
            response.addHeader(HttpHeaders.SET_COOKIE, refreshCookie.toString());

            auditLogService.log(username, "USER_LOGIN_SUCCESS", "SUCCESS", "User logged in successfully", request);

            Map<String, Object> userInfo = new HashMap<>();
            userInfo.put("id", user.getId());
            userInfo.put("username", user.getUserName());
            userInfo.put("role", role);
            if (user.getUserDetails() != null) {
                userInfo.put("firstName", user.getUserDetails().getFirstName());
                userInfo.put("lastName", user.getUserDetails().getLastName());
                userInfo.put("email", user.getUserDetails().getEmail());
                userInfo.put("avatarUrl", user.getUserDetails().getAvatarUrl());
            }

            return ResponseEntity.ok(userInfo);
        }

        auditLogService.log(username, "USER_LOGIN_FAILURE", "FAILURE", "Invalid credentials", request);
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid username or password.");
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logout(HttpServletRequest request, HttpServletResponse response) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.isAuthenticated() && !"anonymousUser".equals(auth.getPrincipal())) {
            auditLogService.log((String) auth.getPrincipal(), "USER_LOGOUT", "SUCCESS", "User logged out", request);
        }

        ResponseCookie cookie = ResponseCookie.from("auth_token", "")
                .httpOnly(true)
                .path("/")
                .maxAge(0)
                .sameSite("Lax")
                .build();
        response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());

        ResponseCookie refreshCookie = ResponseCookie.from("refresh_token", "")
                .httpOnly(true)
                .path("/")
                .maxAge(0)
                .sameSite("Lax")
                .build();
        response.addHeader(HttpHeaders.SET_COOKIE, refreshCookie.toString());

        return ResponseEntity.ok("Logged out successfully.");
    }

    @PostMapping("/refresh")
    public ResponseEntity<?> refreshToken(HttpServletRequest request, HttpServletResponse response) {
        String refreshToken = getCookieValue(request, "refresh_token");
        
        if (refreshToken != null && !refreshToken.isEmpty()) {
            return refreshTokenService.findByToken(refreshToken)
                .map(refreshTokenService::verifyExpiration)
                .map(com.rainbowforest.userservice.entity.RefreshToken::getUser)
                .map(user -> {
                    String role = user.getRole() != null ? user.getRole().getRoleName() : "ROLE_USER";
                    String token = jwtProvider.generateToken(user.getUserName(), role);
                    if (token == null) {
                        return ResponseEntity.internalServerError().body("Token generation failed");
                    }
                    
                    ResponseCookie cookie = ResponseCookie.from("auth_token", token)
                            .httpOnly(true)
                            .secure(false)
                            .path("/")
                            .maxAge(86400)
                            .sameSite("Lax")
                            .build();
                    response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
                    return ResponseEntity.ok("Token refreshed successfully");
                })
                .orElse(ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Refresh token is not in database!"));
        }
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Refresh Token is empty!");
    }

    private String getCookieValue(HttpServletRequest request, String name) {
        jakarta.servlet.http.Cookie[] cookies = request.getCookies();
        if (cookies != null) {
            for (jakarta.servlet.http.Cookie cookie : cookies) {
                if (name.equals(cookie.getName())) {
                    return cookie.getValue();
                }
            }
        }
        return null;
    }

    @GetMapping("/me")
    public ResponseEntity<?> getCurrentUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.isAuthenticated() && !"anonymousUser".equals(auth.getPrincipal())) {
            String username = (String) auth.getPrincipal();
            User user = userService.getUserByName(username);
            
            if (user == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();

            Map<String, Object> userInfo = new HashMap<>();
            userInfo.put("id", user.getId());
            userInfo.put("username", user.getUserName());
            userInfo.put("role", user.getRole() != null ? user.getRole().getRoleName() : "ROLE_USER");
            if (user.getUserDetails() != null) {
                userInfo.put("firstName", user.getUserDetails().getFirstName());
                userInfo.put("lastName", user.getUserDetails().getLastName());
                userInfo.put("email", user.getUserDetails().getEmail());
                userInfo.put("avatarUrl", user.getUserDetails().getAvatarUrl());
            }
            return ResponseEntity.ok(userInfo);
        }
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
    }
}
