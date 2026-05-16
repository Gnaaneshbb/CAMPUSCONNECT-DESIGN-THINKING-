package com.example.backend.controllers;

import com.example.backend.models.ChatMessage;
import com.example.backend.models.ChatRoom;
import com.example.backend.models.User;
import com.example.backend.repositories.ChatMessageRepository;
import com.example.backend.repositories.ChatRoomRepository;
import com.example.backend.repositories.UserRepository;
import com.example.backend.services.EmailService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/chat")
public class ChatController {

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    @Autowired
    private ChatRoomRepository chatRoomRepository;

    @Autowired
    private ChatMessageRepository chatMessageRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private EmailService emailService;

    // REST: Get or Create ChatRoom
    @PostMapping("/room")
    public ResponseEntity<ChatRoom> getOrCreateRoom(@RequestParam Long juniorId, @RequestParam Long seniorId) {
        Optional<ChatRoom> existing = chatRoomRepository.findByJunior_IdAndSenior_Id(juniorId, seniorId);
        if (existing.isPresent()) {
            return ResponseEntity.ok(existing.get());
        }

        User junior = userRepository.findById(juniorId).orElseThrow();
        User senior = userRepository.findById(seniorId).orElseThrow();
        ChatRoom newRoom = new ChatRoom(junior, senior);
        return ResponseEntity.ok(chatRoomRepository.save(newRoom));
    }

    // REST: Fetch Active Rooms for a user
    @GetMapping("/rooms/{userId}")
    public ResponseEntity<List<ChatRoom>> getRooms(@PathVariable Long userId) {
        return ResponseEntity.ok(chatRoomRepository.findByJunior_IdOrSenior_Id(userId, userId));
    }

    // REST: Fetch Chat History
    @GetMapping("/history/{roomId}")
    public ResponseEntity<List<ChatMessage>> getHistory(@PathVariable Long roomId) {
        return ResponseEntity.ok(chatMessageRepository.findByChatRoom_IdOrderByTimestampAsc(roomId));
    }

    // WebSocket: Handle Incoming Messages
    @MessageMapping("/chat.send")
    public void sendMessage(@Payload ChatMessage message) {
        // Save to DB
        ChatMessage saved = chatMessageRepository.save(message);
        
        // Fetch full chat room and sender to determine recipient
        ChatRoom room = chatRoomRepository.findById(message.getChatRoom().getId()).orElse(null);
        User sender = userRepository.findById(message.getSender().getId()).orElse(null);

        if (room != null && sender != null) {
            User recipient = room.getJunior().getId().equals(sender.getId()) ? room.getSenior() : room.getJunior();
            
            // Send email notification to recipient
            if (recipient.getEmail() != null) {
                emailService.sendChatMessageNotification(
                    recipient.getEmail(),
                    recipient.getName(),
                    sender.getName(),
                    message.getMessageText() != null ? message.getMessageText() : "Sent an attachment"
                );
            }
        }
        
        // Broadcast to the room
        messagingTemplate.convertAndSend("/topic/room/" + message.getChatRoom().getId(), saved);
    }
}
