package br.edu.controlplus.controller;

import br.edu.controlplus.dto.ConquistaResponse;
import br.edu.controlplus.seguranca.AcessoUsuario;
import br.edu.controlplus.service.ConquistaService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/usuarios/{usuarioId}/conquistas")
public class ConquistaController {
    private final ConquistaService service;
    public ConquistaController(ConquistaService service) { this.service = service; }

    @GetMapping
    public List<ConquistaResponse> listar(@AuthenticationPrincipal Jwt token, @PathVariable Long usuarioId) {
        AcessoUsuario.exigirDono(token, usuarioId);
        return service.listar(usuarioId);
    }
}
