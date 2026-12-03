package br.edu.controlplus.model;

// Catálogo de conquistas. A regra de cada uma usa um número calculado do histórico:
// SEQUENCIA = melhor sequência de dias sem recaída, TOTAL = dias sem recaída no total,
// REGISTROS = dias registrados, META = total em relação à meta do usuário.
public enum Conquista {
    PRIMEIRO_REGISTRO("Primeiro passo", "Registrou o primeiro dia", Tipo.REGISTROS, 1, 50),
    SEQUENCIA_3("Constância", "3 dias seguidos", Tipo.SEQUENCIA, 3, 50),
    SEQUENCIA_7("Uma semana firme", "7 dias seguidos", Tipo.SEQUENCIA, 7, 100),
    TOTAL_10("Dez vitórias", "10 dias sem recaída no total", Tipo.TOTAL, 10, 100),
    SEQUENCIA_14("Duas semanas", "14 dias seguidos", Tipo.SEQUENCIA, 14, 150),
    SEQUENCIA_30("Um mês inteiro", "30 dias seguidos", Tipo.SEQUENCIA, 30, 300),
    META_CONCLUIDA("Meta concluída", "Chegou à meta de dias", Tipo.META, 1, 300),
    SEQUENCIA_100("Lenda do controle", "100 dias seguidos", Tipo.SEQUENCIA, 100, 1000);

    public enum Tipo { SEQUENCIA, TOTAL, REGISTROS, META }

    private final String titulo;
    private final String descricao;
    private final Tipo tipo;
    private final int alvo;
    private final int xp;

    Conquista(String titulo, String descricao, Tipo tipo, int alvo, int xp) {
        this.titulo = titulo;
        this.descricao = descricao;
        this.tipo = tipo;
        this.alvo = alvo;
        this.xp = xp;
    }

    public String getTitulo() { return titulo; }
    public String getDescricao() { return descricao; }
    public Tipo getTipo() { return tipo; }
    public int getAlvo() { return alvo; }
    public int getXp() { return xp; }
}
