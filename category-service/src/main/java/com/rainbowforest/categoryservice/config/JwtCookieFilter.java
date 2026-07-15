package com.rainbowforest.categoryservice.config;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Collections;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.lang.NonNull;

@Component
public class JwtCookieFilter extends OncePerRequestFilter {

    private static final Logger logger = LoggerFactory.getLogger(JwtCookieFilter.class);

    @Autowired
    private JwtProvider jwtProvider;

    @Override
    protected void doFilterInternal(@NonNull HttpServletRequest request, @NonNull HttpServletResponse response, @NonNull FilterChain filterChain)
            throws ServletException, IOException {

        String token = null;
        
        // 1. Try to get from Cookie
        if (request.getCookies() != null) {
            for (Cookie cookie : request.getCookies()) {
                if ("auth_token".equals(cookie.getName())) {
                    token = cookie.getValue();
                    logger.debug("Found auth_token cookie in category-service: {}", token != null ? "present" : "null");
                    break;
                }
            }
        } else {
            logger.debug("No cookies found in category-service request to {}", request.getRequestURI());
        }
        
        // 2. Try to get from Header (Bearer token)
        String authHeader = request.getHeader("Authorization");
        if (token == null && authHeader != null && authHeader.startsWith("Bearer ")) {
            token = authHeader.substring(7);
            logger.debug("Found Bearer token in Authorization header");
        }

        if (token != null) {
            if (jwtProvider.validateToken(token)) {
                String username = jwtProvider.extractUsername(token);
                String role = jwtProvider.extractRole(token);
                logger.debug("Token validated successfully for user: {} with role: {}", username, role);

                if (username != null && SecurityContextHolder.getContext().getAuthentication() == null) {
                    UsernamePasswordAuthenticationToken authToken = new UsernamePasswordAuthenticationToken(
                            username, null, Collections.singletonList(new SimpleGrantedAuthority(role)));
                    authToken.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                    SecurityContextHolder.getContext().setAuthentication(authToken);
                    logger.debug("Authentication set in SecurityContext for {}", username);
                }
            } else {
                logger.warn("Token validation failed in category-service");
            }
        } else {
            logger.debug("No auth_token or Bearer token found for URI: {}", request.getRequestURI());
        }

        filterChain.doFilter(request, response);
    }
}
