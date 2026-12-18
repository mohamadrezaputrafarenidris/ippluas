package com.umkm.kasir.config;

import com.umkm.kasir.AturanBisnis;
import com.umkm.kasir.model.User;
import com.umkm.kasir.repository.UserRepository;
import io.jsonwebtoken.JwtException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

/**
 * Membaca header Authorization: Bearer token, lalu mengisi SecurityContext.
 */
@Component
public class JwtFilter extends OncePerRequestFilter {

    /** Atribut request yang menandai token ada tetapi tidak valid. */
    public static final String ATRIBUT_TOKEN_TIDAK_VALID = "tokenTidakValid";

    private final JwtService jwtService;
    private final UserRepository userRepository;

    public JwtFilter(JwtService jwtService, UserRepository userRepository) {
        this.jwtService = jwtService;
        this.userRepository = userRepository;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {
        String header = request.getHeader(AturanBisnis.HEADER_AUTHORIZATION);
        if (header != null && !header.isBlank() && SecurityContextHolder.getContext().getAuthentication() == null) {
            if (header.startsWith(AturanBisnis.PREFIX_AUTHORIZATION)) {
                String token = header.substring(AturanBisnis.PREFIX_AUTHORIZATION.length()).trim();
                try {
                    String username = jwtService.ambilUsername(token);
                    if (username != null) {
                        User user = userRepository.findByUsername(username).orElse(null);
                        if (user != null && user.isAktif()) {
                            UserPrincipal principal = new UserPrincipal(user.getId(), user.getUsername(),
                                    user.getNama(), user.getPeran());
                            UsernamePasswordAuthenticationToken authentication =
                                    new UsernamePasswordAuthenticationToken(principal, null, principal.getAuthorities());
                            authentication.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                            SecurityContextHolder.getContext().setAuthentication(authentication);
                        }
                    }
                } catch (JwtException | IllegalArgumentException ex) {
                    SecurityContextHolder.clearContext();
                    request.setAttribute(ATRIBUT_TOKEN_TIDAK_VALID, Boolean.TRUE);
                }
            } else {
                request.setAttribute(ATRIBUT_TOKEN_TIDAK_VALID, Boolean.TRUE);
            }
        }
        filterChain.doFilter(request, response);
    }
}
