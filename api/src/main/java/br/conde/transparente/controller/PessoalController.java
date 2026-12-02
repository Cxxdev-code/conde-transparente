package br.conde.transparente.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import br.conde.transparente.dto.PessoalResponse;
import br.conde.transparente.service.PessoalService;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class PessoalController {

    private final PessoalService pessoalService;

    @GetMapping("/pessoal")
    public ResponseEntity<List<PessoalResponse>> buscarPessoal(@RequestParam(required = false) Integer ano) {
        return ResponseEntity.ok(pessoalService.buscarPessoal(ano));
    }
}
