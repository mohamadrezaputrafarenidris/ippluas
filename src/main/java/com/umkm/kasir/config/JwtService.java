package com.umkm.kasir.config;

import com.umkm.kasir.AturanBisnis;
import com.umkm.kasir.model.User;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.Date;

/**
 * Membuat dan membaca token JWT (HS256). Token memuat username, id, nama, dan peran.
 */
@Service
public class JwtService {

    private final SecretKey key;
    private final long expirationMinutes;
    private final Clock clock;

    public JwtService(@Value("${app.jwt.secret}") String secret,
                      @Value("${app.jwt.expiration-minutes:720}") long expirationMinutes,
                      Clock clock) {
        if (secret == null || secret.getBytes(StandardCharsets.UTF_8).length < AturanBisnis.MIN_PANJANG_SECRET_JWT) {
            throw new IllegalStateException("JWT secret (JWT_SECRET) minimal "
                    + AturanBisnis.MIN_PANJANG_SECRET_JWT + " byte");
        }
        this.key = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
        this.expirationMinutes = expirationMinutes;
        this.clock = clock;
    }

    public String buatToken(User user) {
        Instant sekarang = Instant.now(clock);
        return Jwts.builder()
                .subject(user.getUsername())
                .claim("uid", user.getId())
                .claim("nama", user.getNama())
                .claim("peran", user.getPeran().name())
                .issuedAt(Date.from(sekarang))
                .expiration(Date.from(sekarang.plus(Duration.ofMinutes(expirationMinutes))))
                .signWith(key, Jwts.SIG.HS256)
                .compact();
    }

    /**
     * Membaca username dari token. Melempar JwtException bila token tidak valid atau kedaluwarsa.
     */
    public String ambilUsername(String token) {
        Claims claims = Jwts.parser()
                .verifyWith(key)
                .clock(() -> Date.from(Instant.now(clock)))
                .build()
                .parseSignedClaims(token)
                .getPayload();
        return claims.getSubject();
    }
}
