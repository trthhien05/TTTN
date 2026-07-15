package com.rainbowforest.userservice.service;

import com.rainbowforest.userservice.entity.SystemSetting;
import com.rainbowforest.userservice.repository.SystemSettingRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.annotation.PostConstruct;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class SystemSettingService {

    private final SystemSettingRepository systemSettingRepository;

    @PostConstruct
    public void initDefaultSettings() {
        if (systemSettingRepository.count() == 0) {
            Map<String, String> defaultSettings = new HashMap<>();
            defaultSettings.put("social.facebook", "https://facebook.com/kyubee");
            defaultSettings.put("social.instagram", "https://instagram.com/kyubee");
            defaultSettings.put("social.youtube", "https://youtube.com/kyubee");
            defaultSettings.put("social.tiktok", "https://tiktok.com/@kyubee");
            defaultSettings.put("social.twitter", "https://twitter.com/kyubee");
            defaultSettings.put("social.discord", "https://discord.gg/kyubee");
            defaultSettings.put("store.supported_currencies", "VND,USD");
            defaultSettings.put("store.supported_languages", "VI,EN");
            defaultSettings.put("store.default_currency", "VND");
            defaultSettings.put("store.default_language", "VI");
            defaultSettings.put("store.support_email", "support@kyubee.vn");
            defaultSettings.put("site.name", "KYUBEE");
            defaultSettings.put("site.logo_image", "");
            defaultSettings.put("site.footer_massive_logo", "KYUBEE");

            List<SystemSetting> settings = defaultSettings.entrySet().stream()
                    .map(entry -> SystemSetting.builder()
                            .settingKey(entry.getKey())
                            .settingValue(entry.getValue())
                            .description("Default setting for " + entry.getKey())
                            .build())
                    .collect(Collectors.toList());
            
            systemSettingRepository.saveAll(settings);
        }
    }

    public Map<String, String> getAllSettingsAsMap() {
        return systemSettingRepository.findAll().stream()
                .collect(Collectors.toMap(SystemSetting::getSettingKey, SystemSetting::getSettingValue));
    }

    @Transactional
    public void updateSettings(Map<String, String> updates) {
        updates.forEach((key, value) -> {
            SystemSetting setting = systemSettingRepository.findById(key)
                    .orElse(SystemSetting.builder().settingKey(key).build());
            setting.setSettingValue(value);
            systemSettingRepository.save(setting);
        });
    }
}
