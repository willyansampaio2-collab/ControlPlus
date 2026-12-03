package br.edu.controlplus.dto;

import br.edu.controlplus.model.Gatilho;

public record GatilhoResponse(String codigo, String nome) {
    public static GatilhoResponse de(Gatilho gatilho) {
        return new GatilhoResponse(gatilho.name(), gatilho.getNome());
    }
}
