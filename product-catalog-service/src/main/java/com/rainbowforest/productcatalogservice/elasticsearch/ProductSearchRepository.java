package com.rainbowforest.productcatalogservice.elasticsearch;

import com.rainbowforest.productcatalogservice.document.ProductIndex;
import org.springframework.data.elasticsearch.repository.ElasticsearchRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProductSearchRepository extends ElasticsearchRepository<ProductIndex, String> {
    List<ProductIndex> findByProductNameContainingIgnoreCaseOrDescriptionContainingIgnoreCase(String name, String description);
}
