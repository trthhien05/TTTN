package com.rainbowforest.blogservice.service;

import com.rainbowforest.blogservice.entity.BlogComment;
import com.rainbowforest.blogservice.entity.BlogPost;
import com.rainbowforest.blogservice.repository.BlogCommentRepository;
import com.rainbowforest.blogservice.repository.BlogPostRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.text.Normalizer;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.regex.Pattern;

@Service
@Transactional
public class BlogServiceImpl implements BlogService {

    @Autowired
    private BlogPostRepository blogPostRepository;

    @Autowired
    private BlogCommentRepository blogCommentRepository;

    @Override
    public Page<BlogPost> getPublishedPosts(String query, String tag, Pageable pageable) {
        if (query != null && !query.trim().isEmpty()) {
            return blogPostRepository.findByStatusAndTitleContainingIgnoreCase(BlogPost.PostStatus.PUBLISHED, query, pageable);
        }
        if (tag != null && !tag.trim().isEmpty()) {
            return blogPostRepository.findByStatusAndTagsContainingIgnoreCase(BlogPost.PostStatus.PUBLISHED, tag, pageable);
        }
        return blogPostRepository.findByStatus(BlogPost.PostStatus.PUBLISHED, pageable);
    }

    @Override
    public BlogPost getPostBySlug(String slug) {
        BlogPost post = blogPostRepository.findBySlugAndStatus(slug, BlogPost.PostStatus.PUBLISHED)
                .orElseThrow(() -> new IllegalArgumentException("Post not found or is not published: " + slug));
        post.setViewCount(post.getViewCount() + 1);
        return blogPostRepository.save(post);
    }

    @Override
    public BlogPost createPost(BlogPost post) {
        if (post.getSlug() == null || post.getSlug().trim().isEmpty()) {
            post.setSlug(toSlug(post.getTitle()));
        } else {
            post.setSlug(toSlug(post.getSlug()));
        }
        // Ensure slug is unique
        int count = 1;
        String originalSlug = post.getSlug();
        while (blogPostRepository.findBySlug(post.getSlug()).isPresent()) {
            post.setSlug(originalSlug + "-" + count);
            count++;
        }
        post.setViewCount(0L);
        return blogPostRepository.save(post);
    }

    @Override
    public BlogPost updatePost(Long id, BlogPost postData) {
        BlogPost existing = blogPostRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Post not found with ID: " + id));
        
        existing.setTitle(postData.getTitle());
        existing.setSummary(postData.getSummary());
        existing.setContent(postData.getContent());
        existing.setCoverImage(postData.getCoverImage());
        existing.setAuthor(postData.getAuthor());
        existing.setTags(postData.getTags());
        existing.setStatus(postData.getStatus());
        existing.setRecommendedProductIds(postData.getRecommendedProductIds());

        if (postData.getSlug() != null && !postData.getSlug().trim().isEmpty() && !postData.getSlug().equals(existing.getSlug())) {
            existing.setSlug(toSlug(postData.getSlug()));
            // Check uniqueness
            int count = 1;
            String originalSlug = existing.getSlug();
            while (blogPostRepository.findBySlug(existing.getSlug()).isPresent()) {
                existing.setSlug(originalSlug + "-" + count);
                count++;
            }
        }
        
        return blogPostRepository.save(existing);
    }

    @Override
    public void deletePost(Long id) {
        blogPostRepository.deleteById(id);
    }

    @Override
    public Page<BlogPost> getAllPosts(String query, Pageable pageable) {
        if (query != null && !query.trim().isEmpty()) {
            return blogPostRepository.findByTitleContainingIgnoreCase(query, pageable);
        }
        return blogPostRepository.findAll(pageable);
    }

    @Override
    public BlogPost getPostById(Long id) {
        return blogPostRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Post not found with ID: " + id));
    }

    @Override
    public BlogComment addComment(Long postId, BlogComment comment) {
        // Ensure post exists
        blogPostRepository.findById(postId)
                .orElseThrow(() -> new IllegalArgumentException("Post not found with ID: " + postId));
        comment.setPostId(postId);
        comment.setStatus(BlogComment.CommentStatus.PENDING); // Pending admin moderation
        return blogCommentRepository.save(comment);
    }

    @Override
    public List<BlogComment> getApprovedCommentsForPost(Long postId) {
        return blogCommentRepository.findByPostIdAndStatusOrderByCreatedAtDesc(postId, BlogComment.CommentStatus.APPROVED);
    }

    @Override
    public Page<BlogComment> getCommentsForPost(Long postId, Pageable pageable) {
        return blogCommentRepository.findByPostIdOrderByCreatedAtDesc(postId, pageable);
    }

    @Override
    public BlogComment updateCommentStatus(Long id, BlogComment.CommentStatus status) {
        BlogComment comment = blogCommentRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Comment not found with ID: " + id));
        comment.setStatus(status);
        return blogCommentRepository.save(comment);
    }

    // Helper method to create a clean slug
    private static final Pattern NONLATIN = Pattern.compile("[^\\w-]");
    private static final Pattern WHITESPACE = Pattern.compile("[\\s]");
    private static final Pattern MULTIDASH = Pattern.compile("-+");

    private String toSlug(String input) {
        if (input == null) return "";
        String nowhitespace = WHITESPACE.matcher(input.trim()).replaceAll("-");
        String normalized = Normalizer.normalize(nowhitespace, Normalizer.Form.NFD);
        String slug = NONLATIN.matcher(normalized).replaceAll("");
        slug = MULTIDASH.matcher(slug).replaceAll("-");
        return slug.toLowerCase(Locale.ENGLISH);
    }
}
