package com.rainbowforest.productcatalogservice.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.rainbowforest.productcatalogservice.dto.AiChatRequest;
import com.rainbowforest.productcatalogservice.dto.AiChatResponse;
import com.rainbowforest.productcatalogservice.entity.ChatMessage;
import com.rainbowforest.productcatalogservice.entity.ChatSession;
import com.rainbowforest.productcatalogservice.entity.Product;
import com.rainbowforest.productcatalogservice.repository.ChatMessageRepository;
import com.rainbowforest.productcatalogservice.repository.ChatSessionRepository;
import com.rainbowforest.productcatalogservice.repository.ProductRepository;
import com.rainbowforest.productcatalogservice.elasticsearch.ProductSearchRepository;
import com.rainbowforest.productcatalogservice.document.ProductIndex;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

@Service
public class AiAssistantService {

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private ChatSessionRepository chatSessionRepository;

    @Autowired
    private ChatMessageRepository chatMessageRepository;

    @Autowired
    private ProductSearchRepository productSearchRepository;

    @Autowired
    private SseService sseService;

    @Value("${google.ai.api.key:}")
    private String apiKey;

    @Value("${ai.provider:gemini}")
    private String aiProvider;

    @Value("${ollama.api.url:http://localhost:11434}")
    private String ollamaUrl;

    @Value("${ollama.model:qwen2.5}")
    private String ollamaModel;

    @Autowired
    private RagService ragService;

    @Value("${openrouter.api.key:}")
    private String openRouterApiKey;

    @Value("${openrouter.model:meta-llama/llama-3-8b-instruct:free}")
    private String openRouterModel;

    private final String GEMINI_API_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=";

    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper = new ObjectMapper();

    public AiAssistantService() {
        org.springframework.http.client.SimpleClientHttpRequestFactory factory = new org.springframework.http.client.SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(10000);
        factory.setReadTimeout(120000);
        this.restTemplate = new RestTemplate(factory);
    }

