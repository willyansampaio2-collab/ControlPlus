package br.edu.controlplus.model;

import jakarta.persistence.*;
import java.time.LocalDate;

// Conquista desbloqueada por um usuário (tabela conquistas_usuario, migração V4).
@Entity
@Table(name = "conquistas_usuario", uniqueConstraints =
    @UniqueConstraint(name = "uk_conquista_usuario_codigo", columnNames = {"usuario_id", "codigo"}))
public class ConquistaUsuario {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "usuario_id", nullable = false)
    private Usuario usuario;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 40)
    private Conquista codigo;
    @Column(name = "desbloqueada_em", nullable = false)
    private LocalDate desbloqueadaEm;

    public ConquistaUsuario() { }

    public ConquistaUsuario(Usuario usuario, Conquista codigo, LocalDate desbloqueadaEm) {
        this.usuario = usuario;
        this.codigo = codigo;
        this.desbloqueadaEm = desbloqueadaEm;
    }

    public Long getId() { return id; }
    public Conquista getCodigo() { return codigo; }
    public LocalDate getDesbloqueadaEm() { return desbloqueadaEm; }
}
