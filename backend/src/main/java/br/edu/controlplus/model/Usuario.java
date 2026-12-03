package br.edu.controlplus.model;

import jakarta.persistence.*;
import java.time.LocalDate;

// Entity: representa a tabela usuarios no PostgreSQL.
@Entity
@Table(name = "usuarios")
public class Usuario {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String nome;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(nullable = false)
    private Integer metaDias;

    @Column(nullable = false)
    private LocalDate dataInicio;

    // Hash BCrypt da senha (nunca a senha em texto). Pode ser nulo no banco porque
    // usuários criados antes da autenticação não tinham senha (migração V2).
    @Column(name = "senha_hash", length = 100)
    private String senhaHash;

    // Vício principal (V3). Desde a V4 os vícios ficam em Acompanhamento; este campo
    // espelha o principal para manter o formato antigo da API.
    // EnumType.STRING grava o nome, não a posição,
    // então reordenar o enum não corrompe os dados.
    @Enumerated(EnumType.STRING)
    @Column(length = 30)
    private Vicio vicio;

    @Column(name = "vicio_descricao", length = 60)
    private String vicioDescricao;

    public Usuario() { }

    public Long getId() { return id; }
    public String getNome() { return nome; }
    public String getEmail() { return email; }
    public Integer getMetaDias() { return metaDias; }
    public LocalDate getDataInicio() { return dataInicio; }
    public void setId(Long id) { this.id = id; }
    public void setNome(String nome) { this.nome = nome; }
    public void setEmail(String email) { this.email = email; }
    public void setMetaDias(Integer metaDias) { this.metaDias = metaDias; }
    public void setDataInicio(LocalDate dataInicio) { this.dataInicio = dataInicio; }
    public String getSenhaHash() { return senhaHash; }
    public void setSenhaHash(String senhaHash) { this.senhaHash = senhaHash; }
    public Vicio getVicio() { return vicio; }
    public void setVicio(Vicio vicio) { this.vicio = vicio; }
    public String getVicioDescricao() { return vicioDescricao; }
    public void setVicioDescricao(String vicioDescricao) { this.vicioDescricao = vicioDescricao; }
}
