package com.umkm.kasir.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.nio.file.Path;
import java.nio.file.Paths;

/**
 * Menyajikan berkas unggahan (foto produk) pada /uploads/** dari folder app.upload-dir.
 */
@Configuration
public class WebConfig implements WebMvcConfigurer {

    private final String lokasiUnggah;

    public WebConfig(@Value("${app.upload-dir:./uploads}") String uploadDir) {
        Path absolut = Paths.get(uploadDir).toAbsolutePath().normalize();
        String uri = absolut.toUri().toString();
        this.lokasiUnggah = uri.endsWith("/") ? uri : uri + "/";
    }

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        registry.addResourceHandler("/uploads/**").addResourceLocations(lokasiUnggah);
    }
}
