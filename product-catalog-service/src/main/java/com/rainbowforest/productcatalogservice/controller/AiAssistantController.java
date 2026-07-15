package com.rainbowforest.productcatalogservice.controller;

import com.rainbowforest.productcatalogservice.dto.AiChatRequest;
import com.rainbowforest.productcatalogservice.dto.AiChatResponse;
import com.rainbowforest.productcatalogservice.entity.ChatMessage;
import com.rainbowforest.productcatalogservice.entity.ChatSession;
import com.rainbowforest.productcatalogservice.repository.ChatMessageRepository;
import com.rainbowforest.productcatalogservice.repository.ChatSessionRepository;
import com.rainbowforest.productcatalogservice.service.AiAssistantService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.rainbowforest.productcatalogservice.service.SseService;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/ai")
@CrossOrigin(origins = "*")
public class AiAssistantController {

    @Autowired
    private AiAssistantService aiAssistantService;

    @Autowired
    private ChatSessionRepository chatSessionRepository;

    @Autowired
    private ChatMessageRepository chatMessageRepository;

    @Autowired
    private SseService sseService;
    @Autowired
    private com.rainbowforest.productcatalogservice.service.RagService ragService;

    @PostMapping("/chat")
    public ResponseEntity<AiChatResponse> chat(@RequestBody AiChatRequest request) {
        return ResponseEntity.ok(aiAssistantService.getConsultation(request));
    }

    @PostMapping("/ingest")
    public ResponseEntity<String> triggerIngestion() {
        new Thread(() -> ragService.ingestProducts()).start();
        return ResponseEntity.ok("RAG Product Ingestion triggered asynchronously.");
    }

