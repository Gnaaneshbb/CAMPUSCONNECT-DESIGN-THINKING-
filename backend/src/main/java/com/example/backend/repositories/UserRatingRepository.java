package com.example.backend.repositories;

import com.example.backend.models.UserRating;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface UserRatingRepository extends JpaRepository<UserRating, Long> {
    List<UserRating> findByMentorId(Long mentorId);
}
