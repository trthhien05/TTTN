package com.rainbowforest.productcatalogservice.document;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.elasticsearch.annotations.Document;
import org.springframework.data.elasticsearch.annotations.Field;
import org.springframework.data.elasticsearch.annotations.FieldType;

import java.math.BigDecimal;

@Document(indexName = "products")
@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class ProductIndex {
    @Id
    private String id; // Use String for ES ID

    @Field(type = FieldType.Text, analyzer = "standard")
    private String productName;

    @Field(type = FieldType.Keyword)
    private String sku;

    @Field(type = FieldType.Double)
    private BigDecimal price;

    @Field(type = FieldType.Text)
    private String description;

    @Field(type = FieldType.Long)
    private Long categoryId;

    @Field(type = FieldType.Long)
    private Long brandId;

    @Field(type = FieldType.Keyword)
    private String status;

    @Field(type = FieldType.Boolean)
    private boolean isDeleted;
    
    @Field(type = FieldType.Text)
    private String imageUrl;

    @Field(type = FieldType.Dense_Vector, dims = 768)
    private float[] embedding;

    @Field(type = FieldType.Nested)
    private java.util.List<ProductVariantIndex> variants;
}
