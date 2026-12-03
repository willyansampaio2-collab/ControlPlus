package br.edu.controlplus.dto;

import br.edu.controlplus.model.Gatilho;
import br.edu.controlplus.model.Humor;
import jakarta.validation.constraints.*;
import java.time.LocalDate;

// O usuário vem da URL: o cliente não pode trocar o dono pelo corpo JSON.
// humor e gatilho são opcionais; o gatilho só é guardado em dia de recaída.
// acompanhamentoId escolhe o vício; sem ele, o registro vai para o vício principal.
public record ProgressoDiarioRequest(
    @NotNull(message = "Informe a data")
    @PastOrPresent(message = "A data não pode estar no futuro") LocalDate data,
    @NotNull(message = "Informe se a meta foi cumprida") Boolean metaCumprida,
    @Size(max = 1000, message = "As observações devem ter até 1000 caracteres") String observacoes,
    Humor humor,
    Gatilho gatilho,
    Long acompanhamentoId
) {
    // Mantém o formato antigo (sem humor e gatilho) válido no código e nos testes.
    public ProgressoDiarioRequest(LocalDate data, Boolean metaCumprida, String observacoes) {
        this(data, metaCumprida, observacoes, null, null, null);
    }
}
