package com.rainbowforest.productcatalogservice.document;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.elasticsearch.annotations.Field;
import org.springframework.data.elasticsearch.annotations.FieldType;

import java.math.BigDecimal;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class ProductVariantIndex {
    @Field(type = FieldType.Keyword)
    private String sku;
    @Field(type = FieldType.Double)
    private BigDecimal price;
    @Field(type = FieldType.Integer)
    private int stockLevel;
    @Field(type = FieldType.Text)
    private String attributes;
}
