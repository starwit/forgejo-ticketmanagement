package de.starwit.application.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;

/**
 * Without the profiles "auth" or "auth-dev" the application runs without
 * authentication, e.g. for local development.
 */
@Profile("!auth & !auth-dev")
@Configuration
public class NoSecurityConfig {

    @Bean
    SecurityFilterChain noSecurity(HttpSecurity http) throws Exception {
        http
                .authorizeHttpRequests(auth -> auth.anyRequest().permitAll())
                .csrf(csrf -> csrf.disable());
        return http.build();
    }
}
