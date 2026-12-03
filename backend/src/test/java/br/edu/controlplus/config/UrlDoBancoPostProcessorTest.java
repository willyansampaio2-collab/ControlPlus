package br.edu.controlplus.config;

import org.junit.jupiter.api.Test;
import static org.assertj.core.api.Assertions.*;

class UrlDoBancoPostProcessorTest {
    @Test void converteEnderecoDoNeonParaJdbc() {
        var valores = UrlDoBancoPostProcessor.converter(
            "postgresql://aluno:s%40nha@ep-x-123.us-east-1.aws.neon.tech/controlplus?sslmode=require&channel_binding=require");
        assertThat(valores).containsEntry("DB_URL",
                "jdbc:postgresql://ep-x-123.us-east-1.aws.neon.tech/controlplus?sslmode=require")
            .containsEntry("DB_USER", "aluno")
            .containsEntry("DB_PASSWORD", "s@nha");
    }

    @Test void mantemAPortaQuandoInformada() {
        assertThat(UrlDoBancoPostProcessor.converter("postgres://u:p@host:5433/banco"))
            .containsEntry("DB_URL", "jdbc:postgresql://host:5433/banco");
    }

    @Test void recusaOutroTipoDeBanco() {
        assertThatThrownBy(() -> UrlDoBancoPostProcessor.converter("mysql://u:p@host/banco"))
            .isInstanceOf(IllegalArgumentException.class);
    }
}
