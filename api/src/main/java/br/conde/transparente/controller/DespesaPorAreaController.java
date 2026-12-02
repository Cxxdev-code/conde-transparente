package br.conde.transparente.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import br.conde.transparente.dto.DespesasPorAreaResponse;
import br.conde.transparente.service.DespesaPorAreaService;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class DespesaPorAreaController {

    private final DespesaPorAreaService despesaPorAreaService;

    @GetMapping("/despesas-por-area")
    public ResponseEntity<DespesasPorAreaResponse> buscarDespesasPorArea(@RequestParam(required = false) Integer ano) {
        return ResponseEntity.ok(despesaPorAreaService.buscarDespesasPorArea(ano));
    }
}
