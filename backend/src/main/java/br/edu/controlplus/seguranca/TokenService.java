package br.edu.controlplus.seguranca;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.stereotype.Service;
import java.time.Instant;
import java.time.temporal.ChronoUnit;

// Gera o token JWT entregue no login. O "subject" do token é o ID do usuário,
// e é assim que as rotas sabem quem está fazendo a requisição.
@Service
public class TokenService {
    private final JwtEncoder encoder;
    private final long minutosValidade;

    public TokenService(JwtEncoder encoder,
                        @Value("${controlplus.jwt.expiracao-minutos}") long minutosValidade) {
        this.encoder = encoder;
        this.minutosValidade = minutosValidade;
    }

    public Token gerar(Long usuarioId) {
        Instant agora = Instant.now();
        Instant expira = agora.plus(minutosValidade, ChronoUnit.MINUTES);
        JwtClaimsSet dados = JwtClaimsSet.builder()
            .issuer("controlplus")
            .subject(usuarioId.toString())
            .issuedAt(agora)
            .expiresAt(expira)
            .build();
        JwsHeader cabecalho = JwsHeader.with(MacAlgorithm.HS256).build();
        String valor = encoder.encode(JwtEncoderParameters.from(cabecalho, dados)).getTokenValue();
        return new Token(valor, expira);
    }

    public record Token(String valor, Instant expiraEm) { }
}
