package com.example.backend.repositories;

import com.example.backend.models.ClassroomRating;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface ClassroomRatingRepository extends JpaRepository<ClassroomRating, Long> {
    List<ClassroomRating> findByClassroomId(Long classroomId);
    Optional<ClassroomRating> findByClassroomIdAndStudentId(Long classroomId, Long studentId);
}
