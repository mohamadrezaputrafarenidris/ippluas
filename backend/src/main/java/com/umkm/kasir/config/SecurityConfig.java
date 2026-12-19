package com.umkm.kasir.config;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.umkm.kasir.AturanBisnis;
import com.umkm.kasir.dto.response.ErrorResponse;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.io.IOException;
import java.time.Clock;
import java.time.OffsetDateTime;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.Arrays;
import java.util.List;

/**
 * Konfigurasi keamanan: stateless JWT, pembatasan endpoint per peran,
 * dan format JSON seragam untuk error 401 dan 403.
 */
@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http, JwtFilter jwtFilter,
                                                   ObjectMapper objectMapper, Clock clock) throws Exception {
        http
                .csrf(AbstractHttpConfigurer::disable)
                .cors(Customizer.withDefaults())
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .headers(headers -> headers.frameOptions(frame -> frame.sameOrigin()))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers("/api/auth/**", "/swagger-ui.html", "/swagger-ui/**",
                                "/v3/api-docs/**", "/h2-console/**", "/error").permitAll()
                        .requestMatchers(HttpMethod.GET, "/uploads/**").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/produk", "/api/produk/**").authenticated()
                        .requestMatchers("/api/produk/**").hasRole("PEMILIK")
                        .requestMatchers("/api/promo/**").hasRole("PEMILIK")
                        .requestMatchers("/api/pemilik/**").hasRole("PEMILIK")
                        .requestMatchers("/api/laporan/**").hasRole("PEMILIK")
                        .requestMatchers("/api/kasir/**").hasRole("KASIR")
                        .requestMatchers(HttpMethod.GET, "/api/pesanan/*/struk").hasAnyRole("PELANGGAN", "KASIR")
                        .requestMatchers(HttpMethod.GET, "/api/pesanan/{id:[0-9]+}").hasAnyRole("PELANGGAN", "KASIR")
                        .requestMatchers("/api/pesanan/**").hasRole("PELANGGAN")
                        .requestMatchers("/api/pengguna/**").authenticated()
                        .anyRequest().authenticated())
                .exceptionHandling(ex -> ex
                        .authenticationEntryPoint((request, response, authException) -> {
                            boolean tokenAda = request.getAttribute(JwtFilter.ATRIBUT_TOKEN_TIDAK_VALID) != null;
                            String kode = tokenAda ? AturanBisnis.KODE_TOKEN_TIDAK_VALID : AturanBisnis.KODE_TANPA_TOKEN;
                            tulisError(response, objectMapper, clock, HttpServletResponse.SC_UNAUTHORIZED, kode);
                        })
                        .accessDeniedHandler((request, response, accessDeniedException) ->
                                tulisError(response, objectMapper, clock, HttpServletResponse.SC_FORBIDDEN,
                                        AturanBisnis.KODE_AKSES_DITOLAK)))
                .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource(
            @Value("${app.cors.allowed-origins:http://localhost:5173}") String allowedOrigins) {
        List<String> origins = Arrays.stream(allowedOrigins.split(","))
                .map(String::trim)
                .filter(origin -> !origin.isEmpty())
                .toList();
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOrigins(origins);
        configuration.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(List.of("Authorization", "Content-Type"));
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }

    private static void tulisError(HttpServletResponse response, ObjectMapper objectMapper, Clock clock,
                                   int status, String kode) throws IOException {
        response.setStatus(status);
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        response.setCharacterEncoding("UTF-8");
        String waktu = OffsetDateTime.now(clock)
                .truncatedTo(ChronoUnit.SECONDS)
                .format(DateTimeFormatter.ISO_OFFSET_DATE_TIME);
        ErrorResponse body = new ErrorResponse(status, kode, AturanBisnis.pesanDariKode(kode), waktu);
        objectMapper.writeValue(response.getWriter(), body);
    }
}