    public AiChatResponse getConsultation(AiChatRequest request) {
        String sessionId = request.getSessionId();
        
        // Fallback to simple query if no sessionId provided
        if (sessionId == null || sessionId.isBlank()) {
            return getConsultationSimple(request.getMessage());
        }

        // 1. Get or create chat session
        ChatSession session = chatSessionRepository.findBySessionId(sessionId)
                .orElseGet(() -> chatSessionRepository.save(ChatSession.builder()
                        .sessionId(sessionId)
                        .status("AI_ASSISTING")
                        .lastActiveTime(LocalDateTime.now())
                        .build()));

        // 2. Save user message to database
        String msgText = request.getMessage();
        if (msgText != null && msgText.length() > 4000) {
            msgText = msgText.substring(0, 4000);
        }
        ChatMessage userMsg = ChatMessage.builder()
                .sessionId(sessionId)
                .sender("user")
                .text(msgText)
                .timestamp(LocalDateTime.now())
                .build();
        chatMessageRepository.save(userMsg);

        // Broadcast user message to SSE
        sseService.broadcastMessage(sessionId, userMsg);
        sseService.broadcastSessionUpdate(session);

        session.setLastActiveTime(LocalDateTime.now());

        // 3. Check session status
        if ("PENDING_SUPPORT".equals(session.getStatus()) || "ACTIVE_SUPPORT".equals(session.getStatus())) {
            chatSessionRepository.save(session);
            return AiChatResponse.builder()
                    .response("Yêu cầu của bạn đang được xử lý bởi tư vấn viên. Vui lòng chờ phản hồi.")
                    .status(session.getStatus())
                    .recommendedProducts(new ArrayList<>())
                    .build();
        }

        // Update to AI_ASSISTING if it was closed or in a weird state
        if (!"AI_ASSISTING".equals(session.getStatus())) {
            session.setStatus("AI_ASSISTING");
        }
        chatSessionRepository.save(session);

        if ("gemini".equalsIgnoreCase(aiProvider) && (apiKey == null || apiKey.isBlank())) {
            String fallback = "Xin lỗi, tôi chưa được cấu hình API Key cho Gemini. Vui lòng thiết lập 'google.ai.api.key' trong cấu hình hệ thống.";
            ChatMessage botMsg = ChatMessage.builder()
                    .sessionId(sessionId)
                    .sender("bot")
                    .text(fallback)
                    .timestamp(LocalDateTime.now())
                    .build();
            chatMessageRepository.save(botMsg);
            sseService.broadcastMessage(sessionId, botMsg);
            
            return AiChatResponse.builder()
                    .response(fallback)
                    .status("AI_ASSISTING")
                    .recommendedProducts(new ArrayList<>())
                    .build();
        } else if ("openrouter".equalsIgnoreCase(aiProvider) && (openRouterApiKey == null || openRouterApiKey.isBlank())) {
            String fallback = "Xin lỗi, tôi chưa được cấu hình API Key cho OpenRouter. Vui lòng thiết lập 'openrouter.api.key' trong cấu hình hệ thống.";
            ChatMessage botMsg = ChatMessage.builder()
                    .sessionId(sessionId)
                    .sender("bot")
                    .text(fallback)
                    .timestamp(LocalDateTime.now())
                    .build();
            chatMessageRepository.save(botMsg);
            sseService.broadcastMessage(sessionId, botMsg);
            
            return AiChatResponse.builder()
                    .response(fallback)
                    .status("AI_ASSISTING")
                    .recommendedProducts(new ArrayList<>())
                    .build();
        }

        // 4. Fetch products for context using RAG (In-Memory Vector Store)
        List<com.rainbowforest.productcatalogservice.dto.VectorEntry> activeResults = ragService.retrieveSimilarProducts(request.getMessage(), 5);

        String productContext;
        if (activeResults.isEmpty()) {
            productContext = "Không tìm thấy thông tin sản phẩm phù hợp trong kho.";
        } else {
            productContext = activeResults.stream()
                    .map(p -> String.format("- %s: Giá %.0f VND, SKU: %s. Mô tả: %s", 
                            p.getProductName(), p.getPrice(), p.getSku(), p.getDescription()))
                    .collect(Collectors.joining("\n"));
        }

        // 5. Load message history for context (up to 10 messages)
        List<ChatMessage> history = chatMessageRepository.findBySessionIdOrderByTimestampAsc(sessionId);
        StringBuilder conversationHistory = new StringBuilder();
        int startIndex = Math.max(0, history.size() - 10);
        for (int i = startIndex; i < history.size(); i++) {
            ChatMessage msg = history.get(i);
            if ("user".equalsIgnoreCase(msg.getSender())) {
                conversationHistory.append("Khách hàng: ").append(msg.getText()).append("\n");
            } else if ("bot".equalsIgnoreCase(msg.getSender())) {
                String text = msg.getText();
                if (text != null && (text.startsWith("Có lỗi xảy ra") || text.startsWith("Hiện tại trợ lý AI") || text.startsWith("Không thể kết nối") || text.startsWith("Xin lỗi, tôi chưa được cấu hình"))) {
                    continue;
                }
                conversationHistory.append("Trợ lý: ").append(text).append("\n");
            } else if ("agent".equalsIgnoreCase(msg.getSender())) {
                conversationHistory.append("Tư vấn viên: ").append(msg.getText()).append("\n");
            }
        }

        // 6. Build System Instruction with context & instructions
        String systemInstructionText = "Bạn là trợ lý ảo tư vấn sản phẩm thông minh của cửa hàng Kyubee. " +
                "Nhiệm vụ của bạn là hỗ trợ khách hàng tìm kiếm và lựa chọn sản phẩm phù hợp. " +
                "Dưới đây là danh sách sản phẩm hiện có trong kho:\n" + productContext + "\n\n" +
                "QUY TẮC BẮT BUỘC:\n" +
                "1. Hãy trả lời thân thiện, chuyên nghiệp và ngắn gọn.\n" +
                "2. Khi gợi ý hoặc giới thiệu sản phẩm cho khách hàng, bạn BẮT BUỘC phải liệt kê mã SKU của các sản phẩm đó ở cuối tin nhắn theo định dạng sau: `[PRODUCTS: SKU1, SKU2, ...]` (ví dụ: `[PRODUCTS: AS-X85-GASKET]`). Chỉ sử dụng mã SKU thực tế của các sản phẩm có trong kho ở trên. Không được tự bịa ra SKU khác.\n" +
                "3. Khi khách hàng hỏi về trạng thái đơn hàng (ví dụ: đơn hàng ở đâu, kiểm tra đơn hàng), hãy khéo léo yêu cầu khách hàng cung cấp mã đơn hàng. Nếu họ đã cung cấp hoặc khi bạn hiển thị trạng thái đơn hàng, hãy thêm thẻ tiến trình ở cuối tin nhắn theo định dạng: `[ORDER_STEPPER: CONFIRMED]` (hoặc PACKING, SHIPPING, DELIVERED tùy theo ngữ cảnh).\n" +
                "4. Nếu khách hàng muốn gặp nhân viên tư vấn hoặc khi bạn không trả lời được câu hỏi sau 2 lần thử, hãy thêm thẻ: `[AGENT_HANDOFF]` ở cuối tin nhắn.";

        String userPrompt = "Lịch sử trò chuyện:\n" + conversationHistory.toString() + "\nTrợ lý:";

        // 7. Call AI API (Ollama / OpenRouter / Gemini)
        try {
            String aiResponse = "";
            if ("ollama".equalsIgnoreCase(aiProvider) || "openrouter".equalsIgnoreCase(aiProvider)) {
                String apiUrl = "ollama".equalsIgnoreCase(aiProvider) 
                        ? ollamaUrl + "/v1/chat/completions" 
                        : "https://openrouter.ai/api/v1/chat/completions";
                String modelName = "ollama".equalsIgnoreCase(aiProvider) ? ollamaModel : openRouterModel;

                Map<String, Object> body = new HashMap<>();
                body.put("model", modelName);
                
                List<Map<String, String>> messagesList = new ArrayList<>();
                
                Map<String, String> systemMsg = new HashMap<>();
                systemMsg.put("role", "system");
                systemMsg.put("content", systemInstructionText);
                messagesList.add(systemMsg);
                Map<String, String> userMsgPayload = new HashMap<>();
                userMsgPayload.put("role", "user");
                userMsgPayload.put("content", userPrompt);
                messagesList.add(userMsgPayload);

                body.put("messages", messagesList);
                body.put("stream", false);

                HttpHeaders headers = new HttpHeaders();
                headers.setContentType(MediaType.APPLICATION_JSON);
                if ("openrouter".equalsIgnoreCase(aiProvider)) {
                    headers.set("Authorization", "Bearer " + openRouterApiKey);
                    headers.set("HTTP-Referer", "http://localhost:3000");
                    headers.set("X-Title", "Kyubee Chatbot RAG");
                }

                HttpEntity<Map<String, Object>> entity = new HttpEntity<>(body, headers);

                ResponseEntity<String> response = restTemplate.exchange(
                        apiUrl,
                        HttpMethod.POST,
                        entity,
                        String.class
                );

                JsonNode root = objectMapper.readTree(response.getBody());
                JsonNode choices = root.path("choices");
                if (choices.isArray() && choices.size() > 0) {
                    aiResponse = choices.get(0).path("message").path("content").asText();
                } else {
                    throw new IllegalStateException("Invalid response structure from LLM: " + response.getBody());
                }
            } else {
                Map<String, Object> body = new HashMap<>();
                
                // Set system_instruction
                Map<String, Object> systemInstruction = new HashMap<>();
                Map<String, String> instructionPart = new HashMap<>();
                instructionPart.put("text", systemInstructionText);
                systemInstruction.put("parts", List.of(instructionPart));
                body.put("system_instruction", systemInstruction);

                // Set contents
                Map<String, Object> content = new HashMap<>();
                Map<String, String> part = new HashMap<>();
                part.put("text", userPrompt);
                content.put("parts", List.of(part));
                body.put("contents", List.of(content));

                HttpHeaders headers = new HttpHeaders();
                headers.setContentType(MediaType.APPLICATION_JSON);
                HttpEntity<Map<String, Object>> entity = new HttpEntity<>(body, headers);

                ResponseEntity<String> response = restTemplate.exchange(
                        GEMINI_API_URL + apiKey,
                        HttpMethod.POST,
                        entity,
                        String.class
                );

                JsonNode root = objectMapper.readTree(response.getBody());

                JsonNode candidates = root.path("candidates");
                if (!candidates.isArray() || candidates.size() == 0) {
                    throw new IllegalStateException("Gemini response missing candidates: " + response.getBody());
                }

                JsonNode firstCandidate = candidates.get(0);
                JsonNode contentNode = firstCandidate.path("content");
                JsonNode parts = contentNode.path("parts");
                if (!parts.isArray() || parts.size() == 0) {
                    throw new IllegalStateException("Gemini response missing parts: " + response.getBody());
                }

                JsonNode firstPart = parts.get(0);
                aiResponse = firstPart.path("text").asText();
            }

            if (aiResponse == null || aiResponse.isBlank()) {
                throw new IllegalStateException("AI response missing text content");
            }

            System.out.println("=== GEMINI DEBUG ===");

            System.out.println("Instruction: " + systemInstructionText);
            System.out.println("Response: " + aiResponse);
            System.out.println("====================");

            // Check if AI requested agent handoff in the text
            if (aiResponse.contains("[AGENT_HANDOFF]")) {
                session.setStatus("PENDING_SUPPORT");
                chatSessionRepository.save(session);
                
                ChatMessage sysMsg = ChatMessage.builder()
                        .sessionId(sessionId)
                        .sender("system")
                        .text("Hệ thống tự động yêu cầu gặp tư vấn viên.")
                        .timestamp(LocalDateTime.now())
                        .build();
                chatMessageRepository.save(sysMsg);
                sseService.broadcastMessage(sessionId, sysMsg);
                sseService.broadcastSessionUpdate(session);
            }

            // Save AI response to messages history
            String textToSave = aiResponse;
            if (textToSave != null && textToSave.length() > 4000) {
                textToSave = textToSave.substring(0, 4000);
            }
            ChatMessage botMsg = ChatMessage.builder()
                    .sessionId(sessionId)
                    .sender("bot")
                    .text(textToSave)
                    .timestamp(LocalDateTime.now())
                    .build();
            chatMessageRepository.save(botMsg);
            sseService.broadcastMessage(sessionId, botMsg);

            // Extract recommended products by SKU - Robust regex matching (case-insensitive, singular/plural, flexible colon spaces)
            List<Product> recommendedProducts = new ArrayList<>();
            Pattern pattern = Pattern.compile("\\[PRODUCT(?:S)?\\s*:\\s*([^\\]]+)\\]", Pattern.CASE_INSENSITIVE);
            Matcher matcher = pattern.matcher(aiResponse);
            if (matcher.find()) {
                String skusStr = matcher.group(1);
                String[] skus = skusStr.split("[,;|\\s]+");
                for (String sku : skus) {
                    String cleanedSku = sku.trim();
                    if (!cleanedSku.isEmpty()) {
                        productRepository.findBySku(cleanedSku).ifPresent(recommendedProducts::add);
                    }
                }
            }

            return AiChatResponse.builder()
                    .response(aiResponse)
                    .status(session.getStatus())
                    .recommendedProducts(recommendedProducts)
                    .build();
        } catch (Exception e) {
            e.printStackTrace();
            String rawMsg = e.getMessage() != null ? e.getMessage() : "";
            String errorMsg;
            if (rawMsg.contains("429") || rawMsg.contains("RESOURCE_EXHAUSTED") || rawMsg.contains("Quota exceeded")) {
                errorMsg = "Hiện tại trợ lý AI đang nhận được quá nhiều yêu cầu hoặc đã hết lượt yêu cầu miễn phí (Vượt giới hạn Quota). Vui lòng thử lại sau ít phút hoặc kết nối trực tiếp với tư vấn viên.";
            } else if (rawMsg.contains("Connection refused") || rawMsg.contains("ConnectException") || rawMsg.contains("ResourceAccessException")) {
                errorMsg = "Không thể kết nối đến trợ lý AI chạy cục bộ (Ollama). Vui lòng kiểm tra xem Ollama đã được bật tại '" + ollamaUrl + "' chưa, và bạn đã tải mô hình '" + ollamaModel + "' bằng lệnh `ollama run " + ollamaModel + "` chưa.";
            } else {
                errorMsg = "Có lỗi xảy ra khi kết nối với trợ lý AI: " + rawMsg;
            }
            if (errorMsg.length() > 4000) {
                errorMsg = errorMsg.substring(0, 4000);
            }
            ChatMessage botMsg = ChatMessage.builder()
                    .sessionId(sessionId)
                    .sender("bot")
                    .text(errorMsg)
                    .timestamp(LocalDateTime.now())
                    .build();
            chatMessageRepository.save(botMsg);
            sseService.broadcastMessage(sessionId, botMsg);
            
            return AiChatResponse.builder()
                    .response(errorMsg)
                    .status("AI_ASSISTING")
                    .recommendedProducts(new ArrayList<>())
                    .build();
        }
    }

