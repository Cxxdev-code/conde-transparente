package br.conde.transparente.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import br.conde.transparente.dto.ReceitasResponse;
import br.conde.transparente.service.ReceitasOrigemService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class ReceitasOrigemController {

    private final ReceitasOrigemService receitasOrigemService;

    @GetMapping("/receitas")
    public ResponseEntity<ReceitasResponse> buscarReceitasPorOrigem(@RequestParam(required = false) Integer ano) {
        return ResponseEntity.ok(receitasOrigemService.buscarReceitasPorOrigem(ano));
    }
}
