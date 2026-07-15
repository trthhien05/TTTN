package com.rainbowforest.productcatalogservice.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Represents a product option (e.g., "Color", "Switch Type").
 * The available option values are stored as a JSON array string.
 * Example: {"name": "Color", "values": "[\"Gradient Black\", \"Star White\"]"}
 */
@Entity
@Table(name = "product_options")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ProductOption {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "product_id", nullable = false)
    private Long productId;

    @Column(name = "name", nullable = false)
    private String name; // e.g., "Color", "Switch Type"

    @Column(name = "position")
    private Integer position; // Display order (0-indexed)

    @Column(name = "option_values", columnDefinition = "TEXT")
    private String optionValues; // JSON array: ["Gradient Black", "Star White"]
}
