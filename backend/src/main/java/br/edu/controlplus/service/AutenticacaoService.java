package br.edu.controlplus.service;

import br.edu.controlplus.dto.*;
import br.edu.controlplus.model.Usuario;
import br.edu.controlplus.repository.UsuarioRepository;
import br.edu.controlplus.seguranca.TokenService;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import java.util.Locale;

// Login: confere e-mail e senha e devolve um token JWT.
@Service
public class AutenticacaoService {
    private final UsuarioRepository usuarios;
    private final PasswordEncoder senhas;
    private final TokenService tokens;
    private final UsuarioService usuarioService;

    public AutenticacaoService(UsuarioRepository usuarios, PasswordEncoder senhas,
                               TokenService tokens, UsuarioService usuarioService) {
        this.usuarios = usuarios;
        this.senhas = senhas;
        this.tokens = tokens;
        this.usuarioService = usuarioService;
    }

    public LoginResponse entrar(LoginRequest dados) {
        String email = dados.email().trim().toLowerCase(Locale.ROOT);
        Usuario usuario = usuarios.findByEmailIgnoreCase(email)
            // Usuários antigos, criados antes da senha existir, têm senhaHash nulo e não entram.
            .filter(u -> u.getSenhaHash() != null && senhas.matches(dados.senha(), u.getSenhaHash()))
            // Mesma mensagem para e-mail inexistente e senha errada: não revela quem tem conta.
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "E-mail ou senha inválidos"));
        TokenService.Token token = tokens.gerar(usuario.getId());
        return new LoginResponse(token.valor(), "Bearer", token.expiraEm(), usuarioService.converter(usuario));
    }
}
