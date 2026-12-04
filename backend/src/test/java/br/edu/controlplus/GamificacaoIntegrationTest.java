package br.edu.controlplus;

import br.edu.controlplus.dto.Gasto;
import br.edu.controlplus.model.*;
import br.edu.controlplus.repository.*;
import br.edu.controlplus.seguranca.TokenService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.Map;
import static org.assertj.core.api.Assertions.*;
import static org.springframework.http.MediaType.APPLICATION_JSON;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

// Humor, gatilhos, economia e conquistas salvas no banco.
@SpringBootTest
@ActiveProfiles("test")
class GamificacaoIntegrationTest {
    @Autowired WebApplicationContext contexto;
    @Autowired TokenService tokens;
    @Autowired ObjectMapper json;
    @Autowired UsuarioRepository usuarios;
    @Autowired ProgressoDiarioRepository progressos;
    @Autowired ConquistaUsuarioRepository conquistas;
    @Autowired AcompanhamentoRepository acompanhamentos;
    Acompanhamento principal;
    MockMvc mvc;
    Usuario usuario;
    LocalDate hoje;

    @BeforeEach
    void preparar() {
        progressos.deleteAll();
        conquistas.deleteAll();
        usuarios.deleteAll();
        hoje = LocalDate.now();
        Usuario novo = new Usuario();
        novo.setNome("Aluno");
        novo.setEmail("gamer@example.com");
        novo.setMetaDias(3);
        novo.setDataInicio(hoje.minusDays(10));
        novo.setVicio(Vicio.CIGARRO);
        usuario = usuarios.saveAndFlush(novo);
        principal = acompanhamentos.saveAndFlush(
            new Acompanhamento(usuario, Vicio.CIGARRO, null, new Gasto(new BigDecimal("12.50"), 1), hoje.minusDays(10)));
        mvc = MockMvcBuilders.webAppContextSetup(contexto).apply(springSecurity())
            .defaultRequest(get("/").with(r -> {
                r.addHeader("Authorization", "Bearer " + tokens.gerar(usuario.getId()).valor());
                return r;
            }))
            .build();
    }

    String url() { return "/usuarios/" + usuario.getId(); }

    String corpo(LocalDate data, boolean cumprida, String humor, String gatilho) throws Exception {
        Map<String, Object> dados = new HashMap<>();
        dados.put("data", data.toString());
        dados.put("metaCumprida", cumprida);
        dados.put("humor", humor);
        dados.put("gatilho", gatilho);
        return json.writeValueAsString(dados);
    }

    @Test void gatilhosSaoPublicos() throws Exception {
        mvc.perform(get("/gatilhos").header("Authorization", ""))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[0].codigo").value("ESTRESSE"))
            .andExpect(jsonPath("$[?(@.codigo == 'TEDIO')].nome").value("Tédio"));
    }

    @Test void guardaHumorEGatilhoSoNaRecaida() throws Exception {
        mvc.perform(post(url() + "/progressos").contentType(APPLICATION_JSON)
                .content(corpo(hoje.minusDays(1), false, "MAL", "ESTRESSE")))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.humor").value("MAL"))
            .andExpect(jsonPath("$.gatilho").value("ESTRESSE"));
        mvc.perform(post(url() + "/progressos").contentType(APPLICATION_JSON)
                .content(corpo(hoje, true, "OTIMO", "TEDIO")))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.humor").value("OTIMO"))
            .andExpect(jsonPath("$.gatilho").doesNotExist());
    }

    @Test void rejeitaHumorDesconhecido() throws Exception {
        mvc.perform(post(url() + "/progressos").contentType(APPLICATION_JSON)
                .content(corpo(hoje, true, "FELIZ_DEMAIS", null)))
            .andExpect(status().isBadRequest());
    }

