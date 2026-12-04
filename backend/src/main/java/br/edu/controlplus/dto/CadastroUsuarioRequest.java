package br.edu.controlplus.dto;

import br.edu.controlplus.model.Vicio;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;

// DTO do cadastro: igual ao UsuarioRequest, mais a senha.
// Limite de 72 caracteres porque o BCrypt ignora o que passa disso.
public record CadastroUsuarioRequest(
    @NotBlank(message = "Informe o nome") String nome,
    @NotBlank @Email(message = "Informe um e-mail válido") String email,
    @NotBlank(message = "Informe a senha")
    @Size(min = 6, max = 72, message = "A senha deve ter entre 6 e 72 caracteres") String senha,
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

    public CadastroUsuarioRequest(String nome, String email, String senha, Integer metaDias,
                                  Vicio vicio, String vicioDescricao) {
        this(nome, email, senha, metaDias, vicio, vicioDescricao, null, null, null);
    }
}
