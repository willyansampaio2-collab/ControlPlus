package br.edu.controlplus.service;

import br.edu.controlplus.dto.*;
import br.edu.controlplus.model.*;
import br.edu.controlplus.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.List;

// Vícios acompanhados por um usuário. O mais antigo é o principal: é o que aparece
// no perfil (campo vicio do usuário) e recebe os registros que não dizem o vício.
@Service
@Transactional(readOnly = true)
public class AcompanhamentoService {
    private final AcompanhamentoRepository repository;
    private final ProgressoDiarioRepository progressos;
    private final UsuarioRepository usuarios;

    public AcompanhamentoService(AcompanhamentoRepository repository, ProgressoDiarioRepository progressos,
                                 UsuarioRepository usuarios) {
        this.repository = repository;
        this.progressos = progressos;
        this.usuarios = usuarios;
    }

    @Transactional
    public List<AcompanhamentoResponse> listar(Long usuarioId) {
        Usuario usuario = usuario(usuarioId);
        principal(usuario);
        List<Acompanhamento> lista = repository.findByUsuarioIdOrderByIdAsc(usuarioId);
        return lista.stream().map(a -> converter(a, a.getId().equals(lista.get(0).getId()))).toList();
    }

    @Transactional
    public AcompanhamentoResponse criar(Long usuarioId, AcompanhamentoRequest dados) {
        Usuario usuario = usuario(usuarioId);
        principal(usuario);
        String descricao = descricao(dados);
        exigirInedito(usuarioId, dados.vicio(), descricao, null);
        Acompanhamento novo = repository.saveAndFlush(
            new Acompanhamento(usuario, dados.vicio(), descricao, dados.gastoDiario(), LocalDate.now()));
        return converter(novo, false);
    }

    @Transactional
    public AcompanhamentoResponse atualizar(Long usuarioId, Long id, AcompanhamentoRequest dados) {
        Usuario usuario = usuario(usuarioId);
        Acompanhamento acompanhamento = encontrar(usuarioId, id);
        Acompanhamento principal = principal(usuario);
        aplicar(acompanhamento, dados.vicio(), dados.descricao(), dados.gastoDiario());
        boolean ehPrincipal = principal.getId().equals(id);
        if (ehPrincipal) espelharNoUsuario(usuario, acompanhamento);
        return converter(repository.saveAndFlush(acompanhamento), ehPrincipal);
    }

