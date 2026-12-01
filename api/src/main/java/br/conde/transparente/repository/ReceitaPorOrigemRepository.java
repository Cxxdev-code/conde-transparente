package br.conde.transparente.repository;

import java.util.List;


import org.springframework.data.jpa.repository.JpaRepository;
import br.conde.transparente.model.ReceitaPorOrigemEntity;

public interface ReceitaPorOrigemRepository extends JpaRepository<ReceitaPorOrigemEntity, String> {

    List<ReceitaPorOrigemEntity> findByAnoOrderByOrdem(Integer ano);

}

 