package br.edu.controlplus.dto;

import java.time.LocalDate;
import java.util.List;

// Retornamos o identificador do usuário, evitando serializar a entidade JPA.
// novasConquistas: o que este registro desbloqueou (vazia nas consultas).
// acompanhamentoId: de qual vício é o registro.
public record ProgressoDiarioResponse(Long id, Long usuarioId, Long acompanhamentoId, LocalDate data,
                                     Boolean metaCumprida, String observacoes,
                                     String humor, String gatilho,
                                     List<ConquistaResponse> novasConquistas) { }
