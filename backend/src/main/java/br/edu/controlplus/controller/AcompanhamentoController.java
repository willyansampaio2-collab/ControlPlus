package br.edu.controlplus.controller;

import br.edu.controlplus.dto.*;
import br.edu.controlplus.seguranca.AcessoUsuario;
import br.edu.controlplus.service.AcompanhamentoService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import java.util.List;

// Vícios acompanhados pelo usuário, cada um com o próprio resumo.
@RestController
@RequestMapping("/usuarios/{usuarioId}/acompanhamentos")
public class AcompanhamentoController {
    private final AcompanhamentoService service;
    public AcompanhamentoController(AcompanhamentoService service) { this.service = service; }

    @GetMapping
    public List<AcompanhamentoResponse> listar(@AuthenticationPrincipal Jwt token, @PathVariable Long usuarioId) {
        AcessoUsuario.exigirDono(token, usuarioId);
        return service.listar(usuarioId);
    }

    @PostMapping
    public ResponseEntity<AcompanhamentoResponse> criar(@AuthenticationPrincipal Jwt token, @PathVariable Long usuarioId,
            @Valid @RequestBody AcompanhamentoRequest dados) {
        AcessoUsuario.exigirDono(token, usuarioId);
        return ResponseEntity.status(HttpStatus.CREATED).body(service.criar(usuarioId, dados));
    }

    @PutMapping("/{id}")
    public AcompanhamentoResponse atualizar(@AuthenticationPrincipal Jwt token, @PathVariable Long usuarioId,
            @PathVariable Long id, @Valid @RequestBody AcompanhamentoRequest dados) {
        AcessoUsuario.exigirDono(token, usuarioId);
        return service.atualizar(usuarioId, id, dados);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluir(@AuthenticationPrincipal Jwt token, @PathVariable Long usuarioId, @PathVariable Long id) {
        AcessoUsuario.exigirDono(token, usuarioId);
        service.excluir(usuarioId, id);
        return ResponseEntity.noContent().build();
    }
}
