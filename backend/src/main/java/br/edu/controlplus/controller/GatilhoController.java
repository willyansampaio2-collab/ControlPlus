package br.edu.controlplus.controller;

import br.edu.controlplus.dto.GatilhoResponse;
import br.edu.controlplus.model.Gatilho;
import org.springframework.web.bind.annotation.*;
import java.util.Arrays;
import java.util.List;

// Catálogo público de gatilhos de recaída, no mesmo formato de /vicios.
@RestController
@RequestMapping("/gatilhos")
public class GatilhoController {
    @GetMapping
    public List<GatilhoResponse> listar() {
        return Arrays.stream(Gatilho.values()).map(GatilhoResponse::de).toList();
    }
}
