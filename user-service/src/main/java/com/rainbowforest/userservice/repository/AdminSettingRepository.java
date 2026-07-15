package com.rainbowforest.userservice.repository;

import com.rainbowforest.userservice.entity.AdminSetting;
import com.rainbowforest.userservice.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface AdminSettingRepository extends JpaRepository<AdminSetting, Long> {
    Optional<AdminSetting> findByUser(User user);
}
