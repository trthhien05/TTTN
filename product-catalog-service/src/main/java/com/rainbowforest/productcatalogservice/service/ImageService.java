package com.rainbowforest.productcatalogservice.service;

import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.util.Map;

public interface ImageService {
    @SuppressWarnings("rawtypes")
    Map uploadImage(MultipartFile file, String folder) throws IOException;
    @SuppressWarnings("rawtypes")
    Map deleteImage(String publicId) throws IOException;
}
