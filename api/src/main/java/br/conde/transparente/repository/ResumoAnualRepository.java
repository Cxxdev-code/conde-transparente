package br.conde.transparente.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import br.conde.transparente.model.ResumoAnualEntity;

public interface ResumoAnualRepository extends JpaRepository<ResumoAnualEntity, Integer> {
    

    Optional<ResumoAnualEntity> findFirstByOrderByAnoDesc();
}
