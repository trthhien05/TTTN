package com.rainbowforest.productcatalogservice.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Primary;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

// @Service
public class FileSystemImageServiceImpl implements ImageService {

    @Value("${app.upload.path:uploads/}")
    private String uploadPath;

    @Value("${app.gateway.url:http://localhost:8900}")
    private String gatewayUrl;

    @Override
    @SuppressWarnings("rawtypes")
    public Map uploadImage(MultipartFile file, String folder) throws IOException {
        Path root = Paths.get(uploadPath, folder);
        if (!Files.exists(root)) {
            Files.createDirectories(root);
        }

        String filename = UUID.randomUUID().toString() + "_" + file.getOriginalFilename();
        Path targetPath = root.resolve(filename);
        Files.copy(file.getInputStream(), targetPath, StandardCopyOption.REPLACE_EXISTING);

        String fileUrl = gatewayUrl + "/api/catalog/images/" + folder + "/" + filename;

        // Note: The /api/catalog prefix is handled by the API Gateway.
        // If the service is called directly, the URL will contain its own port.
        // We want the URL to be accessible via the Gateway.
        // In a real microservice, we might hardcode the public gateway URL or use a relative path.
        
        // For simplicity and to match Cloudinary response:
        Map<String, String> result = new HashMap<>();
        result.put("url", fileUrl);
        result.put("public_id", folder + "/" + filename);
        return result;
    }

    @Override
    @SuppressWarnings("rawtypes")
    public Map deleteImage(String publicId) throws IOException {
        Path path = Paths.get(uploadPath, publicId);
        Files.deleteIfExists(path);
        Map<String, String> result = new HashMap<>();
        result.put("result", "ok");
        return result;
    }
}
