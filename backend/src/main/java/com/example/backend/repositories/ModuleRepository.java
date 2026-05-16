package com.example.backend.repositories;

import com.example.backend.models.Module;
import com.example.backend.models.Classroom;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ModuleRepository extends JpaRepository<Module, Long> {
    List<Module> findByClassroomOrderByOrderIndexAsc(Classroom classroom);
}
