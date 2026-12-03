package br.edu.controlplus.controller;

import br.edu.controlplus.dto.VicioResponse;
import br.edu.controlplus.model.Vicio;
import org.springframework.web.bind.annotation.*;
import java.util.Arrays;
import java.util.List;

// Catálogo público (a tela de cadastro precisa dele antes do login).
@RestController
@RequestMapping("/vicios")
public class VicioController {
    @GetMapping
    public List<VicioResponse> listar() {
        return Arrays.stream(Vicio.values()).map(VicioResponse::de).toList();
    }
}
