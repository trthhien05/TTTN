package com.rainbowforest.blogservice.controller;

import com.rainbowforest.blogservice.entity.BlogComment;
import com.rainbowforest.blogservice.entity.BlogPost;
import com.rainbowforest.blogservice.service.BlogService;
import com.rainbowforest.blogservice.service.ImageService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/blogs")
public class BlogController {

    @Autowired
    private BlogService blogService;

    @Autowired
    private ImageService imageService;

    // ─── Public Endpoints ─────────────────────────────────

    @GetMapping
    public ResponseEntity<Page<BlogPost>> getPublishedPosts(
            @RequestParam(required = false) String query,
            @RequestParam(required = false) String tag,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        
        PageRequest pageRequest = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        return ResponseEntity.ok(blogService.getPublishedPosts(query, tag, pageRequest));
    }

    @GetMapping("/featured")
    public ResponseEntity<List<BlogPost>> getFeaturedPosts() {
        PageRequest pageRequest = PageRequest.of(0, 3, Sort.by(Sort.Direction.DESC, "createdAt"));
        Page<BlogPost> posts = blogService.getPublishedPosts(null, null, pageRequest);
        return ResponseEntity.ok(posts.getContent());
    }

    @GetMapping("/{slug}")
    public ResponseEntity<BlogPost> getPostBySlug(@PathVariable String slug) {
        try {
            return ResponseEntity.ok(blogService.getPostBySlug(slug));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @PostMapping("/{postId}/comments")
    public ResponseEntity<BlogComment> addComment(
            @PathVariable Long postId,
            @RequestBody BlogComment comment) {
        try {
            return ResponseEntity.status(HttpStatus.CREATED).body(blogService.addComment(postId, comment));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/{postId}/comments")
    public ResponseEntity<List<BlogComment>> getApprovedComments(@PathVariable Long postId) {
        return ResponseEntity.ok(blogService.getApprovedCommentsForPost(postId));
    }

    // ─── Admin Endpoints (Require ROLE_ADMIN) ──────────────

    @GetMapping("/admin/all")
    public ResponseEntity<Page<BlogPost>> getAllPosts(
            @RequestParam(required = false) String query,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        
        PageRequest pageRequest = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        return ResponseEntity.ok(blogService.getAllPosts(query, pageRequest));
    }

    @GetMapping("/admin/{id}")
    public ResponseEntity<BlogPost> getPostById(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(blogService.getPostById(id));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @PostMapping("/admin")
    public ResponseEntity<BlogPost> createPost(@RequestBody BlogPost post) {
        return ResponseEntity.status(HttpStatus.CREATED).body(blogService.createPost(post));
    }

    @PutMapping("/admin/{id}")
    public ResponseEntity<BlogPost> updatePost(
            @PathVariable Long id,
            @RequestBody BlogPost post) {
        try {
            return ResponseEntity.ok(blogService.updatePost(id, post));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @DeleteMapping("/admin/{id}")
    public ResponseEntity<Map<String, String>> deletePost(@PathVariable Long id) {
        try {
            blogService.deletePost(id);
            Map<String, String> response = new HashMap<>();
            response.put("message", "Post deleted successfully");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @PostMapping("/admin/upload")
    public ResponseEntity<Map<String, String>> uploadImage(@RequestParam("file") MultipartFile file) {
        try {
            String url = imageService.uploadImage(file);
            Map<String, String> response = new HashMap<>();
            response.put("url", url);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", e.getMessage() != null ? e.getMessage() : "Upload failed"));
        }
    }

    @GetMapping("/admin/posts/{postId}/comments")
    public ResponseEntity<Page<BlogComment>> getPostComments(
            @PathVariable Long postId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        
        PageRequest pageRequest = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        return ResponseEntity.ok(blogService.getCommentsForPost(postId, pageRequest));
    }

    @PutMapping("/admin/comments/{id}/status")
    public ResponseEntity<BlogComment> updateCommentStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> payload) {
        try {
            String statusStr = payload.get("status");
            BlogComment.CommentStatus status = BlogComment.CommentStatus.valueOf(statusStr.toUpperCase());
            return ResponseEntity.ok(blogService.updateCommentStatus(id, status));
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }
}
