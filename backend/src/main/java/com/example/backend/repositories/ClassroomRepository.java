package com.example.backend.repositories;

import com.example.backend.models.Classroom;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ClassroomRepository extends JpaRepository<Classroom, Long> {
    List<Classroom> findAllByOrderByAverageRatingDesc();
    List<Classroom> findByDepartmentOrderByAverageRatingDesc(String department);
    List<Classroom> findByDomainOrderByAverageRatingDesc(String domain);
    List<Classroom> findByDepartmentAndDomainOrderByAverageRatingDesc(String department, String domain);
}
