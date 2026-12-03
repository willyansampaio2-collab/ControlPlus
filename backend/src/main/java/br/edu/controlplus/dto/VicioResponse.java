package br.edu.controlplus.dto;

import br.edu.controlplus.model.Vicio;

// Item do catálogo: o código vai para a API, o nome aparece na tela.
public record VicioResponse(String codigo, String nome) {
    public static VicioResponse de(Vicio vicio) {
        return new VicioResponse(vicio.name(), vicio.getNome());
    }
}
