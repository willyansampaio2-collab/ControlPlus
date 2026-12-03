package br.edu.controlplus.repository;

import br.edu.controlplus.model.Acompanhamento;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface AcompanhamentoRepository extends JpaRepository<Acompanhamento, Long> {
    // O mais antigo é o principal (o vício escolhido no cadastro).
    List<Acompanhamento> findByUsuarioIdOrderByIdAsc(Long usuarioId);
    Optional<Acompanhamento> findByIdAndUsuarioId(Long id, Long usuarioId);
}
