package br.edu.controlplus.dto;

import java.math.BigDecimal;

// Quanto a pessoa gastava com o vício e a cada quantos dias.
// Exemplos: R$ 10 por dia (1), R$ 120 por semana (7), R$ 300 por mês (30),
// R$ 25 num maço que dura 3 dias (3). valor nulo = não informado.
public record Gasto(BigDecimal valor, int periodoDias) {
    public static final Gasto NENHUM = new Gasto(null, 1);

    // Junta os campos novos (gastoValor + gastoPeriodoDias) com o antigo (gastoDiario),
    // que versões anteriores do app ainda enviam: ele vale como período de 1 dia.
    public static Gasto de(BigDecimal gastoValor, Integer gastoPeriodoDias, BigDecimal gastoDiario) {
        if (gastoValor != null) return new Gasto(gastoValor, gastoPeriodoDias == null ? 1 : gastoPeriodoDias);
        if (gastoDiario != null) return new Gasto(gastoDiario, 1);
        return NENHUM;
    }
}
