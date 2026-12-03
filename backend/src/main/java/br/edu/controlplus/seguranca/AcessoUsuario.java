package br.edu.controlplus.seguranca;

import org.springframework.http.HttpStatus;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.server.ResponseStatusException;

// Autorização por dono: um usuário autenticado só acessa os próprios dados.
// O ID da URL precisa ser o mesmo ID gravado no token.
public final class AcessoUsuario {
    private AcessoUsuario() { }

    public static Long idDoToken(Jwt token) {
        return Long.valueOf(token.getSubject());
    }

    public static void exigirDono(Jwt token, Long usuarioId) {
        if (!idDoToken(token).equals(usuarioId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Acesso permitido apenas aos próprios dados");
        }
    }
}
