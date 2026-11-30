package br.conde.transparente.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import br.conde.transparente.model.ResumoAnualEntity;
import br.conde.transparente.service.ResumoAnualService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class ResumoAnualController {

    private final ResumoAnualService resumoAnualService;

    @GetMapping("/resumo")
    public ResponseEntity<ResumoAnualEntity> buscarResumoAnual(@RequestParam(required = false) Integer ano) {
        return ResponseEntity.ok(resumoAnualService.buscarResumoAnual(ano));
    }

    @GetMapping("/anos")
    public ResponseEntity<List<Integer>> buscarAnosDisponiveis() {
        return ResponseEntity.ok(resumoAnualService.buscarAnosDisponiveis());
    }
}
