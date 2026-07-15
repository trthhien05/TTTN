package com.rainbowforest.categoryservice.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "category_attributes")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class CategoryAttribute {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "category_id")
    private Long categoryId;

    @Column(name = "attribute_name")
    private String attributeName; // e.g. "Screen Size", "RAM"

    @Column(name = "attribute_type")
    private String attributeType; // e.g. "STRING", "NUMBER", "BOOLEAN"

    @Column(name = "is_required")
    private boolean isRequired = false;

    @Column(name = "is_filterable")
    private boolean isFilterable = true;

    @Column(name = "options", columnDefinition = "TEXT")
    private String options; // JSON array of possible values: ["4GB", "8GB", "16GB"]
}
