package com.example.demo.Security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

/**
 * Sépare {@link PasswordEncoder} de {@link SecurityConfig} pour éviter les cycles de dépendances.
 * Ne pas exposer {@code AuthenticationManager} ici : avec {@code oauth2Login}, cela provoque une récursion
 * infinie sur {@code authenticate} (StackOverflowError / HTTP 500).
 */
@Configuration
public class EncodingConfig {

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}
