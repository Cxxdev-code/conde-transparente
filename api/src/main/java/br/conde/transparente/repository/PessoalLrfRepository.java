package br.conde.transparente.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import br.conde.transparente.model.PessoalLrfEntity;

public interface PessoalLrfRepository extends JpaRepository<PessoalLrfEntity, String> {

    // Série histórica inteira, do quadrimestre mais antigo para o mais novo (RN15).
    List<PessoalLrfEntity> findAllByOrderByAnoAscQuadrimestreAsc();

    // Só os quadrimestres de um ano.
    List<PessoalLrfEntity> findByAnoOrderByQuadrimestre(Integer ano);
}
