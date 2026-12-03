package br.edu.controlplus.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

// CORS em um só lugar, valendo para todas as rotas da API (antes só /usuarios tinha).
// As origens vêm da propriedade controlplus.cors.origens; o padrão "*" serve apenas
// para a demonstração local (app Expo no navegador ou no celular).
@Configuration
public class CorsConfig implements WebMvcConfigurer {
    private final String[] origens;

    public CorsConfig(@Value("${controlplus.cors.origens:*}") String[] origens) {
        this.origens = origens;
    }

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/**")
            .allowedOrigins(origens)
            .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS");
    }
}
