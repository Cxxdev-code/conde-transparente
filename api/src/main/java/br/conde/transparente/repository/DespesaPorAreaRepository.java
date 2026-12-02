package br.conde.transparente.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import br.conde.transparente.model.DespesaPorAreaEntity;

public interface DespesaPorAreaRepository extends JpaRepository<DespesaPorAreaEntity, String> {

    // Uma linha por área (14 por ano), da que mais gastou para a que menos gastou.
    List<DespesaPorAreaEntity> findByAnoOrderByValorDesc(Integer ano);
}
