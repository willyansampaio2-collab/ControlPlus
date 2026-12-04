package br.edu.controlplus.dto;

import br.edu.controlplus.model.Vicio;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;

// DTO de entrada: define quais dados o cliente pode enviar.
// vicioDescricao só é usada (e obrigatória) quando vicio = OUTRO.
public record UsuarioRequest(
    @NotBlank(message = "Informe o nome") String nome,
    @NotBlank @Email(message = "Informe um e-mail válido") String email,
    @NotNull @Positive(message = "A meta deve ser positiva") Integer metaDias,
    @NotNull(message = "Escolha o vício que quer acompanhar") Vicio vicio,
    @Size(max = 60, message = "A descrição deve ter até 60 caracteres") String vicioDescricao,
    @PositiveOrZero(message = "O gasto diário não pode ser negativo")
    @Digits(integer = 8, fraction = 2, message = "Gasto diário inválido") BigDecimal gastoDiario,
    @PositiveOrZero(message = "O gasto não pode ser negativo")
    @Digits(integer = 8, fraction = 2, message = "Gasto inválido") BigDecimal gastoValor,
    @Min(value = 1, message = "O período do gasto deve ser de 1 a 365 dias")
    @Max(value = 365, message = "O período do gasto deve ser de 1 a 365 dias") Integer gastoPeriodoDias
) {
    public Gasto gasto() { return Gasto.de(gastoValor, gastoPeriodoDias, gastoDiario); }

    // gastoDiario é opcional: o formato antigo continua válido.
    public UsuarioRequest(String nome, String email, Integer metaDias, Vicio vicio, String vicioDescricao) {
        this(nome, email, metaDias, vicio, vicioDescricao, null, null, null);
    }
}
