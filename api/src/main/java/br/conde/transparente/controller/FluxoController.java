package br.conde.transparente.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import br.conde.transparente.dto.FluxoResponse;
import br.conde.transparente.service.FluxoService;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class FluxoController {

    private final FluxoService fluxoService;

    @GetMapping("/fluxo")
    public ResponseEntity<FluxoResponse> montarFluxo(@RequestParam(required = false) Integer ano) {
        return ResponseEntity.ok(fluxoService.montarFluxo(ano));
    }
}
