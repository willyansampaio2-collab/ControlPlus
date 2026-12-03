package br.edu.controlplus.model;

// O que levou à recaída. Só é guardado em dias com recaída.
public enum Gatilho {
    ESTRESSE("Estresse"),
    ANSIEDADE("Ansiedade"),
    TEDIO("Tédio"),
    FESTA("Festa ou amigos"),
    SOLIDAO("Solidão"),
    TRISTEZA("Tristeza"),
    CANSACO("Cansaço"),
    OUTRO("Outro");

    private final String nome;

    Gatilho(String nome) { this.nome = nome; }

    public String getNome() { return nome; }
}
