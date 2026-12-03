package br.edu.controlplus.dto;

import br.edu.controlplus.model.Conquista;
import java.time.LocalDate;

// Conquista do catálogo com o estado para o usuário: atual vai até o alvo
// e desbloqueadaEm é nula enquanto ela não foi conquistada.
public record ConquistaResponse(String codigo, String titulo, String descricao, String tipo,
                                int alvo, int atual, int xp, boolean desbloqueada, LocalDate desbloqueadaEm) {
    public static ConquistaResponse de(Conquista c, int atual, LocalDate desbloqueadaEm) {
        boolean ok = desbloqueadaEm != null;
        return new ConquistaResponse(c.name(), c.getTitulo(), c.getDescricao(), c.getTipo().name(),
            c.getAlvo(), ok ? c.getAlvo() : Math.min(atual, c.getAlvo()), c.getXp(), ok, desbloqueadaEm);
    }
}
