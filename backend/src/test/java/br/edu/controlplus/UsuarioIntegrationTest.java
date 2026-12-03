package br.edu.controlplus;

import br.edu.controlplus.repository.*;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import static org.assertj.core.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
import static org.springframework.http.MediaType.APPLICATION_JSON;

// Cadastro de usuários e CORS, pelo HTTP, com o banco descartável H2.
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class UsuarioIntegrationTest {
    @Autowired MockMvc mvc;
    @Autowired UsuarioRepository usuarios;
    @Autowired ProgressoDiarioRepository progressos;

    @BeforeEach
    void limpar() {
        progressos.deleteAll();
        usuarios.deleteAll();
    }

    String corpo(String email) {
        return "{\"nome\":\"Aluno\",\"email\":\"" + email + "\",\"metaDias\":30}";
    }

    @Test void criaUsuarioComEmailEmMinusculas() throws Exception {
        mvc.perform(post("/usuarios").contentType(APPLICATION_JSON).content(corpo("Aluno@Example.com")))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.email").value("aluno@example.com"))
            .andExpect(jsonPath("$.dataInicio").exists());
    }

    @Test void emailDuplicadoRetorna409MesmoComMaiusculas() throws Exception {
        mvc.perform(post("/usuarios").contentType(APPLICATION_JSON).content(corpo("aluno@example.com")))
            .andExpect(status().isCreated());
        mvc.perform(post("/usuarios").contentType(APPLICATION_JSON).content(corpo("ALUNO@example.com")))
            .andExpect(status().isConflict());
        assertThat(usuarios.count()).isEqualTo(1);
    }

    @Test void rejeitaDadosInvalidos() throws Exception {
        mvc.perform(post("/usuarios").contentType(APPLICATION_JSON)
                .content("{\"nome\":\"\",\"email\":\"x\",\"metaDias\":0}"))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.campos.nome").exists())
            .andExpect(jsonPath("$.campos.email").exists())
            .andExpect(jsonPath("$.campos.metaDias").exists());
    }

    @Test void corsValeTambemParaRotasDeProgresso() throws Exception {
        mvc.perform(options("/usuarios/1/progressos")
                .header("Origin", "http://localhost:8081")
                .header("Access-Control-Request-Method", "POST"))
            .andExpect(status().isOk())
            .andExpect(header().exists("Access-Control-Allow-Origin"));
    }
}