    // Apaga o vício e os registros dele. O último vício não pode ser removido.
    @Transactional
    public void excluir(Long usuarioId, Long id) {
        Usuario usuario = usuario(usuarioId);
        Acompanhamento acompanhamento = encontrar(usuarioId, id);
        List<Acompanhamento> lista = repository.findByUsuarioIdOrderByIdAsc(usuarioId);
        if (lista.size() <= 1) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Você precisa acompanhar pelo menos um vício");
        }
        progressos.deleteAll(progressos.findByAcompanhamentoIdOrderByDataDesc(id));
        repository.delete(acompanhamento);
        repository.flush();
        // Se o principal saiu, o próximo mais antigo passa a ser o principal.
        if (lista.get(0).getId().equals(id)) espelharNoUsuario(usuario, lista.get(1));
    }

    // Vício principal. Contas criadas antes da V4 (ou direto no banco) ganham um na hora.
    @Transactional
    public Acompanhamento principal(Usuario usuario) {
        List<Acompanhamento> lista = repository.findByUsuarioIdOrderByIdAsc(usuario.getId());
        if (!lista.isEmpty()) return lista.get(0);
        Vicio vicio = usuario.getVicio() == null ? Vicio.OUTRO : usuario.getVicio();
        String descricao = vicio != Vicio.OUTRO ? null
            : usuario.getVicioDescricao() != null ? usuario.getVicioDescricao() : "Meu hábito";
        return repository.saveAndFlush(new Acompanhamento(usuario, vicio, descricao, null, usuario.getDataInicio()));
    }

    // Vício escolhido no registro; sem id, o principal.
    @Transactional
    public Acompanhamento escolher(Usuario usuario, Long id) {
        return id == null ? principal(usuario) : encontrar(usuario.getId(), id);
    }

    // Usado pelo cadastro e pela edição do perfil: o vício do perfil é o principal.
    @Transactional
    public Acompanhamento definirPrincipal(Usuario usuario, Vicio vicio, String descricao, BigDecimal gastoDiario) {
        Acompanhamento principal = principal(usuario);
        aplicar(principal, vicio, descricao, gastoDiario);
        return repository.saveAndFlush(principal);
    }

    public Acompanhamento buscarPrincipal(Long usuarioId) {
        List<Acompanhamento> lista = repository.findByUsuarioIdOrderByIdAsc(usuarioId);
        return lista.isEmpty() ? null : lista.get(0);
    }

    public ResumoProgressoResponse resumir(Acompanhamento acompanhamento) {
        Usuario usuario = acompanhamento.getUsuario();
        Historico h = Historico.de(progressos.findByAcompanhamentoIdOrderByDataDesc(acompanhamento.getId()), LocalDate.now());
        // A meta representa o total de dias cumpridos, não exige uma sequência contínua.
        BigDecimal percentual = BigDecimal.valueOf(h.cumpridos()).multiply(BigDecimal.valueOf(100))
            .divide(BigDecimal.valueOf(usuario.getMetaDias()), 2, RoundingMode.HALF_UP)
            .min(new BigDecimal("100.00"));
        BigDecimal economia = acompanhamento.getGastoDiario() == null ? null
            : acompanhamento.getGastoDiario().multiply(BigDecimal.valueOf(h.cumpridos())).setScale(2, RoundingMode.HALF_UP);
        return new ResumoProgressoResponse(usuario.getId(), h.registros(), h.cumpridos(), h.sequenciaAtual(),
            h.melhorSequencia(), usuario.getMetaDias(), percentual, h.cumpridos() >= usuario.getMetaDias(),
            economia, acompanhamento.getId());
    }

    public Acompanhamento encontrar(Long usuarioId, Long id) {
        // Consultar pelos dois IDs impede usar o vício de outro usuário.
        return repository.findByIdAndUsuarioId(id, usuarioId).orElseThrow(() ->
            new ResponseStatusException(HttpStatus.NOT_FOUND, "Vício não encontrado para este usuário"));
    }

    private void aplicar(Acompanhamento acompanhamento, Vicio vicio, String descricaoBruta, BigDecimal gastoDiario) {
        String descricao = descricao(new AcompanhamentoRequest(vicio, descricaoBruta, gastoDiario));
        exigirInedito(acompanhamento.getUsuario().getId(), vicio, descricao, acompanhamento.getId());
        acompanhamento.setVicio(vicio);
        acompanhamento.setDescricao(descricao);
        acompanhamento.setGastoDiario(gastoDiario);
    }

    private void espelharNoUsuario(Usuario usuario, Acompanhamento principal) {
        usuario.setVicio(principal.getVicio());
        usuario.setVicioDescricao(principal.getVicio() == Vicio.OUTRO ? principal.getDescricao() : null);
        usuarios.save(usuario);
    }

    // OUTRO exige descrição; nos demais a descrição é descartada.
    private String descricao(AcompanhamentoRequest dados) {
        String texto = dados.descricao() == null ? "" : dados.descricao().trim();
        if (dados.vicio() == Vicio.OUTRO && texto.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Descreva o vício escolhido em \"Outro\"");
        }
        return dados.vicio() == Vicio.OUTRO ? texto : null;
    }

    // O mesmo vício não pode aparecer duas vezes (em OUTRO, a descrição diferencia).
    private void exigirInedito(Long usuarioId, Vicio vicio, String descricao, Long ignorarId) {
        boolean repetido = repository.findByUsuarioIdOrderByIdAsc(usuarioId).stream()
            .filter(a -> !a.getId().equals(ignorarId))
            .anyMatch(a -> a.getVicio() == vicio
                && (vicio != Vicio.OUTRO || a.getDescricao().equalsIgnoreCase(descricao)));
        if (repetido) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Você já acompanha este vício");
        }
    }

    private AcompanhamentoResponse converter(Acompanhamento a, boolean principal) {
        return new AcompanhamentoResponse(a.getId(), a.getVicio().name(), a.nome(), a.getGastoDiario(),
            a.getDataInicio(), principal, resumir(a));
    }

    private Usuario usuario(Long id) {
        return usuarios.findById(id).orElseThrow(() ->
            new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuário não encontrado"));
    }
}
