package br.edu.controlplus.model;

import jakarta.persistence.*;
import br.edu.controlplus.dto.Gasto;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;

// Um vício que o usuário acompanha (V4). Cada um tem início, gasto (valor e período) e
// registros próprios, então a sequência de um não interfere na do outro.
@Entity
@Table(name = "acompanhamentos")
public class Acompanhamento {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "usuario_id", nullable = false)
    private Usuario usuario;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private Vicio vicio;
    // Só usada quando vicio = OUTRO.
    @Column(length = 60)
    private String descricao;
    // Gasto: gastoValor a cada gastoPeriodoDias dias (V5). Ex.: R$ 120 a cada 7 dias.
    @Column(name = "gasto_valor", precision = 10, scale = 2)
    private BigDecimal gastoValor;
    @Column(name = "gasto_periodo_dias", nullable = false)
    private int gastoPeriodoDias = 1;
    @Column(name = "data_inicio", nullable = false)
    private LocalDate dataInicio;

    public Acompanhamento() { }

    public Acompanhamento(Usuario usuario, Vicio vicio, String descricao, Gasto gasto, LocalDate dataInicio) {
        this.usuario = usuario;
        this.vicio = vicio;
        this.descricao = descricao;
        setGasto(gasto);
        this.dataInicio = dataInicio;
    }

    // Nome para exibir: a descrição em OUTRO, o nome do catálogo nos demais.
    public String nome() { return vicio == Vicio.OUTRO ? descricao : vicio.getNome(); }

    public Long getId() { return id; }
    public Usuario getUsuario() { return usuario; }
    public Vicio getVicio() { return vicio; }
    public String getDescricao() { return descricao; }
    public BigDecimal getGastoValor() { return gastoValor; }
    public int getGastoPeriodoDias() { return gastoPeriodoDias; }
    public Gasto getGasto() { return new Gasto(gastoValor, gastoPeriodoDias); }
    public LocalDate getDataInicio() { return dataInicio; }
    public void setVicio(Vicio vicio) { this.vicio = vicio; }
    public void setDescricao(String descricao) { this.descricao = descricao; }
    public void setGasto(Gasto gasto) {
        this.gastoValor = gasto == null ? null : gasto.valor();
        this.gastoPeriodoDias = gasto == null ? 1 : gasto.periodoDias();
    }

    // Média por dia (ex.: R$ 120 / 7 = R$ 17,14). Nulo se o gasto não foi informado.
    public BigDecimal getGastoDiario() {
        return gastoValor == null ? null
            : gastoValor.divide(BigDecimal.valueOf(gastoPeriodoDias), 2, RoundingMode.HALF_UP);
    }

    // Dinheiro que deixou de ser gasto em diasSemRecaida dias. Multiplica antes de
    // dividir para não acumular arredondamento: 14 dias de R$ 120/semana = R$ 240,00.
    public BigDecimal economia(long diasSemRecaida) {
        return gastoValor == null ? null
            : gastoValor.multiply(BigDecimal.valueOf(diasSemRecaida))
                .divide(BigDecimal.valueOf(gastoPeriodoDias), 2, RoundingMode.HALF_UP);
    }
}
