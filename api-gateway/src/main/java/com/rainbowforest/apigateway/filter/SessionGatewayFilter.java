package com.rainbowforest.apigateway.filter;

import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.core.Ordered;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

@Component
public class SessionGatewayFilter implements GlobalFilter, Ordered {

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        String path = exchange.getRequest().getURI().getPath();
        
        // Bỏ qua xử lý session cho các luồng đăng nhập/xác thực để tránh 403 nếu Redis chưa sẵn sàng
        if (path.contains("/login") || path.contains("/register") || path.contains("/eureka")) {
            return chain.filter(exchange);
        }

        return exchange.getSession().flatMap(session -> {
            // Gắn Session ID vào Header để các service con có thể nhận diện
            ServerHttpRequest request = exchange.getRequest().mutate()
                    .header("X-Session-Id", session.getId())
                    .build();
            
            return chain.filter(exchange.mutate().request(request).build());
        }).switchIfEmpty(chain.filter(exchange));
    }

    @Override
    public int getOrder() {
        return -1; // Chạy ưu tiên cao nhất
    }
}