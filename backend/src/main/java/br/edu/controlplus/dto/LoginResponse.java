package br.edu.controlplus.dto;

import java.time.Instant;

// O app guarda o token e o envia em cada requisição: "Authorization: Bearer <token>".
public record LoginResponse(String token, String tipo, Instant expiraEm, UsuarioResponse usuario) { }
