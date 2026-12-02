package br.conde.transparente.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import br.conde.transparente.model.PessoalLrfEntity;

public interface PessoalLrfRepository extends JpaRepository<PessoalLrfEntity, String> {

    List<PessoalLrfEntity> findAllByOrderByAnoAscQuadrimestreAsc();

    List<PessoalLrfEntity> findByAnoOrderByQuadrimestre(Integer ano);
}
