package com.rainbowforest.productcatalogservice.service;

import com.rainbowforest.productcatalogservice.entity.ChatMessage;
import com.rainbowforest.productcatalogservice.entity.ChatSession;
import org.springframework.stereotype.Service;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.IOException;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;

@Service
public class SseService {

    @org.springframework.beans.factory.annotation.Autowired
    private org.springframework.data.redis.core.StringRedisTemplate redisTemplate;

    @org.springframework.beans.factory.annotation.Autowired
    private com.fasterxml.jackson.databind.ObjectMapper objectMapper;

    // Map sessionId -> list of active emitters for that session (user side)
    private final Map<String, List<SseEmitter>> userEmitters = new ConcurrentHashMap<>();

    // List of active emitters for the admin console (all admins share updates)
    private final List<SseEmitter> adminEmitters = new CopyOnWriteArrayList<>();

    private static final long TIMEOUT = 30 * 60 * 1000L; // 30 minutes

    public SseEmitter createEmitter(String sessionId) {
        SseEmitter emitter = new SseEmitter(TIMEOUT);
        
        userEmitters.computeIfAbsent(sessionId, k -> new CopyOnWriteArrayList<>()).add(emitter);

        emitter.onCompletion(() -> removeUserEmitter(sessionId, emitter));
        emitter.onTimeout(() -> removeUserEmitter(sessionId, emitter));
        emitter.onError((ex) -> removeUserEmitter(sessionId, emitter));

        // Send initial connection event to avoid timeout
        try {
            emitter.send(SseEmitter.event().name("init").data("connected"));
        } catch (IOException e) {
            removeUserEmitter(sessionId, emitter);
        }

        return emitter;
    }

    public SseEmitter createAdminEmitter() {
        SseEmitter emitter = new SseEmitter(TIMEOUT);
        
        adminEmitters.add(emitter);

        emitter.onCompletion(() -> removeAdminEmitter(emitter));
        emitter.onTimeout(() -> removeAdminEmitter(emitter));
        emitter.onError((ex) -> removeAdminEmitter(emitter));

        // Send initial connection event
        try {
            emitter.send(SseEmitter.event().name("init").data("connected"));
        } catch (IOException e) {
            removeAdminEmitter(emitter);
        }

        return emitter;
    }

    private void removeUserEmitter(String sessionId, SseEmitter emitter) {
        List<SseEmitter> list = userEmitters.get(sessionId);
        if (list != null) {
            list.remove(emitter);
            if (list.isEmpty()) {
                userEmitters.remove(sessionId);
            }
        }
    }

    private void removeAdminEmitter(SseEmitter emitter) {
        adminEmitters.remove(emitter);
    }

    public void broadcastMessage(String sessionId, ChatMessage message) {
        try {
            String json = objectMapper.writeValueAsString(message);
            redisTemplate.convertAndSend("chat-messages", json);
        } catch (Exception e) {
            System.err.println("Error publishing chat-message to Redis: " + e.getMessage());
            // Fallback: send locally
            sendLocalMessage(sessionId, message);
        }
    }

    public void broadcastSessionUpdate(ChatSession session) {
        try {
            String json = objectMapper.writeValueAsString(session);
            redisTemplate.convertAndSend("chat-sessions", json);
        } catch (Exception e) {
            System.err.println("Error publishing chat-session update to Redis: " + e.getMessage());
            // Fallback: send locally
            sendLocalSessionUpdate(session);
        }
    }

    public void sendLocalMessage(String sessionId, ChatMessage message) {
        // Send to user
        List<SseEmitter> list = userEmitters.get(sessionId);
        if (list != null) {
            for (SseEmitter emitter : list) {
                try {
                    emitter.send(SseEmitter.event().name("message").data(message));
                } catch (IOException e) {
                    removeUserEmitter(sessionId, emitter);
                }
            }
        }

        // Also notify admins with the message and session info
        for (SseEmitter emitter : adminEmitters) {
            try {
                emitter.send(SseEmitter.event().name("message").data(message));
            } catch (IOException e) {
                removeAdminEmitter(emitter);
            }
        }
    }

    public void sendLocalSessionUpdate(ChatSession session) {
        for (SseEmitter emitter : adminEmitters) {
            try {
                emitter.send(SseEmitter.event().name("session").data(session));
            } catch (IOException e) {
                removeAdminEmitter(emitter);
            }
        }
    }
}
