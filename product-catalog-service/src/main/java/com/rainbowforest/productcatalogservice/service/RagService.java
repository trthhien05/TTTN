package com.rainbowforest.productcatalogservice.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.rainbowforest.productcatalogservice.dto.VectorEntry;
import com.rainbowforest.productcatalogservice.entity.Product;
import com.rainbowforest.productcatalogservice.repository.ProductRepository;
import com.rainbowforest.productcatalogservice.elasticsearch.ProductSearchRepository;
import com.rainbowforest.productcatalogservice.document.ProductIndex;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.data.elasticsearch.core.ElasticsearchOperations;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class RagService {

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private ProductSearchRepository productSearchRepository;

    @Autowired
    private ElasticsearchOperations elasticsearchOperations;

    @Value("${ollama.api.url:http://localhost:11434}")
    private String ollamaUrl;

    @Value("${ollama.embeddings.model:nomic-embed-text}")
    private String embeddingsModel;

    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;

    public RagService() {
        org.springframework.http.client.SimpleClientHttpRequestFactory factory = new org.springframework.http.client.SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(10000);
        factory.setReadTimeout(60000);
        this.restTemplate = new RestTemplate(factory);
        this.objectMapper = new ObjectMapper();
    }

    @PostConstruct
    public void init() {
        // Run ingestion asynchronously on startup to avoid blocking server boot
        new Thread(this::ingestProducts).start();
    }

    /**
     * Call Ollama local Embedding API to generate embeddings vector.
     */
    public float[] getEmbedding(String text) {
        try {
            Map<String, Object> body = new HashMap<>();
            body.put("model", embeddingsModel);
            body.put("prompt", text);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(body, headers);

            ResponseEntity<String> response = restTemplate.exchange(
                    ollamaUrl + "/api/embeddings",
                    HttpMethod.POST,
                    entity,
                    String.class
            );

            JsonNode root = objectMapper.readTree(response.getBody());
            JsonNode embNode = root.path("embedding");
            if (embNode.isArray()) {
                float[] embedding = new float[embNode.size()];
                for (int i = 0; i < embNode.size(); i++) {
                    embedding[i] = (float) embNode.get(i).asDouble();
                }
                return embedding;
            }
        } catch (Exception e) {
            System.err.println("Failed to generate embedding for text: " + text.substring(0, Math.min(30, text.length())) + "... Error: " + e.getMessage());
        }
        return null;
    }

    /**
     * Sync all active products, calculate embeddings and store them in Elasticsearch if missing.
     */
    public synchronized void ingestProducts() {
        System.out.println("=== Starting RAG Product Ingestion to Elasticsearch ===");
        try {
            List<Product> products = productRepository.findAllActive();
            int ingestedCount = 0;
            
            for (Product p : products) {
                // Check if it already exists in ES and has an embedding
                java.util.Optional<ProductIndex> idxOpt = productSearchRepository.findById(p.getId().toString());
                if (idxOpt.isPresent() && idxOpt.get().getEmbedding() != null) {
                    // Already has embedding, skip
                    continue;
                }
                
                String text = String.format("Product: %s. SKU: %s. Price: %.2f. Description: %s.",
                        p.getProductName(), p.getSku(), p.getPrice() != null ? p.getPrice().doubleValue() : 0.0, p.getDiscription());
                
                float[] embedding = getEmbedding(text);
                if (embedding != null) {
                    ProductIndex doc = idxOpt.orElseGet(() -> ProductIndex.builder()
                            .id(p.getId().toString())
                            .productName(p.getProductName())
                            .sku(p.getSku())
                            .price(p.getPrice())
                            .description(p.getDiscription())
                            .categoryId(p.getCategoryId())
                            .brandId(p.getBrandId())
                            .status(p.getStatus())
                            .isDeleted(p.isDeleted())
                            .imageUrl(p.getImageUrl())
                            .build());
                    
                    doc.setEmbedding(embedding);
                    productSearchRepository.save(doc);
                    ingestedCount++;
                    System.out.println("Ingested embedding for Product ID: " + p.getId());
                }
            }
            System.out.println("=== RAG Ingestion completed. Calculated & Saved " + ingestedCount + " new product embeddings to Elasticsearch ===");
        } catch (Exception e) {
            System.err.println("RAG Ingestion error: " + e.getMessage());
        }
    }

    /**
     * Recompute and update embedding for a single product asynchronously.
     */
    public void recomputeEmbeddingAsync(Long productId, String text) {
        new Thread(() -> {
            try {
                System.out.println("Calculating embedding asynchronously for Product ID: " + productId);
                float[] embedding = getEmbedding(text);
                if (embedding != null) {
                    java.util.Optional<ProductIndex> idxOpt = productSearchRepository.findById(productId.toString());
                    if (idxOpt.isPresent()) {
                        ProductIndex doc = idxOpt.get();
                        doc.setEmbedding(embedding);
                        productSearchRepository.save(doc);
                        System.out.println("Successfully updated embedding in ES for Product ID: " + productId);
                    }
                }
            } catch (Exception e) {
                System.err.println("Failed to recompute embedding asynchronously: " + e.getMessage());
            }
        }).start();
    }

    /**
     * Search top N products closest to query using Elasticsearch KNN Vector Search.
     */
    public List<VectorEntry> retrieveSimilarProducts(String query, int topN) {
        float[] queryEmbedding = getEmbedding(query);
        if (queryEmbedding == null) {
            return new ArrayList<>();
        }

        try {
            List<Float> queryVector = new ArrayList<>();
            for (float val : queryEmbedding) {
                queryVector.add(val);
            }

            co.elastic.clients.elasticsearch._types.KnnQuery knnQuery = co.elastic.clients.elasticsearch._types.KnnQuery.of(k -> k
                    .field("embedding")
                    .queryVector(queryVector)
                    .k(topN)
                    .numCandidates(50)
            );

            org.springframework.data.elasticsearch.core.query.Query nativeQuery = org.springframework.data.elasticsearch.client.elc.NativeQuery.builder()
                    .withKnnQuery(knnQuery)
                    .build();

            org.springframework.data.elasticsearch.core.SearchHits<ProductIndex> hits = elasticsearchOperations.search(nativeQuery, ProductIndex.class);

            List<VectorEntry> results = new ArrayList<>();
            for (org.springframework.data.elasticsearch.core.SearchHit<ProductIndex> hit : hits) {
                ProductIndex doc = hit.getContent();
                if (doc != null && !doc.isDeleted() && "ACTIVE".equals(doc.getStatus())) {
                    results.add(VectorEntry.builder()
                            .productId(Long.parseLong(doc.getId()))
                            .productName(doc.getProductName())
                            .price(doc.getPrice() != null ? doc.getPrice().doubleValue() : 0.0)
                            .sku(doc.getSku())
                            .description(doc.getDescription())
                            .embedding(doc.getEmbedding())
                            .build());
                }
            }
            return results;
        } catch (Exception e) {
            System.err.println("Elasticsearch KNN Search failed: " + e.getMessage());
            e.printStackTrace();
            return new ArrayList<>();
        }
    }
}
