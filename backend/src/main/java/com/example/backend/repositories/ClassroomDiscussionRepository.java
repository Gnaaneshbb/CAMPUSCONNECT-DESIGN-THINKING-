package com.example.backend.repositories;

import com.example.backend.models.ClassroomDiscussion;
import com.example.backend.models.Classroom;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ClassroomDiscussionRepository extends JpaRepository<ClassroomDiscussion, Long> {
    List<ClassroomDiscussion> findByClassroomOrderByCreatedAtAsc(Classroom classroom);
}
