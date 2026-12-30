package com.scm.config;

import com.scm.services.SecurityCustomUserDetailService;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.util.matcher.AntPathRequestMatcher;

/**
 * Spring Security configuration:
 * - Encrypts passwords with BCrypt.
 * - Secures /user/** endpoints behind form-based session authentication.
 * - Leaves public landing, registration, login, and static asset paths accessible.
 * - Applies CSRF protection, session fixation protection, and clean logout handling.
 */
@Configuration
@EnableWebSecurity
public class SecurityConfig {

    private final SecurityCustomUserDetailService userDetailService;

    public SecurityConfig(SecurityCustomUserDetailService userDetailService) {
        this.userDetailService = userDetailService;
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder(12);
    }

    @Bean
    public DaoAuthenticationProvider authenticationProvider() {
        DaoAuthenticationProvider provider = new DaoAuthenticationProvider();
        provider.setUserDetailsService(userDetailService);
        provider.setPasswordEncoder(passwordEncoder());
        return provider;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http.authenticationProvider(authenticationProvider());

        http.authorizeHttpRequests(authorize -> authorize
            .requestMatchers("/user/**").authenticated()
            .requestMatchers("/", "/home", "/register", "/do-register", "/login",
                             "/css/**", "/js/**", "/images/**", "/error").permitAll()
            .anyRequest().authenticated()
        );

        http.formLogin(form -> form
            .loginPage("/login")
            .loginProcessingUrl("/authenticate")
            .usernameParameter("email")
            .passwordParameter("password")
            .defaultSuccessUrl("/user/dashboard", true)
            .failureUrl("/login?error=true")
            .permitAll()
        );

        http.logout(logout -> logout
            .logoutRequestMatcher(new AntPathRequestMatcher("/do-logout", "POST"))
            .logoutSuccessUrl("/login?logout=true")
            .invalidateHttpSession(true)
            .deleteCookies("JSESSIONID")
            .clearAuthentication(true)
            .permitAll()
        );

        http.sessionManagement(session -> session
            .sessionCreationPolicy(SessionCreationPolicy.IF_REQUIRED)
            .sessionFixation(fixation -> fixation.migrateSession())
            .maximumSessions(2)
            .expiredUrl("/login?expired=true")
        );

        return http.build();
    }
}
