package com.rainbowforest.productcatalogservice.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Stores structured technical specifications for a product.
 * Example: spec_key="Connectivity", spec_value="Tri-mode (Wired/2.4G/Bluetooth)"
 */
@Entity
@Table(name = "product_specifications")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ProductSpecification {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "product_id", nullable = false)
    private Long productId;

    @Column(name = "spec_key", nullable = false)
    private String specKey; // e.g., "Layout", "Connectivity", "Battery Life"

    @Column(name = "spec_value", nullable = false, columnDefinition = "TEXT")
    private String specValue; // e.g., "75%", "Tri-mode (Wired/2.4G/BT5.0)", "4000mAh"

    @Column(name = "position")
    private Integer position; // Display order
}
