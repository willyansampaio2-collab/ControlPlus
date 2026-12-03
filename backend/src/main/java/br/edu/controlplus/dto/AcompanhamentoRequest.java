package br.edu.controlplus.dto;

import br.edu.controlplus.model.Vicio;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;

// Adicionar ou editar um vício acompanhado. descricao só vale (e é obrigatória) em OUTRO.
public record AcompanhamentoRequest(
    @NotNull(message = "Escolha o vício") Vicio vicio,
    @Size(max = 60, message = "A descrição deve ter até 60 caracteres") String descricao,
    @PositiveOrZero(message = "O gasto diário não pode ser negativo")
    @Digits(integer = 8, fraction = 2, message = "Gasto diário inválido") BigDecimal gastoDiario
) { }
