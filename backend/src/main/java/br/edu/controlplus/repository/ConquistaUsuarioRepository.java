package br.edu.controlplus.repository;

import br.edu.controlplus.model.ConquistaUsuario;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ConquistaUsuarioRepository extends JpaRepository<ConquistaUsuario, Long> {
    List<ConquistaUsuario> findByUsuarioId(Long usuarioId);
}
