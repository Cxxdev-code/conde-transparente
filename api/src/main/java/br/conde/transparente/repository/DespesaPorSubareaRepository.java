package br.conde.transparente.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import br.conde.transparente.model.DespesaPorSubareaEntity;

public interface DespesaPorSubareaRepository extends JpaRepository<DespesaPorSubareaEntity, String> {

    // As subáreas de UMA área num ano, da que mais gastou para a que menos gastou.
    List<DespesaPorSubareaEntity> findByAnoAndCodFuncaoOrderByValorDesc(Integer ano, Integer codFuncao);
}
