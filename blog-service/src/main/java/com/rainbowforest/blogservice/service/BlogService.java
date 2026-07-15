package com.rainbowforest.blogservice.service;

import com.rainbowforest.blogservice.entity.BlogComment;
import com.rainbowforest.blogservice.entity.BlogPost;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;

public interface BlogService {

    Page<BlogPost> getPublishedPosts(String query, String tag, Pageable pageable);

    BlogPost getPostBySlug(String slug);

    BlogPost createPost(BlogPost post);

    BlogPost updatePost(Long id, BlogPost post);

    void deletePost(Long id);

    Page<BlogPost> getAllPosts(String query, Pageable pageable);

    BlogPost getPostById(Long id);

    BlogComment addComment(Long postId, BlogComment comment);

    List<BlogComment> getApprovedCommentsForPost(Long postId);

    Page<BlogComment> getCommentsForPost(Long postId, Pageable pageable);

    BlogComment updateCommentStatus(Long id, BlogComment.CommentStatus status);
}