    @Test void primeiroRegistroDesbloqueiaConquistaUmaVez() throws Exception {
        mvc.perform(post(url() + "/progressos").contentType(APPLICATION_JSON)
                .content(corpo(hoje.minusDays(1), true, null, null)))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.novasConquistas[0].codigo").value("PRIMEIRO_REGISTRO"))
            .andExpect(jsonPath("$.novasConquistas[0].xp").value(50));
        mvc.perform(post(url() + "/progressos").contentType(APPLICATION_JSON)
                .content(corpo(hoje.minusDays(2), true, null, null)))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.novasConquistas.length()").value(0));
        mvc.perform(post(url() + "/progressos").contentType(APPLICATION_JSON)
                .content(corpo(hoje, true, null, null)))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.novasConquistas[?(@.codigo == 'SEQUENCIA_3')]").exists())
            .andExpect(jsonPath("$.novasConquistas[?(@.codigo == 'META_CONCLUIDA')]").exists());
        assertThat(conquistas.findByUsuarioId(usuario.getId())).hasSize(3);
    }

    @Test void listaCatalogoComProgresso() throws Exception {
        mvc.perform(post(url() + "/progressos").contentType(APPLICATION_JSON)
            .content(corpo(hoje, true, null, null))).andExpect(status().isCreated());
        mvc.perform(get(url() + "/conquistas")).andExpect(status().isOk())
            .andExpect(jsonPath("$.length()").value(Conquista.values().length))
            .andExpect(jsonPath("$[?(@.codigo == 'PRIMEIRO_REGISTRO')].desbloqueada").value(true))
            .andExpect(jsonPath("$[?(@.codigo == 'SEQUENCIA_7')].desbloqueada").value(false))
            .andExpect(jsonPath("$[?(@.codigo == 'SEQUENCIA_7')].atual").value(1))
            .andExpect(jsonPath("$[?(@.codigo == 'SEQUENCIA_7')].alvo").value(7));
    }

    @Test void conquistaFicaMesmoAposExcluirORegistro() throws Exception {
        String resposta = mvc.perform(post(url() + "/progressos").contentType(APPLICATION_JSON)
                .content(corpo(hoje, true, null, null)))
            .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        long id = json.readTree(resposta).get("id").asLong();
        mvc.perform(delete(url() + "/progressos/" + id)).andExpect(status().isNoContent());
        mvc.perform(get(url() + "/conquistas"))
            .andExpect(jsonPath("$[?(@.codigo == 'PRIMEIRO_REGISTRO')].desbloqueada").value(true));
    }

    @Test void conquistasDeOutroUsuarioRetornam403() throws Exception {
        mvc.perform(get("/usuarios/" + (usuario.getId() + 999) + "/conquistas"))
            .andExpect(status().isForbidden());
    }

    @Test void resumoCalculaEconomia() throws Exception {
        mvc.perform(post(url() + "/progressos").contentType(APPLICATION_JSON)
            .content(corpo(hoje.minusDays(1), true, null, null))).andExpect(status().isCreated());
        mvc.perform(post(url() + "/progressos").contentType(APPLICATION_JSON)
            .content(corpo(hoje, true, null, null))).andExpect(status().isCreated());
        mvc.perform(get(url() + "/progressos/resumo"))
            .andExpect(jsonPath("$.economia").value(25.00));
    }

