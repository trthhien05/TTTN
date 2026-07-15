package com.rainbowforest.categoryservice.config;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Autowired
    private JwtCookieFilter jwtCookieFilter;

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .csrf(csrf -> csrf.disable())
            .cors(cors -> cors.disable())
            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(authz -> authz
                .requestMatchers(org.springframework.http.HttpMethod.GET, "/v1/categories/**").permitAll()
                .requestMatchers("/v1/categories/**").hasAuthority("ROLE_ADMIN")
                .anyRequest().authenticated()
            )
        // .oauth2ResourceServer(oauth2 -> oauth2
        //     .jwt(Customizer.withDefaults())
        // )
            .addFilterBefore(jwtCookieFilter, UsernamePasswordAuthenticationFilter.class);
        
        return http.build();
    }
}
