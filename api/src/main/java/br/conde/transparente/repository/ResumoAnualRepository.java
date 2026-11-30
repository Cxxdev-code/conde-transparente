package br.conde.transparente.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import br.conde.transparente.model.ResumoAnualEntity;

public interface ResumoAnualRepository extends JpaRepository<ResumoAnualEntity, Integer> {

    Optional<ResumoAnualEntity> findFirstByOrderByAnoDesc();

    @Query("select r.ano from ResumoAnualEntity r order by r.ano")
    List<Integer> findAllAnos();
}
