package br.edu.controlplus.service;

import br.edu.controlplus.dto.*;
import br.edu.controlplus.model.*;
import br.edu.controlplus.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;
import java.time.LocalDate;

@Service
@Transactional(readOnly = true)
public class ProgressoDiarioService {
    private final ProgressoDiarioRepository repository;
    private final UsuarioRepository usuarios;
    private final ConquistaService conquistas;
    private final AcompanhamentoService acompanhamentos;

    public ProgressoDiarioService(ProgressoDiarioRepository repository, UsuarioRepository usuarios,
                                  ConquistaService conquistas, AcompanhamentoService acompanhamentos) {
        this.repository = repository;
        this.usuarios = usuarios;
        this.conquistas = conquistas;
        this.acompanhamentos = acompanhamentos;
    }

    // Sem acompanhamentoId, lista os registros de todos os vícios do usuário.
    public List<ProgressoDiarioResponse> listar(Long usuarioId, Long acompanhamentoId) {
        usuario(usuarioId);
        List<ProgressoDiario> lista = acompanhamentoId == null
            ? repository.findByUsuarioIdOrderByDataDesc(usuarioId)
            : repository.findByAcompanhamentoIdOrderByDataDesc(acompanhamentos.encontrar(usuarioId, acompanhamentoId).getId());
        return lista.stream().map(this::converter).toList();
    }

    public ProgressoDiarioResponse buscar(Long usuarioId, Long id) {
        usuario(usuarioId);
        return converter(encontrar(usuarioId, id));
    }

    // Resumo de um vício; sem acompanhamentoId, o do vício principal.
    @Transactional
    public ResumoProgressoResponse resumir(Long usuarioId, Long acompanhamentoId) {
        Usuario usuario = usuario(usuarioId);
        return acompanhamentos.resumir(acompanhamentos.escolher(usuario, acompanhamentoId));
    }

    @Transactional
    public ProgressoDiarioResponse criar(Long usuarioId, ProgressoDiarioRequest dados) {
        Usuario usuario = usuario(usuarioId);
        Acompanhamento acompanhamento = acompanhamentos.escolher(usuario, dados.acompanhamentoId());
        validarData(acompanhamento, dados);
        if (repository.existsByAcompanhamentoIdAndData(acompanhamento.getId(), dados.data())) {
            throw duplicado();
        }
        ProgressoDiario progresso = new ProgressoDiario();
        progresso.setUsuario(usuario);
        progresso.setAcompanhamento(acompanhamento);
        preencher(progresso, dados);
        // Flush executa o SQL agora, incluindo a restrição de unicidade do PostgreSQL.
        ProgressoDiario salvo = repository.saveAndFlush(progresso);
        return converter(salvo, conquistas.avaliar(usuario));
    }

    @Transactional
    public ProgressoDiarioResponse atualizar(Long usuarioId, Long id, ProgressoDiarioRequest dados) {
        Usuario usuario = usuario(usuarioId);
        ProgressoDiario progresso = encontrar(usuarioId, id);
        // Sem acompanhamentoId, o registro continua no vício em que já estava.
        Acompanhamento acompanhamento = dados.acompanhamentoId() == null ? progresso.getAcompanhamento()
            : acompanhamentos.encontrar(usuarioId, dados.acompanhamentoId());
        validarData(acompanhamento, dados);
        if (repository.existsByAcompanhamentoIdAndDataAndIdNot(acompanhamento.getId(), dados.data(), id)) {
            throw duplicado();
        }
        progresso.setAcompanhamento(acompanhamento);
        preencher(progresso, dados);
        ProgressoDiario salvo = repository.saveAndFlush(progresso);
        return converter(salvo, conquistas.avaliar(usuario));
    }

    @Transactional
    public void excluir(Long usuarioId, Long id) {
        usuario(usuarioId);
        repository.delete(encontrar(usuarioId, id));
        repository.flush();
    }

    private Usuario usuario(Long id) {
        return usuarios.findById(id).orElseThrow(() ->
            new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuário não encontrado"));
    }

    private ProgressoDiario encontrar(Long usuarioId, Long id) {
        // Consultar pelos dois IDs impede acessar um registro de outro usuário.
        return repository.findByIdAndUsuarioId(id, usuarioId).orElseThrow(() ->
            new ResponseStatusException(HttpStatus.NOT_FOUND, "Progresso não encontrado para este usuário"));
    }

    private void validarData(Acompanhamento acompanhamento, ProgressoDiarioRequest dados) {
        if (dados.data().isBefore(acompanhamento.getDataInicio())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A data não pode ser anterior ao início do acompanhamento");
        }
    }

    private ResponseStatusException duplicado() {
        return new ResponseStatusException(HttpStatus.CONFLICT, "Já existe progresso deste vício nesta data");
    }

    private void preencher(ProgressoDiario progresso, ProgressoDiarioRequest dados) {
        progresso.setData(dados.data());
        progresso.setMetaCumprida(dados.metaCumprida());
        progresso.setObservacoes(dados.observacoes());
        progresso.setHumor(dados.humor());
        // Gatilho só faz sentido em dia de recaída; em dia cumprido ele é descartado.
        progresso.setGatilho(Boolean.FALSE.equals(dados.metaCumprida()) ? dados.gatilho() : null);
    }

    private ProgressoDiarioResponse converter(ProgressoDiario progresso) {
        return converter(progresso, List.of());
    }

    private ProgressoDiarioResponse converter(ProgressoDiario progresso, List<ConquistaResponse> novas) {
        return new ProgressoDiarioResponse(progresso.getId(), progresso.getUsuario().getId(),
            progresso.getAcompanhamento().getId(), progresso.getData(), progresso.getMetaCumprida(), progresso.getObservacoes(),
            progresso.getHumor() == null ? null : progresso.getHumor().name(),
            progresso.getGatilho() == null ? null : progresso.getGatilho().name(), novas);
    }
}
