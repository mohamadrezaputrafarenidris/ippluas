package com.umkm.kasir.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI kasirUmkmOpenApi() {
        return new OpenAPI()
                .info(new Info()
                        .title("Sistem Kasir UMKM")
                        .version("1.0.0")
                        .description("REST API sistem kasir UMKM dengan pemesanan pelanggan. "
                                + "Gunakan tombol Authorize dan masukkan token JWT dari /api/auth/login."))
                .components(new Components()
                        .addSecuritySchemes("bearerAuth", new SecurityScheme()
                                .type(SecurityScheme.Type.HTTP)
                                .scheme("bearer")
                                .bearerFormat("JWT")));
    }
}
