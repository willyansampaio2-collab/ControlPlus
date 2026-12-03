package br.edu.controlplus.controller;

import br.edu.controlplus.dto.LoginRequest;
import br.edu.controlplus.dto.LoginResponse;
import br.edu.controlplus.service.AutenticacaoService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/auth")
public class AutenticacaoController {
    private final AutenticacaoService service;

    public AutenticacaoController(AutenticacaoService service) {
        this.service = service;
    }

    @PostMapping("/login")
    public LoginResponse entrar(@Valid @RequestBody LoginRequest dados) {
        return service.entrar(dados);
    }
}
