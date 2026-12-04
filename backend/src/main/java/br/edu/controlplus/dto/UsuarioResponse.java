package br.edu.controlplus.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

// DTO de saida: devolve somente os campos desejados na resposta JSON.
// vicio é o código (ex.: "CIGARRO") e vicioNome o texto para exibir.
// Ambos podem ser nulos para usuários criados antes do seletor de vícios.
public record UsuarioResponse(Long id, String nome, String email,
                              Integer metaDias, LocalDate dataInicio,
                              String vicio, String vicioNome, BigDecimal gastoDiario,
                              BigDecimal gastoValor, Integer gastoPeriodoDias) { }
