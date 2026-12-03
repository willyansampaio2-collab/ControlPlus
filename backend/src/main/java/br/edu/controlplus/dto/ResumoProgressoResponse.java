package br.edu.controlplus.dto;

import java.math.BigDecimal;

// Resumo calculado a partir do histórico; não cria outra tabela no banco.
// economia = gasto diário x dias sem recaída (nula se o usuário não informou o gasto).
public record ResumoProgressoResponse(Long usuarioId, int totalRegistros, long diasCumpridos,
    int sequenciaAtual, int melhorSequencia, int metaDias, BigDecimal percentualMeta,
    boolean metaAtingida, BigDecimal economia, Long acompanhamentoId) { }
