package com.rainbowforest.productcatalogservice.config;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.rainbowforest.productcatalogservice.entity.ChatMessage;
import com.rainbowforest.productcatalogservice.entity.ChatSession;
import com.rainbowforest.productcatalogservice.service.SseService;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.redis.connection.RedisConnectionFactory;
import org.springframework.data.redis.listener.ChannelTopic;
import org.springframework.data.redis.listener.RedisMessageListenerContainer;

@Configuration
public class RedisConfig {

    @Bean
    public RedisMessageListenerContainer redisContainer(RedisConnectionFactory connectionFactory,
                                                        SseService sseService,
                                                        ObjectMapper objectMapper) {
        RedisMessageListenerContainer container = new RedisMessageListenerContainer();
        container.setConnectionFactory(connectionFactory);

        // Add message listener for chat-messages channel
        container.addMessageListener((message, pattern) -> {
            try {
                String body = new String(message.getBody());
                ChatMessage chatMessage = objectMapper.readValue(body, ChatMessage.class);
                sseService.sendLocalMessage(chatMessage.getSessionId(), chatMessage);
            } catch (Exception e) {
                System.err.println("Error processing Redis chat-message Pub/Sub: " + e.getMessage());
            }
        }, new ChannelTopic("chat-messages"));

        // Add message listener for chat-sessions channel
        container.addMessageListener((message, pattern) -> {
            try {
                String body = new String(message.getBody());
                ChatSession chatSession = objectMapper.readValue(body, ChatSession.class);
                sseService.sendLocalSessionUpdate(chatSession);
            } catch (Exception e) {
                System.err.println("Error processing Redis chat-session Pub/Sub: " + e.getMessage());
            }
        }, new ChannelTopic("chat-sessions"));

        return container;
    }
}
