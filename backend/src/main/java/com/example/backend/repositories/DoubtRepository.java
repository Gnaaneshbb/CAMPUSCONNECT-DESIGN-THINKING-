package com.example.backend.repositories;

import com.example.backend.models.Doubt;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DoubtRepository extends JpaRepository<Doubt, Long> {
    List<Doubt> findByStudent_Id(Long studentId);
    List<Doubt> findByAssignedMentor_Id(Long mentorId);
}
