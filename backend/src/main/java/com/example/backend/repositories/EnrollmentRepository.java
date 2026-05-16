package com.example.backend.repositories;

import com.example.backend.models.Enrollment;
import com.example.backend.models.Classroom;
import com.example.backend.models.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
import java.util.List;

public interface EnrollmentRepository extends JpaRepository<Enrollment, Long> {
    Optional<Enrollment> findByClassroomAndUser(Classroom classroom, User user);
    List<Enrollment> findByUser(User user);
    Long countByClassroom(Classroom classroom);
    boolean existsByClassroomAndUser(Classroom classroom, User user);
}