    private AiChatResponse getConsultationSimple(String userMessage) {
        if ("gemini".equalsIgnoreCase(aiProvider) && (apiKey == null || apiKey.isBlank())) {
            return AiChatResponse.builder()
                    .response("Xin lỗi, tôi chưa được cấu hình API Key cho Gemini.")
                    .status("AI_ASSISTING")
                    .recommendedProducts(new ArrayList<>())
                    .build();
        } else if ("openrouter".equalsIgnoreCase(aiProvider) && (openRouterApiKey == null || openRouterApiKey.isBlank())) {
            return AiChatResponse.builder()
                    .response("Xin lỗi, tôi chưa được cấu hình API Key cho OpenRouter.")
                    .status("AI_ASSISTING")
                    .recommendedProducts(new ArrayList<>())
                    .build();
        }

        // Fetch products for context using RAG (In-Memory Vector Store)
        List<com.rainbowforest.productcatalogservice.dto.VectorEntry> activeResults = ragService.retrieveSimilarProducts(userMessage, 5);

        String productContext;
        if (activeResults.isEmpty()) {
            productContext = "Không tìm thấy thông tin sản phẩm phù hợp.";
        } else {
            productContext = activeResults.stream()
                    .map(p -> String.format("- %s: Giá %.0f VND, SKU: %s.", p.getProductName(), p.getPrice(), p.getSku()))
                    .collect(Collectors.joining("\n"));
        }

        String systemInstructionText = "Bạn là trợ lý ảo tư vấn sản phẩm thông minh của cửa hàng Kyubee. " +
                "Nhiệm vụ của bạn là hỗ trợ khách hàng tìm kiếm và lựa chọn sản phẩm phù hợp. " +
                "Dưới đây là danh sách sản phẩm hiện có trong kho:\n" + productContext + "\n\n" +
                "QUY TẮC BẮT BUỘC:\n" +
                "1. Hãy trả lời thân thiện, chuyên nghiệp và ngắn gọn.\n" +
                "2. Khi gợi ý hoặc giới thiệu sản phẩm cho khách hàng, bạn BẮT BUỘC phải liệt kê mã SKU của các sản phẩm đó ở cuối tin nhắn theo định dạng sau: `[PRODUCTS: SKU1, SKU2, ...]` (ví dụ: `[PRODUCTS: AS-X85-GASKET]`). Chỉ sử dụng mã SKU thực tế của các sản phẩm có trong kho ở trên. Không được tự bịa ra SKU khác.";

        String userPrompt = "Khách hàng: " + userMessage + "\nTrợ lý:";

        try {
            String aiResponse = "";
            if ("ollama".equalsIgnoreCase(aiProvider) || "openrouter".equalsIgnoreCase(aiProvider)) {
                String apiUrl = "ollama".equalsIgnoreCase(aiProvider) 
                        ? ollamaUrl + "/v1/chat/completions" 
                        : "https://openrouter.ai/api/v1/chat/completions";
                String modelName = "ollama".equalsIgnoreCase(aiProvider) ? ollamaModel : openRouterModel;

                Map<String, Object> body = new HashMap<>();
                body.put("model", modelName);
                
                List<Map<String, String>> messagesList = new ArrayList<>();
                
                Map<String, String> systemMsg = new HashMap<>();
                systemMsg.put("role", "system");
                systemMsg.put("content", systemInstructionText);
                messagesList.add(systemMsg);

                Map<String, String> userMsgPayload = new HashMap<>();
                userMsgPayload.put("role", "user");
                userMsgPayload.put("content", userPrompt);
                messagesList.add(userMsgPayload);

                body.put("messages", messagesList);
                body.put("stream", false);

                HttpHeaders headers = new HttpHeaders();
                headers.setContentType(MediaType.APPLICATION_JSON);
                if ("openrouter".equalsIgnoreCase(aiProvider)) {
                    headers.set("Authorization", "Bearer " + openRouterApiKey);
                    headers.set("HTTP-Referer", "http://localhost:3000");
                    headers.set("X-Title", "Kyubee Chatbot RAG");
                }

                HttpEntity<Map<String, Object>> entity = new HttpEntity<>(body, headers);

                ResponseEntity<String> response = restTemplate.exchange(
                        apiUrl,
                        HttpMethod.POST,
                        entity,
                        String.class
                );

                JsonNode root = objectMapper.readTree(response.getBody());
                JsonNode choices = root.path("choices");
                if (choices.isArray() && choices.size() > 0) {
                    aiResponse = choices.get(0).path("message").path("content").asText();
                } else {
                    throw new IllegalStateException("Invalid response structure from LLM: " + response.getBody());
                }
            } else {
                Map<String, Object> body = new HashMap<>();
                
                // Set system_instruction
                Map<String, Object> systemInstruction = new HashMap<>();
                Map<String, String> instructionPart = new HashMap<>();
                instructionPart.put("text", systemInstructionText);
                systemInstruction.put("parts", List.of(instructionPart));
                body.put("system_instruction", systemInstruction);

                // Set contents
                Map<String, Object> content = new HashMap<>();
                Map<String, String> part = new HashMap<>();
                part.put("text", userPrompt);
                content.put("parts", List.of(part));
                body.put("contents", List.of(content));

                HttpHeaders headers = new HttpHeaders();
                headers.setContentType(MediaType.APPLICATION_JSON);
                HttpEntity<Map<String, Object>> entity = new HttpEntity<>(body, headers);

                ResponseEntity<String> response = restTemplate.exchange(
                        GEMINI_API_URL + apiKey,
                        HttpMethod.POST,
                        entity,
                        String.class
                );

                JsonNode root = objectMapper.readTree(response.getBody());

                JsonNode candidates = root.path("candidates");
                if (!candidates.isArray() || candidates.size() == 0) {
                    throw new IllegalStateException("Gemini response missing candidates: " + response.getBody());
                }

                JsonNode firstCandidate = candidates.get(0);
                JsonNode contentNode = firstCandidate.path("content");
                JsonNode parts = contentNode.path("parts");
                if (!parts.isArray() || parts.size() == 0) {
                    throw new IllegalStateException("Gemini response missing parts: " + response.getBody());
                }

                JsonNode firstPart = parts.get(0);
                aiResponse = firstPart.path("text").asText();
            }

            if (aiResponse == null || aiResponse.isBlank()) {
                throw new IllegalStateException("AI response missing text content");
            }

            return AiChatResponse.builder()
                    .response(aiResponse)
                    .status("AI_ASSISTING")
                    .recommendedProducts(new ArrayList<>())
                    .build();
        } catch (Exception e) {
            e.printStackTrace();
            String rawMsg = e.getMessage() != null ? e.getMessage() : "";
            String errorMsg;
            if (rawMsg.contains("429") || rawMsg.contains("RESOURCE_EXHAUSTED") || rawMsg.contains("Quota exceeded")) {
                errorMsg = "Hiện tại trợ lý AI đang nhận được quá nhiều yêu cầu hoặc đã hết lượt yêu cầu miễn phí trong ngày. Vui lòng thử lại sau ít phút.";
            } else if (rawMsg.contains("Connection refused") || rawMsg.contains("ConnectException") || rawMsg.contains("ResourceAccessException")) {
                errorMsg = "Không thể kết nối đến trợ lý AI chạy cục bộ (Ollama). Vui lòng kiểm tra xem Ollama đã được bật tại '" + ollamaUrl + "' chưa, và bạn đã tải mô hình '" + ollamaModel + "' bằng lệnh `ollama run " + ollamaModel + "` chưa.";
            } else {
                errorMsg = "Có lỗi xảy ra khi kết nối với trợ lý AI: " + rawMsg;
            }
            return AiChatResponse.builder()
                    .response(errorMsg)
                    .status("AI_ASSISTING")
                    .recommendedProducts(new ArrayList<>())
                    .build();
        }
    }
}
