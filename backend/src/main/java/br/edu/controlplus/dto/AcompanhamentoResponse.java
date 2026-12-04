package br.edu.controlplus.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

// Vício acompanhado com o resumo dele (sequência, total, economia...).
// gastoValor a cada gastoPeriodoDias dias; gastoDiario é a média por dia (formato antigo).
public record AcompanhamentoResponse(Long id, String vicio, String nome, BigDecimal gastoDiario,
                                     BigDecimal gastoValor, int gastoPeriodoDias,
                                     LocalDate dataInicio, boolean principal, ResumoProgressoResponse resumo) { }
