package br.edu.controlplus.model;

// Catálogo fixo de vícios/hábitos que o usuário pode acompanhar.
// Fica no código (enum) e não numa tabela porque a lista muda pouco e não
// precisa de cadastro; o banco guarda o nome da constante (ex.: "CIGARRO").
// Para um vício fora da lista, use OUTRO com uma descrição.
public enum Vicio {
    CIGARRO("Cigarro e nicotina"),
    ALCOOL("Álcool"),
    APOSTAS("Apostas"),
    REDES_SOCIAIS("Redes sociais"),
    JOGOS("Jogos eletrônicos"),
    ACUCAR("Açúcar e doces"),
    OUTRO("Outro");

    private final String nome;

    Vicio(String nome) {
        this.nome = nome;
    }

    public String getNome() {
        return nome;
    }
}