    @Test void semGastoDiarioEconomiaENula() throws Exception {
        principal.setGasto(Gasto.NENHUM);
        acompanhamentos.saveAndFlush(principal);
        mvc.perform(get(url() + "/progressos/resumo"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.economia").doesNotExist());
    }

    @Test void perfilAtualizaGastoDiarioEValidaNegativo() throws Exception {
        Map<String, Object> dados = new HashMap<>(Map.of("nome", "Aluno", "email", "gamer@example.com",
            "metaDias", 30, "vicio", "CIGARRO", "gastoDiario", 9.9));
        mvc.perform(put(url()).contentType(APPLICATION_JSON).content(json.writeValueAsString(dados)))
            .andExpect(status().isOk()).andExpect(jsonPath("$.gastoDiario").value(9.9));
        dados.put("gastoDiario", -1);
        mvc.perform(put(url()).contentType(APPLICATION_JSON).content(json.writeValueAsString(dados)))
            .andExpect(status().isBadRequest());
    }

    // Vape de R$ 120 que dura uma semana: 14 dias sem recaída = 2 semanas = R$ 240,00.
    @Test void gastoSemanalCalculaEconomiaPorSemana() throws Exception {
        Map<String, Object> dados = new HashMap<>(Map.of("vicio", "OUTRO", "descricao", "Vape",
            "gastoValor", 120, "gastoPeriodoDias", 7));
        String resposta = mvc.perform(post(url() + "/acompanhamentos").contentType(APPLICATION_JSON)
                .content(json.writeValueAsString(dados)))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.gastoValor").value(120))
            .andExpect(jsonPath("$.gastoPeriodoDias").value(7))
            .andExpect(jsonPath("$.gastoDiario").value(17.14))
            .andReturn().getResponse().getContentAsString();
        Acompanhamento vape = acompanhamentos.findById(json.readTree(resposta).get("id").asLong()).orElseThrow();
        assertThat(vape.economia(14)).isEqualByComparingTo("240.00");
        assertThat(vape.economia(3)).isEqualByComparingTo("51.43");

        dados.put("gastoPeriodoDias", 0);
        mvc.perform(put(url() + "/acompanhamentos/" + vape.getId()).contentType(APPLICATION_JSON)
                .content(json.writeValueAsString(dados)))
            .andExpect(status().isBadRequest());
    }

    // Versões antigas do app só mandam gastoDiario: vale como período de 1 dia.
    @Test void gastoDiarioAntigoViraPeriodoDeUmDia() throws Exception {
        mvc.perform(post(url() + "/acompanhamentos").contentType(APPLICATION_JSON).content(novoVicio("ALCOOL", null)))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.gastoValor").value(5))
            .andExpect(jsonPath("$.gastoPeriodoDias").value(1))
            .andExpect(jsonPath("$.gastoDiario").value(5));
    }

    String novoVicio(String vicio, String descricao) throws Exception {
        Map<String, Object> dados = new HashMap<>();
        dados.put("vicio", vicio);
        dados.put("descricao", descricao);
        dados.put("gastoDiario", 5);
        return json.writeValueAsString(dados);
    }

    @Test void variosViciosTemSequenciasSeparadas() throws Exception {
        String resposta = mvc.perform(post(url() + "/acompanhamentos").contentType(APPLICATION_JSON)
                .content(novoVicio("ALCOOL", null)))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.nome").value("Álcool"))
            .andExpect(jsonPath("$.principal").value(false))
            .andReturn().getResponse().getContentAsString();
        long alcool = json.readTree(resposta).get("id").asLong();

        // Mesmo dia nos dois vícios: recaída no álcool, dia vencido no cigarro.
        Map<String, Object> recaida = new HashMap<>(Map.of("data", hoje.toString(), "metaCumprida", false,
            "acompanhamentoId", alcool));
        mvc.perform(post(url() + "/progressos").contentType(APPLICATION_JSON).content(json.writeValueAsString(recaida)))
            .andExpect(status().isCreated()).andExpect(jsonPath("$.acompanhamentoId").value(alcool));
        mvc.perform(post(url() + "/progressos").contentType(APPLICATION_JSON)
                .content(corpo(hoje, true, null, null)))
            .andExpect(status().isCreated()).andExpect(jsonPath("$.acompanhamentoId").value(principal.getId()));
        mvc.perform(post(url() + "/progressos").contentType(APPLICATION_JSON).content(json.writeValueAsString(recaida)))
            .andExpect(status().isConflict());

        mvc.perform(get(url() + "/progressos/resumo")).andExpect(jsonPath("$.sequenciaAtual").value(1));
        mvc.perform(get(url() + "/progressos/resumo?acompanhamento=" + alcool))
            .andExpect(jsonPath("$.sequenciaAtual").value(0))
            .andExpect(jsonPath("$.economia").value(0));
        mvc.perform(get(url() + "/progressos?acompanhamento=" + alcool)).andExpect(jsonPath("$.length()").value(1));
        mvc.perform(get(url() + "/progressos")).andExpect(jsonPath("$.length()").value(2));
        mvc.perform(get(url() + "/acompanhamentos"))
            .andExpect(jsonPath("$.length()").value(2))
            .andExpect(jsonPath("$[0].principal").value(true))
            .andExpect(jsonPath("$[0].resumo.diasCumpridos").value(1))
            .andExpect(jsonPath("$[1].resumo.diasCumpridos").value(0));
    }

    @Test void naoRepeteVicioEExigeDescricaoEmOutro() throws Exception {
        mvc.perform(post(url() + "/acompanhamentos").contentType(APPLICATION_JSON).content(novoVicio("CIGARRO", null)))
            .andExpect(status().isConflict());
        mvc.perform(post(url() + "/acompanhamentos").contentType(APPLICATION_JSON).content(novoVicio("OUTRO", " ")))
            .andExpect(status().isBadRequest());
        mvc.perform(post(url() + "/acompanhamentos").contentType(APPLICATION_JSON).content(novoVicio("OUTRO", "Café")))
            .andExpect(status().isCreated()).andExpect(jsonPath("$.nome").value("Café"));
    }

    @Test void excluirVicioApagaRegistrosMasNaoOUltimo() throws Exception {
        mvc.perform(delete(url() + "/acompanhamentos/" + principal.getId())).andExpect(status().isBadRequest());
        String resposta = mvc.perform(post(url() + "/acompanhamentos").contentType(APPLICATION_JSON)
                .content(novoVicio("APOSTAS", null)))
            .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        long apostas = json.readTree(resposta).get("id").asLong();
        Map<String, Object> dia = new HashMap<>(Map.of("data", hoje.toString(), "metaCumprida", true, "acompanhamentoId", apostas));
        mvc.perform(post(url() + "/progressos").contentType(APPLICATION_JSON).content(json.writeValueAsString(dia)))
            .andExpect(status().isCreated());
        // Excluir o principal promove o próximo e atualiza o vício do perfil.
        mvc.perform(delete(url() + "/acompanhamentos/" + principal.getId())).andExpect(status().isNoContent());
        mvc.perform(get(url())).andExpect(jsonPath("$.vicio").value("APOSTAS"));
        mvc.perform(delete(url() + "/acompanhamentos/" + apostas)).andExpect(status().isBadRequest());
        assertThat(progressos.count()).isEqualTo(1);
    }

    @Test void vicioDeOutroUsuarioNaoPodeSerUsado() throws Exception {
        Usuario outro = new Usuario();
        outro.setNome("Outro");
        outro.setEmail("outro@example.com");
        outro.setMetaDias(3);
        outro.setDataInicio(hoje);
        outro = usuarios.saveAndFlush(outro);
        Acompanhamento alheio = acompanhamentos.saveAndFlush(new Acompanhamento(outro, Vicio.ALCOOL, null, Gasto.NENHUM, hoje));
        Map<String, Object> dia = new HashMap<>(Map.of("data", hoje.toString(), "metaCumprida", true,
            "acompanhamentoId", alheio.getId()));
        mvc.perform(post(url() + "/progressos").contentType(APPLICATION_JSON).content(json.writeValueAsString(dia)))
            .andExpect(status().isNotFound());
        mvc.perform(put(url() + "/acompanhamentos/" + alheio.getId()).contentType(APPLICATION_JSON)
                .content(novoVicio("JOGOS", null)))
            .andExpect(status().isNotFound());
    }
}
