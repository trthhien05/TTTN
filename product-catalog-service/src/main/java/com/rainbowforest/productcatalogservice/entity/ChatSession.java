package com.rainbowforest.productcatalogservice.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "chat_sessions")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ChatSession {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "session_id", unique = true, nullable = false)
    private String sessionId;

    @Column(name = "status", nullable = false)
    private String status; // AI_ASSISTING, PENDING_SUPPORT, ACTIVE_SUPPORT, CLOSED

    @Column(name = "assigned_agent_id")
    private String assignedAgentId;

    @Column(name = "last_active_time")
    private LocalDateTime lastActiveTime;
}
