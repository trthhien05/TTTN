package com.rainbowforest.blogservice.repository;

import com.rainbowforest.blogservice.entity.BlogPost;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface BlogPostRepository extends JpaRepository<BlogPost, Long> {

    Optional<BlogPost> findBySlugAndStatus(String slug, BlogPost.PostStatus status);

    Optional<BlogPost> findBySlug(String slug);

    Page<BlogPost> findByStatus(BlogPost.PostStatus status, Pageable pageable);

    Page<BlogPost> findByStatusAndTitleContainingIgnoreCase(BlogPost.PostStatus status, String title, Pageable pageable);

    Page<BlogPost> findByStatusAndTagsContainingIgnoreCase(BlogPost.PostStatus status, String tag, Pageable pageable);

    Page<BlogPost> findByTitleContainingIgnoreCase(String title, Pageable pageable);
}
