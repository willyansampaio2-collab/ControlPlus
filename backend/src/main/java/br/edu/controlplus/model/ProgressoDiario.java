package br.edu.controlplus.model;

import jakarta.persistence.*;
import java.time.LocalDate;

// A chave única também protege contra duas requisições simultâneas para o mesmo dia
// do mesmo vício (V4: vícios diferentes podem ter registro no mesmo dia).
@Entity
@Table(name = "progressos_diarios", uniqueConstraints =
    @UniqueConstraint(name = "uk_progresso_acompanhamento_data", columnNames = {"acompanhamento_id", "data"}))
public class ProgressoDiario {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "usuario_id", nullable = false)
    private Usuario usuario;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "acompanhamento_id", nullable = false)
    private Acompanhamento acompanhamento;
    @Column(nullable = false)
    private LocalDate data;
    @Column(nullable = false)
    private Boolean metaCumprida;
    @Column(length = 1000)
    private String observacoes;
    @Enumerated(EnumType.STRING)
    @Column(length = 20)
    private Humor humor;
    // Só preenchido em dia de recaída (metaCumprida = false).
    @Enumerated(EnumType.STRING)
    @Column(length = 30)
    private Gatilho gatilho;

    public ProgressoDiario() { }
    public Long getId() { return id; }
    public Usuario getUsuario() { return usuario; }
    public LocalDate getData() { return data; }
    public Boolean getMetaCumprida() { return metaCumprida; }
    public String getObservacoes() { return observacoes; }
    public void setUsuario(Usuario usuario) { this.usuario = usuario; }
    public Acompanhamento getAcompanhamento() { return acompanhamento; }
    public void setAcompanhamento(Acompanhamento acompanhamento) { this.acompanhamento = acompanhamento; }
    public void setData(LocalDate data) { this.data = data; }
    public void setMetaCumprida(Boolean metaCumprida) { this.metaCumprida = metaCumprida; }
    public void setObservacoes(String observacoes) { this.observacoes = observacoes; }
    public Humor getHumor() { return humor; }
    public void setHumor(Humor humor) { this.humor = humor; }
    public Gatilho getGatilho() { return gatilho; }
    public void setGatilho(Gatilho gatilho) { this.gatilho = gatilho; }
}
