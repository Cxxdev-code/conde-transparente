package br.conde.transparente.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import br.conde.transparente.model.DespesaPorAreaEntity;

public interface DespesaPorAreaRepository extends JpaRepository<DespesaPorAreaEntity, String> {

    List<DespesaPorAreaEntity> findByAnoOrderByValorDesc(Integer ano);
}
