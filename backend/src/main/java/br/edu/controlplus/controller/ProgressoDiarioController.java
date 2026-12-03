package br.edu.controlplus.controller;

import br.edu.controlplus.dto.*;
import br.edu.controlplus.service.ProgressoDiarioService;
import br.edu.controlplus.seguranca.AcessoUsuario;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;
import java.net.URI;
import java.util.List;

// Controller cuida do HTTP; as regras e transações ficam no Service.
// Toda rota confere se o usuário da URL é o dono do token (403 se não for).
@RestController
@RequestMapping("/usuarios/{usuarioId}/progressos")
public class ProgressoDiarioController {
    private final ProgressoDiarioService service;
    public ProgressoDiarioController(ProgressoDiarioService service) { this.service = service; }

    @GetMapping
    // ?acompanhamento={id} filtra por vício; sem ele vêm todos.
    public List<ProgressoDiarioResponse> listar(@AuthenticationPrincipal Jwt token, @PathVariable Long usuarioId,
            @RequestParam(name = "acompanhamento", required = false) Long acompanhamentoId) {
        AcessoUsuario.exigirDono(token, usuarioId);
        return service.listar(usuarioId, acompanhamentoId);
    }

    // ?acompanhamento={id} escolhe o vício; sem ele, o principal.
    @GetMapping("/resumo")
    public ResumoProgressoResponse resumir(@AuthenticationPrincipal Jwt token, @PathVariable Long usuarioId,
            @RequestParam(name = "acompanhamento", required = false) Long acompanhamentoId) {
        AcessoUsuario.exigirDono(token, usuarioId);
        return service.resumir(usuarioId, acompanhamentoId);
    }

    @GetMapping("/{id}")
    public ProgressoDiarioResponse buscar(@AuthenticationPrincipal Jwt token, @PathVariable Long usuarioId, @PathVariable Long id) {
        AcessoUsuario.exigirDono(token, usuarioId);
        return service.buscar(usuarioId, id);
    }

    @PostMapping
    public ResponseEntity<ProgressoDiarioResponse> criar(@AuthenticationPrincipal Jwt token, @PathVariable Long usuarioId,
            @Valid @RequestBody ProgressoDiarioRequest dados) {
        AcessoUsuario.exigirDono(token, usuarioId);
        ProgressoDiarioResponse resposta = service.criar(usuarioId, dados);
        URI local = ServletUriComponentsBuilder.fromCurrentRequest().path("/{id}")
            .buildAndExpand(resposta.id()).toUri();
        return ResponseEntity.created(local).body(resposta);
    }

    @PutMapping("/{id}")
    public ProgressoDiarioResponse atualizar(@AuthenticationPrincipal Jwt token, @PathVariable Long usuarioId, @PathVariable Long id,
            @Valid @RequestBody ProgressoDiarioRequest dados) {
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
