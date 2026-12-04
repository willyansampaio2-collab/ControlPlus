package br.edu.controlplus.dto;

import br.edu.controlplus.model.Vicio;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;

// Adicionar ou editar um vício acompanhado. descricao só vale (e é obrigatória) em OUTRO.
// Gasto: gastoValor a cada gastoPeriodoDias dias (gastoDiario é o formato antigo).
public record AcompanhamentoRequest(
    @NotNull(message = "Escolha o vício") Vicio vicio,
    @Size(max = 60, message = "A descrição deve ter até 60 caracteres") String descricao,
    @PositiveOrZero(message = "O gasto diário não pode ser negativo")
    @Digits(integer = 8, fraction = 2, message = "Gasto diário inválido") BigDecimal gastoDiario,
    @PositiveOrZero(message = "O gasto não pode ser negativo")
    @Digits(integer = 8, fraction = 2, message = "Gasto inválido") BigDecimal gastoValor,
    @Min(value = 1, message = "O período do gasto deve ser de 1 a 365 dias")
    @Max(value = 365, message = "O período do gasto deve ser de 1 a 365 dias") Integer gastoPeriodoDias
) {
    // Formato antigo (só gasto diário), usado por versões anteriores do app.
    public AcompanhamentoRequest(Vicio vicio, String descricao, BigDecimal gastoDiario) {
        this(vicio, descricao, gastoDiario, null, null);
    }

    public Gasto gasto() { return Gasto.de(gastoValor, gastoPeriodoDias, gastoDiario); }
}
