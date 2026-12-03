package br.edu.controlplus.service;

import br.edu.controlplus.dto.ConquistaResponse;
import br.edu.controlplus.model.*;
import br.edu.controlplus.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import java.time.LocalDate;
import java.util.*;

// Avalia e grava as conquistas. Uma conquista desbloqueada fica salva mesmo que
// o registro que a gerou seja apagado depois: ela é um marco, não um número ao vivo.
// Com vários vícios, vale a melhor marca entre eles (sequência e meta) ou a soma
// (dias sem recaída e registros).
@Service
@Transactional(readOnly = true)
public class ConquistaService {
    private final ConquistaUsuarioRepository repository;
    private final ProgressoDiarioRepository progressos;
    private final UsuarioRepository usuarios;
    private final AcompanhamentoRepository acompanhamentos;

    public ConquistaService(ConquistaUsuarioRepository repository, ProgressoDiarioRepository progressos,
                            UsuarioRepository usuarios, AcompanhamentoRepository acompanhamentos) {
        this.repository = repository;
        this.progressos = progressos;
        this.usuarios = usuarios;
        this.acompanhamentos = acompanhamentos;
    }

    // Números somados/combinados de todos os vícios do usuário.
    private record Marcas(int registros, int cumpridos, int melhorSequencia, int maiorCumpridos) { }

    // Catálogo completo com o estado de cada conquista para o usuário.
    @Transactional
    public List<ConquistaResponse> listar(Long usuarioId) {
        Usuario usuario = usuarios.findById(usuarioId).orElseThrow(() ->
            new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuário não encontrado"));
        avaliar(usuario);
        Map<Conquista, LocalDate> salvas = new EnumMap<>(Conquista.class);
        repository.findByUsuarioId(usuarioId).forEach(c -> salvas.put(c.getCodigo(), c.getDesbloqueadaEm()));
        Marcas historico = marcas(usuario);
        return Arrays.stream(Conquista.values())
            .map(c -> ConquistaResponse.de(c, valor(c, historico, usuario), salvas.get(c)))
            .toList();
    }

    // Grava as conquistas que passaram a valer e devolve só as novas.
    @Transactional
    public List<ConquistaResponse> avaliar(Usuario usuario) {
        Set<Conquista> jaTem = EnumSet.noneOf(Conquista.class);
        repository.findByUsuarioId(usuario.getId()).forEach(c -> jaTem.add(c.getCodigo()));
        Marcas historico = marcas(usuario);
        LocalDate hoje = LocalDate.now();
        List<ConquistaResponse> novas = new ArrayList<>();
        for (Conquista conquista : Conquista.values()) {
            int atual = valor(conquista, historico, usuario);
            if (!jaTem.contains(conquista) && atual >= conquista.getAlvo()) {
                repository.save(new ConquistaUsuario(usuario, conquista, hoje));
                novas.add(ConquistaResponse.de(conquista, atual, hoje));
            }
        }
        repository.flush();
        return novas;
    }

    private Marcas marcas(Usuario usuario) {
        int registros = 0, cumpridos = 0, melhor = 0, maior = 0;
        for (Acompanhamento a : acompanhamentos.findByUsuarioIdOrderByIdAsc(usuario.getId())) {
            Historico h = Historico.de(progressos.findByAcompanhamentoIdOrderByDataDesc(a.getId()), LocalDate.now());
            registros += h.registros();
            cumpridos += h.cumpridos();
            melhor = Math.max(melhor, h.melhorSequencia());
            maior = Math.max(maior, h.cumpridos());
        }
        return new Marcas(registros, cumpridos, melhor, maior);
    }

    private int valor(Conquista conquista, Marcas m, Usuario usuario) {
        return switch (conquista.getTipo()) {
            case SEQUENCIA -> m.melhorSequencia();
            case TOTAL -> m.cumpridos();
            case REGISTROS -> m.registros();
            case META -> m.maiorCumpridos() >= usuario.getMetaDias() ? 1 : 0;
        };
    }
}
