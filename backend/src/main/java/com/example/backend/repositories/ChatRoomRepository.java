package com.example.backend.repositories;

import com.example.backend.models.ChatRoom;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ChatRoomRepository extends JpaRepository<ChatRoom, Long> {
    List<ChatRoom> findByJunior_IdOrSenior_Id(Long juniorId, Long seniorId);
    Optional<ChatRoom> findByJunior_IdAndSenior_Id(Long juniorId, Long seniorId);
}
