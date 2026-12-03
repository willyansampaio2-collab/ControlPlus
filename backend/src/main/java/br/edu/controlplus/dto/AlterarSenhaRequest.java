package br.edu.controlplus.dto;

import jakarta.validation.constraints.*;

// Troca de senha: exige a senha atual para que um token esquecido aberto
// em outro aparelho não baste para tomar a conta.
public record AlterarSenhaRequest(
    @NotBlank(message = "Informe a senha atual") String senhaAtual,
    @NotBlank(message = "Informe a nova senha")
    @Size(min = 6, max = 72, message = "A senha deve ter entre 6 e 72 caracteres") String novaSenha
) { }
