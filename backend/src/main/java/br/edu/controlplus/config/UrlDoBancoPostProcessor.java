package br.edu.controlplus.config;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.env.EnvironmentPostProcessor;
import org.springframework.core.env.ConfigurableEnvironment;
import org.springframework.core.env.MapPropertySource;
import java.net.URI;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;

// Hospedagens de PostgreSQL (Neon, Render...) entregam um único endereço no formato
// postgresql://usuario:senha@host:porta/banco?sslmode=require. O Java precisa dele
// separado (URL JDBC, usuário e senha). Se a variável DATABASE_URL existir e DB_URL
// não, esta classe faz a conversão antes de a aplicação ler as configurações.
public class UrlDoBancoPostProcessor implements EnvironmentPostProcessor {

    @Override
    public void postProcessEnvironment(ConfigurableEnvironment ambiente, SpringApplication aplicacao) {
        String endereco = ambiente.getProperty("DATABASE_URL");
        if (endereco == null || endereco.isBlank() || ambiente.containsProperty("DB_URL")) return;
        ambiente.getPropertySources().addFirst(new MapPropertySource("databaseUrl", converter(endereco)));
    }

    static Map<String, Object> converter(String endereco) {
        URI uri = URI.create(endereco.trim());
        if (!"postgres".equals(uri.getScheme()) && !"postgresql".equals(uri.getScheme())) {
            throw new IllegalArgumentException("DATABASE_URL deve começar com postgresql://");
        }
        String porta = uri.getPort() > 0 ? ":" + uri.getPort() : "";
        String jdbc = "jdbc:postgresql://" + uri.getHost() + porta + uri.getPath();
        // Só o sslmode interessa ao driver; outros parâmetros (ex.: channel_binding) são do libpq.
        if (uri.getQuery() != null) {
            for (String parte : uri.getQuery().split("&")) {
                if (parte.startsWith("sslmode=")) jdbc += "?" + parte;
            }
        }
        Map<String, Object> valores = new HashMap<>();
        valores.put("DB_URL", jdbc);
        String usuario = uri.getRawUserInfo();
        if (usuario != null) {
            String[] partes = usuario.split(":", 2);
            valores.put("DB_USER", decodificar(partes[0]));
            if (partes.length > 1) valores.put("DB_PASSWORD", decodificar(partes[1]));
        }
        return valores;
    }

    private static String decodificar(String texto) {
        return URLDecoder.decode(texto, StandardCharsets.UTF_8);
    }
}
