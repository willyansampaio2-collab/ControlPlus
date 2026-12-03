package br.edu.controlplus;

import br.edu.controlplus.repository.*;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;
import static org.assertj.core.api.Assertions.*;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
import static org.springframework.http.MediaType.APPLICATION_JSON;

// Cadastro, login, proteção das rotas e CORS, pelo HTTP, com o banco descartável H2.
@SpringBootTest
@ActiveProfiles("test")
class UsuarioIntegrationTest {
    @Autowired WebApplicationContext contexto;
    @Autowired ObjectMapper json;
    @Autowired UsuarioRepository usuarios;
    @Autowired ProgressoDiarioRepository progressos;
    MockMvc mvc;

    @BeforeEach
    void limpar() {
        progressos.deleteAll();
        usuarios.deleteAll();
        mvc = MockMvcBuilders.webAppContextSetup(contexto).apply(springSecurity()).build();
    }

    String cadastro(String email) {
        return "{\"nome\":\"Aluno\",\"email\":\"" + email + "\",\"senha\":\"segredo1\",\"metaDias\":30,\"vicio\":\"CIGARRO\"}";
    }

    long cadastrar(String email) throws Exception {
        String resposta = mvc.perform(post("/usuarios").contentType(APPLICATION_JSON).content(cadastro(email)))
            .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        return json.readTree(resposta).get("id").asLong();
    }

    String entrar(String email, String senha) throws Exception {
        String resposta = mvc.perform(post("/auth/login").contentType(APPLICATION_JSON)
                .content("{\"email\":\"" + email + "\",\"senha\":\"" + senha + "\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.tipo").value("Bearer"))
            .andExpect(jsonPath("$.usuario.email").value(email.toLowerCase()))
            .andReturn().getResponse().getContentAsString();
        return "Bearer " + json.readTree(resposta).get("token").asText();
    }

    @Test void cadastroGuardaEmailEmMinusculasESenhaComoHash() throws Exception {
        mvc.perform(post("/usuarios").contentType(APPLICATION_JSON).content(cadastro("Aluno@Example.com")))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.email").value("aluno@example.com"))
            .andExpect(jsonPath("$.dataInicio").exists())
            .andExpect(jsonPath("$.senha").doesNotExist())
            .andExpect(jsonPath("$.senhaHash").doesNotExist());
        String hash = usuarios.findByEmailIgnoreCase("aluno@example.com").orElseThrow().getSenhaHash();
        assertThat(hash).isNotEqualTo("segredo1").startsWith("$2");
    }

    @Test void emailDuplicadoRetorna409MesmoComMaiusculas() throws Exception {
        cadastrar("aluno@example.com");
        mvc.perform(post("/usuarios").contentType(APPLICATION_JSON).content(cadastro("ALUNO@example.com")))
            .andExpect(status().isConflict());
        assertThat(usuarios.count()).isEqualTo(1);
    }

    @Test void rejeitaDadosInvalidos() throws Exception {
        mvc.perform(post("/usuarios").contentType(APPLICATION_JSON)
                .content("{\"nome\":\"\",\"email\":\"x\",\"senha\":\"123\",\"metaDias\":0}"))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.campos.nome").exists())
            .andExpect(jsonPath("$.campos.email").exists())
            .andExpect(jsonPath("$.campos.senha").exists())
            .andExpect(jsonPath("$.campos.metaDias").exists())
            .andExpect(jsonPath("$.campos.vicio").exists());
    }

    @Test void catalogoDeViciosEPublico() throws Exception {
        mvc.perform(get("/vicios")).andExpect(status().isOk())
            .andExpect(jsonPath("$[0].codigo").value("CIGARRO"))
            .andExpect(jsonPath("$[0].nome").value("Cigarro e nicotina"))
            .andExpect(jsonPath("$[?(@.codigo == 'OUTRO')]").exists());
    }

    @Test void cadastroGuardaOVicioEscolhido() throws Exception {
        mvc.perform(post("/usuarios").contentType(APPLICATION_JSON).content(cadastro("aluno@example.com")))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.vicio").value("CIGARRO"))
            .andExpect(jsonPath("$.vicioNome").value("Cigarro e nicotina"));
    }

    @Test void vicioOutroExigeDescricao() throws Exception {
        String semDescricao = "{\"nome\":\"A\",\"email\":\"a@example.com\",\"senha\":\"segredo1\",\"metaDias\":30,\"vicio\":\"OUTRO\"}";
        mvc.perform(post("/usuarios").contentType(APPLICATION_JSON).content(semDescricao))
            .andExpect(status().isBadRequest());
        String comDescricao = semDescricao.replace("\"OUTRO\"", "\"OUTRO\",\"vicioDescricao\":\"  Café  \"");
        mvc.perform(post("/usuarios").contentType(APPLICATION_JSON).content(comDescricao))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.vicio").value("OUTRO"))
            .andExpect(jsonPath("$.vicioNome").value("Café"));
    }

    @Test void vicioForaDoCatalogoRetorna400() throws Exception {
        mvc.perform(post("/usuarios").contentType(APPLICATION_JSON)
                .content(cadastro("aluno@example.com").replace("CIGARRO", "INEXISTENTE")))
            .andExpect(status().isBadRequest());
    }

