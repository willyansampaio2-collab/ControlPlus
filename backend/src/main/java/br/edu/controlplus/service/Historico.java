package br.edu.controlplus.service;

import br.edu.controlplus.model.ProgressoDiario;
import java.time.LocalDate;
import java.util.List;
import java.util.TreeSet;

// Números calculados do histórico, usados pelo resumo e pelas conquistas.
record Historico(int registros, int cumpridos, int sequenciaAtual, int melhorSequencia) {

    static Historico de(List<ProgressoDiario> lista, LocalDate hoje) {
        TreeSet<LocalDate> cumpridos = new TreeSet<>();
        lista.stream().filter(p -> Boolean.TRUE.equals(p.getMetaCumprida()))
            .forEach(p -> cumpridos.add(p.getData()));

        int melhor = 0;
        int consecutivos = 0;
        LocalDate anterior = null;
        // Ordenar as datas permite detectar lacunas, mesmo sem registro explícito de falha.
        for (LocalDate data : cumpridos) {
            consecutivos = anterior != null && data.equals(anterior.plusDays(1)) ? consecutivos + 1 : 1;
            melhor = Math.max(melhor, consecutivos);
            anterior = data;
        }

        boolean registrouHoje = lista.stream().anyMatch(p -> p.getData().equals(hoje));
        // Sem registro hoje, a sequência de ontem permanece válida até o fim do dia.
        LocalDate cursor = registrouHoje ? hoje : hoje.minusDays(1);
        int atual = 0;
        while (cumpridos.contains(cursor)) {
            atual++;
            cursor = cursor.minusDays(1);
        }
        return new Historico(lista.size(), cumpridos.size(), atual, melhor);
    }
}
