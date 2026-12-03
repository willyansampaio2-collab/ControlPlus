package br.edu.controlplus.repository;

import br.edu.controlplus.model.ProgressoDiario;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

// O Spring Data transforma os nomes dos métodos em consultas ao banco.
public interface ProgressoDiarioRepository extends JpaRepository<ProgressoDiario, Long> {
    List<ProgressoDiario> findByUsuarioIdOrderByDataDesc(Long usuarioId);
    List<ProgressoDiario> findByAcompanhamentoIdOrderByDataDesc(Long acompanhamentoId);
    Optional<ProgressoDiario> findByIdAndUsuarioId(Long id, Long usuarioId);
    boolean existsByAcompanhamentoIdAndData(Long acompanhamentoId, LocalDate data);
    boolean existsByAcompanhamentoIdAndDataAndIdNot(Long acompanhamentoId, LocalDate data, Long id);
}
