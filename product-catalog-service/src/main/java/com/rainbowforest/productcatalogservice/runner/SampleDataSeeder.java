package com.rainbowforest.productcatalogservice.runner;

import com.rainbowforest.productcatalogservice.entity.*;
import com.rainbowforest.productcatalogservice.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.Optional;

// @Component
public class SampleDataSeeder implements CommandLineRunner {

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private ProductOptionRepository optionRepository;

    @Autowired
    private ProductVariantRepository variantRepository;

    @Autowired
    private ProductImageRepository imageRepository;

    @Override
    public void run(String... args) throws Exception {
        // Use SKU for check to avoid duplicates
        if (productRepository.findBySku("ASX85-WMK").isPresent()) {
            System.out.println("Sample Product 'ASX85-WMK' already exists. Skipping seed.");
            return;
        }

        System.out.println("Seeding Sample Data: ATTACK SHARK X85...");

        // 1. Create Product
        Product product = new Product();
        product.setProductName("ATTACK SHARK X85 Wireless Mechanical Keyboard");
        product.setSku("ASX85-WMK");
        product.setPrice(new BigDecimal("1879158"));
        product.setCostPrice(new BigDecimal("1200000"));
        product.setDiscription("<p>75% Gasket-mounted Bluetooth 5.1/2.4G Wireless & Type-C Wired Mechanical Keyboard. Features a premium design with high-quality switches and long battery life.</p>");
        product.setCategoryId(1L);
        product.setBrandId(1L);
        product.setStockLevel(100);
        product.setAvailability(1);
        product.setImageUrl("https://attackshark.com/cdn/shop/files/X85_1.jpg");
        product.setStatus("ACTIVE");
        product = productRepository.save(product);

        // 2. Create Options
        ProductOption colorOpt = new ProductOption();
        colorOpt.setProductId(product.getId());
        colorOpt.setName("Color");
        colorOpt.setOptionValues("[\"Gradient Black (with Coiled Pro Cable)\", \"White Purple (with Coiled Pro Cable)\"]");
        optionRepository.save(colorOpt);

        ProductOption switchOpt = new ProductOption();
        switchOpt.setProductId(product.getId());
        switchOpt.setName("Switch Type");
        switchOpt.setOptionValues("[\"Linear White Jade Switch\"]");
        optionRepository.save(switchOpt);

        // 3. Create Variants
        ProductVariant blackVariant = new ProductVariant();
        blackVariant.setProduct(product);
        blackVariant.setSku("ASX85-GB-CABLE");
        blackVariant.setPrice(new BigDecimal("1879158"));
        blackVariant.setStockLevel(50);
        blackVariant.setAttributes("{\"Color\": \"Gradient Black (with Coiled Pro Cable)\", \"Switch Type\": \"Linear White Jade Switch\"}");
        blackVariant.setDisplayName("Gradient Black / White Jade");
        blackVariant.setImageUrl("https://attackshark.com/cdn/shop/files/X85_1.jpg");
        blackVariant.setDefault(true);
        blackVariant = variantRepository.save(blackVariant);

        ProductVariant purpleVariant = new ProductVariant();
        purpleVariant.setProduct(product);
        purpleVariant.setSku("ASX85-WP-CABLE");
        purpleVariant.setPrice(new BigDecimal("1879158"));
        purpleVariant.setStockLevel(50);
        purpleVariant.setAttributes("{\"Color\": \"White Purple (with Coiled Pro Cable)\", \"Switch Type\": \"Linear White Jade Switch\"}");
        purpleVariant.setDisplayName("White Purple / White Jade");
        purpleVariant.setImageUrl("https://attackshark.com/cdn/shop/files/X85_WhitePurple_1.jpg");
        purpleVariant = variantRepository.save(purpleVariant);

        // 4. Create Images
        // Shared images (Size chart)
        saveImage(product, null, "https://attackshark.com/cdn/shop/files/X85_Specs.jpg", ProductImage.ImageType.GALLERY, 1);
        
        // Variant images - Black (Gradient Black)
        saveImage(product, blackVariant.getId(), "https://attackshark.com/cdn/shop/files/X85_1.jpg", ProductImage.ImageType.GALLERY, 2);
        saveImage(product, blackVariant.getId(), "https://attackshark.com/cdn/shop/files/X85_Black_Detail.jpg", ProductImage.ImageType.GALLERY, 3);

        // Variant images - Purple (White Purple)
        saveImage(product, purpleVariant.getId(), "https://attackshark.com/cdn/shop/files/X85_WhitePurple_1.jpg", ProductImage.ImageType.GALLERY, 4);
        saveImage(product, purpleVariant.getId(), "https://attackshark.com/cdn/shop/files/X85_WhitePurple_Detail.jpg", ProductImage.ImageType.GALLERY, 5);

        System.out.println("Sample Data Seeded Successfully: ATTACK SHARK X85");
    }

    private void saveImage(Product p, Long vId, String url, ProductImage.ImageType type, int order) {
        ProductImage img = new ProductImage();
        img.setProductId(p.getId());
        img.setVariantId(vId);
        img.setUrl(url);
        img.setImageType(type);
        img.setDisplayOrder(order);
        imageRepository.save(img);
    }
}