    @Test void usuarioTrocaOVicioNoPerfil() throws Exception {
        long id = cadastrar("aluno@example.com");
        String token = entrar("aluno@example.com", "segredo1");
        mvc.perform(put("/usuarios/" + id).header("Authorization", token).contentType(APPLICATION_JSON)
                .content("{\"nome\":\"Aluno\",\"email\":\"aluno@example.com\",\"metaDias\":60,\"vicio\":\"APOSTAS\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.vicio").value("APOSTAS"))
            .andExpect(jsonPath("$.metaDias").value(60));
    }

    @Test void alterarSenhaExigeASenhaAtual() throws Exception {
        long id = cadastrar("aluno@example.com");
        String token = entrar("aluno@example.com", "segredo1");
        mvc.perform(put("/usuarios/" + id + "/senha").header("Authorization", token).contentType(APPLICATION_JSON)
                .content("{\"senhaAtual\":\"errada\",\"novaSenha\":\"novasenha\"}"))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.detail").value("Senha atual incorreta"));
        mvc.perform(put("/usuarios/" + id + "/senha").header("Authorization", token).contentType(APPLICATION_JSON)
                .content("{\"senhaAtual\":\"segredo1\",\"novaSenha\":\"123\"}"))
            .andExpect(status().isBadRequest());
        mvc.perform(put("/usuarios/" + id + "/senha").header("Authorization", token).contentType(APPLICATION_JSON)
                .content("{\"senhaAtual\":\"segredo1\",\"novaSenha\":\"novasenha\"}"))
            .andExpect(status().isNoContent());
        entrar("aluno@example.com", "novasenha");
        mvc.perform(post("/auth/login").contentType(APPLICATION_JSON)
                .content("{\"email\":\"aluno@example.com\",\"senha\":\"segredo1\"}"))
            .andExpect(status().isUnauthorized());
    }

    @Test void naoAlteraSenhaDeOutroUsuario() throws Exception {
        cadastrar("aluno@example.com");
        long outro = cadastrar("outro@example.com");
        String token = entrar("aluno@example.com", "segredo1");
        mvc.perform(put("/usuarios/" + outro + "/senha").header("Authorization", token).contentType(APPLICATION_JSON)
                .content("{\"senhaAtual\":\"segredo1\",\"novaSenha\":\"novasenha\"}"))
            .andExpect(status().isForbidden());
        mvc.perform(put("/usuarios/" + outro + "/senha").contentType(APPLICATION_JSON)
                .content("{\"senhaAtual\":\"segredo1\",\"novaSenha\":\"novasenha\"}"))
            .andExpect(status().isUnauthorized());
    }

    @Test void loginComSenhaErradaOuEmailInexistenteRetorna401() throws Exception {
        cadastrar("aluno@example.com");
        for (String corpo : new String[]{
                "{\"email\":\"aluno@example.com\",\"senha\":\"errada\"}",
                "{\"email\":\"ninguem@example.com\",\"senha\":\"segredo1\"}"}) {
            mvc.perform(post("/auth/login").contentType(APPLICATION_JSON).content(corpo))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.detail").value("E-mail ou senha inválidos"))
                .andExpect(jsonPath("$.token").doesNotExist());
        }
    }

    @Test void rotasExigemToken() throws Exception {
        long id = cadastrar("aluno@example.com");
        mvc.perform(get("/usuarios")).andExpect(status().isUnauthorized());
        mvc.perform(get("/usuarios/" + id)).andExpect(status().isUnauthorized());
        mvc.perform(get("/usuarios/" + id + "/progressos")).andExpect(status().isUnauthorized());
        mvc.perform(get("/usuarios/" + id).header("Authorization", "Bearer token-invalido"))
            .andExpect(status().isUnauthorized());
    }

    @Test void usuarioSoAcessaOsPropriosDados() throws Exception {
        long id = cadastrar("aluno@example.com");
        long outro = cadastrar("outro@example.com");
        String token = entrar("Aluno@Example.com", "segredo1");
        mvc.perform(get("/usuarios/" + id).header("Authorization", token)).andExpect(status().isOk());
        // A listagem não expõe outras pessoas.
        mvc.perform(get("/usuarios").header("Authorization", token))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.length()").value(1))
            .andExpect(jsonPath("$[0].id").value(id));
        mvc.perform(get("/usuarios/" + outro).header("Authorization", token)).andExpect(status().isForbidden());
        mvc.perform(put("/usuarios/" + outro).header("Authorization", token).contentType(APPLICATION_JSON)
                .content("{\"nome\":\"X\",\"email\":\"x@example.com\",\"metaDias\":5,\"vicio\":\"ALCOOL\"}"))
            .andExpect(status().isForbidden());
        mvc.perform(delete("/usuarios/" + outro).header("Authorization", token)).andExpect(status().isForbidden());
        assertThat(usuarios.existsById(outro)).isTrue();
    }

    @Test void corsLiberaSoAOrigemConfigurada() throws Exception {
        mvc.perform(options("/usuarios/1/progressos")
                .header("Origin", "http://localhost:8081")
                .header("Access-Control-Request-Method", "POST"))
            .andExpect(status().isOk())
            .andExpect(header().string("Access-Control-Allow-Origin", "http://localhost:8081"));
        mvc.perform(options("/usuarios/1/progressos")
                .header("Origin", "https://site-qualquer.example")
                .header("Access-Control-Request-Method", "POST"))
            .andExpect(status().isForbidden())
            .andExpect(header().doesNotExist("Access-Control-Allow-Origin"));
    }
}
