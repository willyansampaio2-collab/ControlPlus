package br.edu.controlplus.service;

import br.edu.controlplus.dto.*;
import br.edu.controlplus.model.Acompanhamento;
import br.edu.controlplus.model.Usuario;
import br.edu.controlplus.model.Vicio;
import br.edu.controlplus.repository.UsuarioRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
import java.time.LocalDate;
import java.util.List;
import java.util.Locale;

// Service: concentra as regras do cadastro, sem receber requisicoes HTTP.
@Service
public class UsuarioService {
    private final UsuarioRepository repository;
    private final PasswordEncoder senhas;
    private final AcompanhamentoService acompanhamentos;

    // Injeção de dependencia por construtor.
    public UsuarioService(UsuarioRepository repository, PasswordEncoder senhas, AcompanhamentoService acompanhamentos) {
        this.repository = repository;
        this.senhas = senhas;
        this.acompanhamentos = acompanhamentos;
    }

    // Com autenticação, a listagem devolve só o próprio usuário: listar todos
    // exporia nome e e-mail de outras pessoas.
    public List<UsuarioResponse> listar(Long usuarioAutenticadoId) {
        return List.of(buscar(usuarioAutenticadoId));
    }

    public UsuarioResponse buscar(Long id) {
        return converter(encontrar(id));
    }

    @Transactional
    public UsuarioResponse criar(CadastroUsuarioRequest dados) {
        if (repository.existsByEmailIgnoreCase(dados.email())) {
            throw emailDuplicado();
        }
        Usuario usuario = new Usuario();
        usuario.setNome(dados.nome());
        usuario.setEmail(normalizar(dados.email()));
        usuario.setMetaDias(dados.metaDias());
        definirVicio(usuario, dados.vicio(), dados.vicioDescricao());
        usuario.setDataInicio(LocalDate.now());
        usuario.setSenhaHash(senhas.encode(dados.senha()));
        Usuario salvo = repository.save(usuario);
        // O vício do cadastro vira o primeiro acompanhamento (o principal).
        acompanhamentos.definirPrincipal(salvo, dados.vicio(), dados.vicioDescricao(), dados.gasto());
        return converter(salvo);
    }

    @Transactional
    public UsuarioResponse atualizar(Long id, UsuarioRequest dados) {
        Usuario usuario = encontrar(id);
        // Nao permite que a atualizacao use o e-mail de outro usuario.
        if (!usuario.getEmail().equalsIgnoreCase(dados.email())
                && repository.existsByEmailIgnoreCase(dados.email())) {
            throw emailDuplicado();
        }
        usuario.setNome(dados.nome());
        usuario.setEmail(normalizar(dados.email()));
        usuario.setMetaDias(dados.metaDias());
        definirVicio(usuario, dados.vicio(), dados.vicioDescricao());
        // O vício do perfil é o principal; ele recebe também o gasto diário.
        acompanhamentos.definirPrincipal(usuario, dados.vicio(), dados.vicioDescricao(), dados.gasto());
        return converter(repository.save(usuario));
    }

    public void alterarSenha(Long id, AlterarSenhaRequest dados) {
        Usuario usuario = encontrar(id);
        if (usuario.getSenhaHash() == null || !senhas.matches(dados.senhaAtual(), usuario.getSenhaHash())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Senha atual incorreta");
        }
        usuario.setSenhaHash(senhas.encode(dados.novaSenha()));
        repository.save(usuario);
    }

    public void excluir(Long id) {
        Usuario usuario = encontrar(id);
        repository.delete(usuario);
    }

    private Usuario encontrar(Long id) {
        return repository.findById(id).orElseThrow(() ->
            new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuário não encontrado"));
    }

    // 409 (Conflict), o mesmo código usado para progresso duplicado.
    private ResponseStatusException emailDuplicado() {
        return new ResponseStatusException(HttpStatus.CONFLICT, "E-mail já cadastrado");
    }

    // Guardar o e-mail em minúsculas faz a restrição UNIQUE do banco valer
    // também para "A@x.com" e "a@x.com".
    private String normalizar(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }

    // OUTRO exige descrição; nos demais a descrição é descartada.
    private void definirVicio(Usuario usuario, Vicio vicio, String descricao) {
        String texto = descricao == null ? "" : descricao.trim();
        if (vicio == Vicio.OUTRO && texto.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Descreva o vício escolhido em \"Outro\"");
        }
        usuario.setVicio(vicio);
        usuario.setVicioDescricao(vicio == Vicio.OUTRO ? texto : null);
    }

    // Público para o login reaproveitar; a resposta nunca inclui a senha.
    public UsuarioResponse converter(Usuario usuario) {
        Acompanhamento principal = usuario.getId() == null ? null : acompanhamentos.buscarPrincipal(usuario.getId());
        Vicio vicio = usuario.getVicio();
        String nomeVicio = vicio == null ? null
            : vicio == Vicio.OUTRO ? usuario.getVicioDescricao() : vicio.getNome();
        return new UsuarioResponse(usuario.getId(), usuario.getNome(),
            usuario.getEmail(), usuario.getMetaDias(), usuario.getDataInicio(),
            vicio == null ? null : vicio.name(), nomeVicio,
            principal == null ? null : principal.getGastoDiario(),
            principal == null ? null : principal.getGastoValor(),
            principal == null ? null : principal.getGastoPeriodoDias());
    }
}
