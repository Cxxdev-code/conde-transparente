package br.conde.transparente.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import br.conde.transparente.dto.DespesasPorAreaResponse;
import br.conde.transparente.dto.SubareasResponse;
import br.conde.transparente.service.DespesaPorAreaService;
import br.conde.transparente.service.DespesaPorSubareaService;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class DespesaPorAreaController {

    private final DespesaPorAreaService despesaPorAreaService;
    private final DespesaPorSubareaService despesaPorSubareaService;

    @GetMapping("/despesas-por-area")
    public ResponseEntity<DespesasPorAreaResponse> buscarDespesasPorArea(@RequestParam(required = false) Integer ano) {
        return ResponseEntity.ok(despesaPorAreaService.buscarDespesasPorArea(ano));
    }

    // RN9: o codFuncao identifica o recurso (vai no caminho); o ano é filtro (vai na query).
    @GetMapping("/despesas-por-area/{codFuncao}/subareas")
    public ResponseEntity<SubareasResponse> buscarSubareas(@PathVariable Integer codFuncao,
            @RequestParam(required = false) Integer ano) {
        return ResponseEntity.ok(despesaPorSubareaService.buscarSubareas(codFuncao, ano));
    }
}