    @GetMapping(value = "/chat/stream/{sessionId}", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter streamChat(@PathVariable("sessionId") String sessionId) {
        return sseService.createEmitter(sessionId);
    }

    @GetMapping(value = "/support/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter streamSupport() {
        return sseService.createAdminEmitter();
    }

    @PostMapping("/handoff")
    public ResponseEntity<ChatSession> handoff(@RequestParam("sessionId") String sessionId) {
        ChatSession session = chatSessionRepository.findBySessionId(sessionId)
                .orElse(ChatSession.builder()
                        .sessionId(sessionId)
                        .status("AI_ASSISTING")
                        .lastActiveTime(LocalDateTime.now())
                        .build());

        session.setStatus("PENDING_SUPPORT");
        session.setLastActiveTime(LocalDateTime.now());
        chatSessionRepository.save(session);

        // Add a system log message
        ChatMessage logMsg = ChatMessage.builder()
                .sessionId(sessionId)
                .sender("system")
                .text("Khách hàng đã yêu cầu kết nối với tư vấn viên.")
                .timestamp(LocalDateTime.now())
                .build();
        chatMessageRepository.save(logMsg);

        // Notify SSE
        sseService.broadcastMessage(sessionId, logMsg);
        sseService.broadcastSessionUpdate(session);

        return ResponseEntity.ok(session);
    }

    @GetMapping("/support/sessions")
    public ResponseEntity<List<ChatSession>> getActiveSessions() {
        return ResponseEntity.ok(chatSessionRepository.findActiveOrPendingSessions());
    }

    @PostMapping("/support/takeover/{sessionId}")
    public ResponseEntity<?> takeover(@PathVariable("sessionId") String sessionId, @RequestParam(value = "agentId", required = false) String agentIdParam) {
        String agentId = SecurityContextHolder.getContext().getAuthentication().getName();
        if (agentId == null || agentId.isBlank()) {
            agentId = "admin";
        }

        Optional<ChatSession> sessionOpt = chatSessionRepository.findBySessionId(sessionId);
        if (sessionOpt.isPresent()) {
            ChatSession session = sessionOpt.get();
            session.setStatus("ACTIVE_SUPPORT");
            session.setAssignedAgentId(agentId);
            session.setLastActiveTime(LocalDateTime.now());
            chatSessionRepository.save(session);

            // Add system log
            ChatMessage logMsg = ChatMessage.builder()
                    .sessionId(sessionId)
                    .sender("system")
                    .text("Tư vấn viên " + agentId + " đã tiếp quản cuộc trò chuyện.")
                    .timestamp(LocalDateTime.now())
                    .build();
            chatMessageRepository.save(logMsg);

            // Notify SSE
            sseService.broadcastMessage(sessionId, logMsg);
            sseService.broadcastSessionUpdate(session);

            return ResponseEntity.ok(session);
        }
        return ResponseEntity.notFound().build();
    }

    @PostMapping("/support/send/{sessionId}")
    public ResponseEntity<?> sendAgentMessage(
            @PathVariable("sessionId") String sessionId,
            @RequestParam(value = "agentId", required = false) String agentIdParam,
            @RequestBody String messageText) {
        
        String loggedInAgent = SecurityContextHolder.getContext().getAuthentication().getName();
        if (loggedInAgent == null || loggedInAgent.isBlank()) {
            loggedInAgent = "admin";
        }

        Optional<ChatSession> sessionOpt = chatSessionRepository.findBySessionId(sessionId);
        if (sessionOpt.isPresent()) {
            ChatSession session = sessionOpt.get();
            
            // Verify access control: only the assigned agent can reply
            if (!"ACTIVE_SUPPORT".equals(session.getStatus()) || !loggedInAgent.equals(session.getAssignedAgentId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Bạn không có quyền gửi tin nhắn trong phiên chat này.");
            }

            session.setLastActiveTime(LocalDateTime.now());
            chatSessionRepository.save(session);

            ChatMessage message = ChatMessage.builder()
                    .sessionId(sessionId)
                    .sender("agent")
                    .text(messageText)
                    .timestamp(LocalDateTime.now())
                    .build();
            
            chatMessageRepository.save(message);

            // Notify SSE
            sseService.broadcastMessage(sessionId, message);
            sseService.broadcastSessionUpdate(session);

            return ResponseEntity.ok(message);
        }
        return ResponseEntity.notFound().build();
    }

    @PostMapping("/support/close/{sessionId}")
    public ResponseEntity<?> closeSession(@PathVariable("sessionId") String sessionId) {
        String loggedInAgent = SecurityContextHolder.getContext().getAuthentication().getName();
        if (loggedInAgent == null || loggedInAgent.isBlank()) {
            loggedInAgent = "admin";
        }

        Optional<ChatSession> sessionOpt = chatSessionRepository.findBySessionId(sessionId);
        if (sessionOpt.isPresent()) {
            ChatSession session = sessionOpt.get();

            // Verify access control: only the assigned agent can close
            if (!"ACTIVE_SUPPORT".equals(session.getStatus()) || !loggedInAgent.equals(session.getAssignedAgentId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Bạn không có quyền kết thúc phiên chat này.");
            }

            session.setStatus("CLOSED");
            session.setLastActiveTime(LocalDateTime.now());
            chatSessionRepository.save(session);

            ChatMessage logMsg = ChatMessage.builder()
                    .sessionId(sessionId)
                    .sender("system")
                    .text("Cuộc trò chuyện đã kết thúc.")
                    .timestamp(LocalDateTime.now())
                    .build();
            chatMessageRepository.save(logMsg);

            // Notify SSE
            sseService.broadcastMessage(sessionId, logMsg);
            sseService.broadcastSessionUpdate(session);

            return ResponseEntity.ok(session);
        }
        return ResponseEntity.notFound().build();
    }

    @GetMapping("/chat/messages/{sessionId}")
    public ResponseEntity<List<ChatMessage>> getChatMessages(@PathVariable("sessionId") String sessionId) {
        return ResponseEntity.ok(chatMessageRepository.findBySessionIdOrderByTimestampAsc(sessionId));
    }

    @GetMapping("/session/{sessionId}")
    public ResponseEntity<ChatSession> getSession(@PathVariable("sessionId") String sessionId) {
        return chatSessionRepository.findBySessionId(sessionId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
}
