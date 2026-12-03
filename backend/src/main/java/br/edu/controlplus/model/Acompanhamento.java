package br.edu.controlplus.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;

// Um vício que o usuário acompanha (V4). Cada um tem início, gasto diário e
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
    @Column(name = "gasto_diario", precision = 10, scale = 2)
    private BigDecimal gastoDiario;
    @Column(name = "data_inicio", nullable = false)
    private LocalDate dataInicio;

    public Acompanhamento() { }

    public Acompanhamento(Usuario usuario, Vicio vicio, String descricao, BigDecimal gastoDiario, LocalDate dataInicio) {
        this.usuario = usuario;
        this.vicio = vicio;
        this.descricao = descricao;
        this.gastoDiario = gastoDiario;
        this.dataInicio = dataInicio;
    }

    // Nome para exibir: a descrição em OUTRO, o nome do catálogo nos demais.
    public String nome() { return vicio == Vicio.OUTRO ? descricao : vicio.getNome(); }

    public Long getId() { return id; }
    public Usuario getUsuario() { return usuario; }
    public Vicio getVicio() { return vicio; }
    public String getDescricao() { return descricao; }
    public BigDecimal getGastoDiario() { return gastoDiario; }
    public LocalDate getDataInicio() { return dataInicio; }
    public void setVicio(Vicio vicio) { this.vicio = vicio; }
    public void setDescricao(String descricao) { this.descricao = descricao; }
    public void setGastoDiario(BigDecimal gastoDiario) { this.gastoDiario = gastoDiario; }
}
