package com.rainbowforest.userservice.controller;

import com.rainbowforest.userservice.entity.User;
import com.rainbowforest.userservice.entity.UserRole;
import com.rainbowforest.userservice.feignclient.OrderClient;
import com.rainbowforest.userservice.repository.UserRepository;
import com.rainbowforest.userservice.repository.UserSpecification;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/accounts/api/admin/users")
public class AdminUserController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private OrderClient orderClient;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @GetMapping
    public ResponseEntity<Page<User>> getUsers(
            @RequestParam(required = false) String userName,
            @RequestParam(required = false) Integer active,
            @RequestParam(required = false) String roleName,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "DESC") String sortDir) {

        Sort sort = sortDir.equalsIgnoreCase(Sort.Direction.ASC.name()) ? Sort.by(sortBy).ascending()
                : Sort.by(sortBy).descending();

        Pageable pageable = PageRequest.of(page, size, sort);

        Specification<User> spec = UserSpecification.getFilterSpecification(userName, active, roleName);
        Page<User> users = userRepository.findAll(spec, pageable);

        return ResponseEntity.ok(users);
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getUserDetails(@PathVariable Long id) {
        Optional<User> optionalUser = userRepository.findById(id);
        if (optionalUser.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        User user = optionalUser.get();
        Map<String, Object> response = new HashMap<>();
        response.put("user", user);

        try {
            // Fetch order history via FeignClient
            Map<String, Object> ordersResponse = orderClient.getOrdersByUserId(id);
            response.put("orders", ordersResponse);
        } catch (Exception e) {
            response.put("orders", null);
            response.put("ordersError", "Could not fetch order history");
        }

        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('ADMIN', 'SYSTEM_ADMIN')")
    public ResponseEntity<?> updateUserStatus(@PathVariable Long id, @RequestBody Map<String, Integer> payload) {
        Optional<User> optionalUser = userRepository.findById(id);
        if (optionalUser.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        User user = optionalUser.get();
        Integer newStatus = payload.get("active");

        if (newStatus == null || (newStatus != 0 && newStatus != 1)) {
            return ResponseEntity.badRequest().body(Map.of("error", "Status must be 0 (Banned) or 1 (Active)"));
        }

        user.setActive(newStatus);
        userRepository.save(user);

        String message = newStatus == 1 ? "User account unlocked successfully" : "User account locked successfully";
        return ResponseEntity.ok(Map.of("message", message, "active", newStatus));
    }

    @PostMapping("/staff")
    @PreAuthorize("hasAnyRole('ADMIN', 'SYSTEM_ADMIN')")
    public ResponseEntity<?> createStaffAccount(@RequestBody Map<String, String> payload) {
        String userName = payload.get("userName");
        String password = payload.get("password");
        String roleName = payload.get("roleName");

        if (userName == null || password == null || roleName == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "userName, password, and roleName are required"));
        }

        if (userRepository.findByUserName(userName) != null) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("error", "Username already exists"));
        }

        User staff = new User();
        staff.setUserName(userName);
        staff.setUserPassword(passwordEncoder.encode(password));
        staff.setActive(1);

        UserRole role = new UserRole();
        role.setRoleName(roleName);
        staff.setRole(role);

        // Note: In a real system, you'd fetch the existing Role from DB to associate,
        // or cascade save if it's new. For simplicity, we just set it here.
        // Assuming cascade is set up or role logic is handled appropriately.

        userRepository.save(staff);

        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("message", "Staff account created successfully"));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateUserDetails(@PathVariable Long id, @RequestBody Map<String, String> payload) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || "anonymousUser".equals(auth.getPrincipal())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        String currentUsername = (String) auth.getPrincipal();
        User currentUser = userRepository.findByUserName(currentUsername);
        if (currentUser == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        
        boolean isAdmin = currentUser.getRole() != null && 
            ("ROLE_ADMIN".equals(currentUser.getRole().getRoleName()) || "ROLE_SYSTEM_ADMIN".equals(currentUser.getRole().getRoleName()));
        
        if (!isAdmin && !currentUser.getId().equals(id)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("error", "Access denied"));
        }

        Optional<User> optionalUser = userRepository.findById(id);
        if (optionalUser.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        User user = optionalUser.get();
        if (user.getUserDetails() == null) {
            user.setUserDetails(new com.rainbowforest.userservice.entity.UserDetails());
        }

        com.rainbowforest.userservice.entity.UserDetails details = user.getUserDetails();
        if (payload.containsKey("firstName")) details.setFirstName(payload.get("firstName"));
        if (payload.containsKey("lastName")) details.setLastName(payload.get("lastName"));
        if (payload.containsKey("email")) details.setEmail(payload.get("email"));
        if (payload.containsKey("phoneNumber")) details.setPhoneNumber(payload.get("phoneNumber"));

        userRepository.save(user);

        return ResponseEntity.ok(Map.of("message", "User details updated successfully"));
    }

    @PutMapping("/{id}/password")
    public ResponseEntity<?> resetUserPassword(@PathVariable Long id, @RequestBody Map<String, String> payload) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || "anonymousUser".equals(auth.getPrincipal())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        String currentUsername = (String) auth.getPrincipal();
        User currentUser = userRepository.findByUserName(currentUsername);
        if (currentUser == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        
        boolean isAdmin = currentUser.getRole() != null && 
            ("ROLE_ADMIN".equals(currentUser.getRole().getRoleName()) || "ROLE_SYSTEM_ADMIN".equals(currentUser.getRole().getRoleName()));
        
        if (!isAdmin && !currentUser.getId().equals(id)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("error", "Access denied"));
        }

        Optional<User> optionalUser = userRepository.findById(id);
        if (optionalUser.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        String newPassword = payload.get("password");
        if (newPassword == null || newPassword.trim().isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Password is required"));
        }

        User user = optionalUser.get();
        user.setUserPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);

        return ResponseEntity.ok(Map.of("message", "User password reset successfully"));
    }
}

