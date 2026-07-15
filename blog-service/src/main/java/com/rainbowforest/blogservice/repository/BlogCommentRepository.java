package com.rainbowforest.blogservice.repository;

import com.rainbowforest.blogservice.entity.BlogComment;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BlogCommentRepository extends JpaRepository<BlogComment, Long> {

    List<BlogComment> findByPostIdAndStatusOrderByCreatedAtDesc(Long postId, BlogComment.CommentStatus status);

    Page<BlogComment> findByPostIdOrderByCreatedAtDesc(Long postId, Pageable pageable);
}
