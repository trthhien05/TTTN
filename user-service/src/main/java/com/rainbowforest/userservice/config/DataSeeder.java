package com.rainbowforest.userservice.config;

import com.rainbowforest.userservice.entity.User;
import com.rainbowforest.userservice.entity.UserDetails;
import com.rainbowforest.userservice.entity.UserRole;
import com.rainbowforest.userservice.repository.UserRepository;
import com.rainbowforest.userservice.repository.UserRoleRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class DataSeeder implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private UserRoleRepository roleRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(String... args) throws Exception {
        System.out.println(">>> SEEDER: STARTING DATABASE INITIALIZATION...");
        
        // 1. Seed Roles
        seedRole("ROLE_ADMIN");
        seedRole("ROLE_USER");

        // 2. Seed Admin User
        seedAdminUser();

        // 3. Seed Normal User
        seedNormalUser();
        
        System.out.println(">>> SEEDER: DATABASE INITIALIZATION COMPLETED.");
    }

    private void seedRole(String roleName) {
        if (roleRepository.findByRoleName(roleName) == null) {
            UserRole role = new UserRole();
            role.setRoleName(roleName);
            roleRepository.save(role);
            System.out.println(">>> SEEDER: Seeded " + roleName);
        }
    }

    private void seedAdminUser() {
        User admin = userRepository.findByUserName("admin");
        if (admin == null) {
            UserRole adminRole = roleRepository.findByRoleName("ROLE_ADMIN");
            if (adminRole == null) {
                adminRole = new UserRole();
                adminRole.setRoleName("ROLE_ADMIN");
                roleRepository.save(adminRole);
            }

            admin = new User();
            admin.setUserName("admin");
            admin.setUserPassword(passwordEncoder.encode("admin"));
            admin.setActive(1);
            admin.setRole(adminRole);

            UserDetails adminDetails = new UserDetails();
            adminDetails.setFirstName("Admin");
            adminDetails.setLastName("User");
            adminDetails.setEmail("doanvanhieu379@gmail.com");
            
            admin.setUserDetails(adminDetails);
            userRepository.save(admin);
            System.out.println(">>> SEEDER: Seeded Admin user (admin/admin)");
        } else {
            // Update email for existing admin if needed
            if (admin.getUserDetails() != null) {
                admin.getUserDetails().setEmail("doanvanhieu379@gmail.com");
            }
            admin.setUserPassword(passwordEncoder.encode("admin"));
            userRepository.save(admin);
            System.out.println(">>> SEEDER: Reset Admin password and updated info.");
        }
    }

    private void seedNormalUser() {
        if (userRepository.findByUserName("user") == null) {
            UserRole userRole = roleRepository.findByRoleName("ROLE_USER");
            if (userRole == null) {
                userRole = new UserRole();
                userRole.setRoleName("ROLE_USER");
                roleRepository.save(userRole);
            }

            User user = new User();
            user.setUserName("user");
            user.setUserPassword(passwordEncoder.encode("password"));
            user.setActive(1);
            user.setRole(userRole);

            UserDetails userDetails = new UserDetails();
            userDetails.setFirstName("Regular");
            userDetails.setLastName("User");
            userDetails.setEmail("user@example.com");

            user.setUserDetails(userDetails);
            userRepository.save(user);
            System.out.println(">>> SEEDER: Seeded Normal user (user/password)");
        }
    }
}
