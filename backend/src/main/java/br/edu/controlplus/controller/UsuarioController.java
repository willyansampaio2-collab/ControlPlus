package br.edu.controlplus.controller;

import br.edu.controlplus.dto.*;
import br.edu.controlplus.service.UsuarioService;
import br.edu.controlplus.seguranca.AcessoUsuario;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import java.util.List;

// Controller: recebe as requisicoes e devolve respostas HTTP.
@RestController
@RequestMapping("/usuarios")
public class UsuarioController {
    private final UsuarioService service;

    public UsuarioController(UsuarioService service) {
        this.service = service;
    }

    @GetMapping
    public List<UsuarioResponse> listar(@AuthenticationPrincipal Jwt token) {
        return service.listar(AcessoUsuario.idDoToken(token));
    }

    @GetMapping("/{id}")
    public UsuarioResponse buscar(@AuthenticationPrincipal Jwt token, @PathVariable Long id) {
        AcessoUsuario.exigirDono(token, id);
        return service.buscar(id);
    }

    @PostMapping
    // Cadastro é a única rota de usuário sem token (ver SegurancaConfig).
    public ResponseEntity<UsuarioResponse> criar(@Valid @RequestBody CadastroUsuarioRequest dados) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.criar(dados));
    }

    @PutMapping("/{id}")
    public UsuarioResponse atualizar(@AuthenticationPrincipal Jwt token, @PathVariable Long id,
            @Valid @RequestBody UsuarioRequest dados) {
        AcessoUsuario.exigirDono(token, id);
        return service.atualizar(id, dados);
    }

    // 204 sem corpo: a senha nunca volta na resposta.
    @PutMapping("/{id}/senha")
    public ResponseEntity<Void> alterarSenha(@AuthenticationPrincipal Jwt token, @PathVariable Long id,
            @Valid @RequestBody AlterarSenhaRequest dados) {
        AcessoUsuario.exigirDono(token, id);
        service.alterarSenha(id, dados);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluir(@AuthenticationPrincipal Jwt token, @PathVariable Long id) {
        AcessoUsuario.exigirDono(token, id);
        service.excluir(id);
        return ResponseEntity.noContent().build();
    }
}
