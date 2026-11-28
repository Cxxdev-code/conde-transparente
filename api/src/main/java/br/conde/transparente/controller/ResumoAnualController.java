package br.conde.transparente.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import br.conde.transparente.model.ResumoAnualEntity;
import br.conde.transparente.service.ResumoAnualService;
import lombok.RequiredArgsConstructor;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;


@RestController
@RequestMapping("/api/resumo")
@RequiredArgsConstructor
public class ResumoAnualController {

    private final ResumoAnualService resumoAnualService;
    
    @GetMapping
    public ResponseEntity<ResumoAnualEntity> buscarResumoAnual(@RequestParam(required = false) Integer ano) {
        return ResponseEntity.ok(resumoAnualService.buscarResumoAnual(ano));
    }
    
}
