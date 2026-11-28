package br.conde.transparente.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import br.conde.transparente.model.ResumoAnualEntity;

public interface ResumoAnualRepository extends JpaRepository<ResumoAnualEntity, Integer> {
    
}
