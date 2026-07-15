package com.rainbowforest.userservice.service;

import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.util.Map;

public interface ImageService {
    Map<String, Object> uploadImage(MultipartFile file, String folder) throws IOException;
    Map<String, Object> deleteImage(String publicId) throws IOException;
}
