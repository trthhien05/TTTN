package com.rainbowforest.productcatalogservice.repository;

import com.rainbowforest.productcatalogservice.entity.ChatSession;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface ChatSessionRepository extends JpaRepository<ChatSession, Long> {

    Optional<ChatSession> findBySessionId(String sessionId);

    @Query("SELECT s FROM ChatSession s WHERE s.status IN ('PENDING_SUPPORT', 'ACTIVE_SUPPORT') ORDER BY s.lastActiveTime DESC")
    List<ChatSession> findActiveOrPendingSessions();
}
