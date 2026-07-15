package com.rainbowforest.apigateway.filter;

import org.springframework.cloud.gateway.filter.GatewayFilter;
import org.springframework.cloud.gateway.filter.factory.AbstractGatewayFilterFactory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;
import java.util.Map;

@Component
public class MaintenanceGatewayFilterFactory extends AbstractGatewayFilterFactory<MaintenanceGatewayFilterFactory.Config> {

    private final WebClient webClient;

    public MaintenanceGatewayFilterFactory(WebClient.Builder webClientBuilder) {
        super(Config.class);
        this.webClient = webClientBuilder.baseUrl("http://user-service").build();
    }

    @Override
    public GatewayFilter apply(Config config) {
        return (exchange, chain) -> {
            // Bypass for Admin Cookie (Session based)
            // Admins should be able to access everything even in maintenance mode
            if (exchange.getRequest().getCookies().containsKey("auth_token")) {
                return chain.filter(exchange);
            }

            // Check maintenance status from User Service
            return webClient.get()
                    .uri("/accounts/api/admin/settings/public/maintenance-status")
                    .retrieve()
                    .bodyToMono(Map.class)
                    .flatMap(response -> {
                        if (response != null && Boolean.TRUE.equals(response.get("maintenanceMode"))) {
                            exchange.getResponse().setStatusCode(HttpStatus.SERVICE_UNAVAILABLE);
                            return exchange.getResponse().setComplete();
                        }
                        return chain.filter(exchange);
                    })
                    .onErrorResume(e -> {
                        // Fail-safe: allow traffic if we can't determine the status
                        return chain.filter(exchange);
                    });
        };
    }

    public static class Config {
        // Putting this here to make it a valid GatewayFilterFactory
    }
}
