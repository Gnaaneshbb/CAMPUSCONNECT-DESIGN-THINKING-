package com.example.backend.repositories;

import com.example.backend.models.Material;
import com.example.backend.models.Module;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface MaterialRepository extends JpaRepository<Material, Long> {
    List<Material> findByModule(Module module);
}
