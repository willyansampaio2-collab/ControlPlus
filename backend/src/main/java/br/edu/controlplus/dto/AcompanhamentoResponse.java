package br.edu.controlplus.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

// Vício acompanhado com o resumo dele (sequência, total, economia...).
public record AcompanhamentoResponse(Long id, String vicio, String nome, BigDecimal gastoDiario,
                                     LocalDate dataInicio, boolean principal, ResumoProgressoResponse resumo) { }
