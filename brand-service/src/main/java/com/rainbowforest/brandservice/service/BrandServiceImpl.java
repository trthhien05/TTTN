package com.rainbowforest.brandservice.service;

import com.rainbowforest.brandservice.entity.Brand;
import com.rainbowforest.brandservice.repository.BrandRepository;
import com.rainbowforest.brandservice.client.AuditClient;
import com.rainbowforest.brandservice.dto.AuditLogDTO;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import java.util.List;
import java.util.Map;

@Service
@Transactional
public class BrandServiceImpl implements BrandService {

    @Autowired
    private BrandRepository brandRepository;

    @Autowired
    private ImageService imageService;

    @Autowired
    private AuditClient auditClient;

    private void sendAuditLog(String action, String entityId, Object details) {
        try {
            AuditLogDTO log = AuditLogDTO.builder()
                .action(action)
                .serviceName("BRAND-SERVICE")
                .entityName("Brand")
                .entityId(entityId)
                .actionBy("admin") // Ideally get from SecurityContext
                .details(details)
                .build();
            auditClient.sendLog(log);
        } catch (Exception e) {
            System.err.println("Audit log failed: " + e.getMessage());
        }
    }

    @Override
    public List<Brand> getAllBrands() {
        return brandRepository.findAllByIsDeletedFalse();
    }

    @Override
    public Brand getBrandById(Long id) {
        if (id == null) {
            return null;
        }
        return brandRepository.findById(id).orElse(null);
    }

    @Override
    public Brand createBrand(String name, String description, MultipartFile logoFile, boolean isFeatured) {
        Brand brand = new Brand();
        brand.setName(name);
        brand.setDescription(description);
        brand.setFeatured(isFeatured);

        if (logoFile != null && !logoFile.isEmpty()) {
            try {
                Map<String, Object> uploadResult = imageService.uploadImage(logoFile, "brands");
                brand.setLogoUrl((String) uploadResult.get("url"));
            } catch (Exception e) {
                System.err.println("Could not upload brand logo: " + e.getMessage());
            }
        }

        Brand saved = brandRepository.save(brand);
        sendAuditLog("CREATE", saved.getId().toString(), Map.of("name", name));
        return saved;
    }

    @Override
    public Brand updateBrand(Long id, String name, String description, MultipartFile logoFile, boolean isFeatured) {
        Brand brand = getBrandById(id);
        if (brand != null) {
            brand.setName(name);
            brand.setDescription(description);
            brand.setFeatured(isFeatured);

            if (logoFile != null && !logoFile.isEmpty()) {
                try {
                    Map<String, Object> uploadResult = imageService.uploadImage(logoFile, "brands");
                    brand.setLogoUrl((String) uploadResult.get("url"));
                } catch (Exception e) {
                    System.err.println("Could not upload brand logo: " + e.getMessage());
                }
            }
            Brand saved = brandRepository.save(brand);
            sendAuditLog("UPDATE", id.toString(), Map.of("name", name));
            return saved;
        }
        return null;
    }

    @Override
    public void softDeleteBrand(Long id) {
        Brand brand = getBrandById(id);
        if (brand != null) {
            brand.setDeleted(true);
            brandRepository.save(brand);
            sendAuditLog("DELETE", id.toString(), null);
        }
    }

    @Override
    public void bulkSoftDelete(List<Long> ids) {
        brandRepository.bulkSoftDelete(ids);
        sendAuditLog("BULK_DELETE", "multiple", Map.of("ids", ids));
    }

    @Override
    public void bulkUpdateStatus(List<Long> ids, String status) {
        brandRepository.bulkUpdateStatus(ids, status);
        sendAuditLog("BULK_STATUS", "multiple", Map.of("ids", ids, "status", status));
    }
}
