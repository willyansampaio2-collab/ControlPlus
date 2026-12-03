package br.edu.controlplus.dto;

import br.edu.controlplus.model.Vicio;
import jakarta.validation.constraints.*;

// DTO do cadastro: igual ao UsuarioRequest, mais a senha.
// Limite de 72 caracteres porque o BCrypt ignora o que passa disso.
public record CadastroUsuarioRequest(
    @NotBlank(message = "Informe o nome") String nome,
    @NotBlank @Email(message = "Informe um e-mail válido") String email,
    @NotBlank(message = "Informe a senha")
    @Size(min = 6, max = 72, message = "A senha deve ter entre 6 e 72 caracteres") String senha,
    @NotNull @Positive(message = "A meta deve ser positiva") Integer metaDias,
    @NotNull(message = "Escolha o vício que quer acompanhar") Vicio vicio,
    @Size(max = 60, message = "A descrição deve ter até 60 caracteres") String vicioDescricao
) { }
