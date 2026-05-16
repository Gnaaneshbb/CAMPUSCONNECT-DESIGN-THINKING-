package com.example.backend.services;

import com.example.backend.models.Badge;
import com.example.backend.models.User;
import com.example.backend.repositories.BadgeRepository;
import com.example.backend.repositories.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class RewardService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private BadgeRepository badgeRepository;

    public void awardPoints(Long userId, int points) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        user.setPoints(user.getPoints() + points);
        userRepository.save(user);

        checkAndAwardBadges(user);
    }

    private void checkAndAwardBadges(User user) {
        List<Badge> existingBadges = badgeRepository.findByUserId(user.getId());

        // Top Mentor Badge (e.g., at 100 points)
        if (user.getPoints() >= 100 && existingBadges.stream().noneMatch(b -> "Top Mentor".equals(b.getName()))) {
            Badge badge = new Badge();
            badge.setName("Top Mentor");
            badge.setDescription("Awarded for earning 100 points helping juniors.");
            badge.setIcon("trophy");
            badge.setUser(user);
            badgeRepository.save(badge);
        }

        // Active Helper Badge (e.g., at 50 points)
        if (user.getPoints() >= 50 && existingBadges.stream().noneMatch(b -> "Active Helper".equals(b.getName()))) {
            Badge badge = new Badge();
            badge.setName("Active Helper");
            badge.setDescription("Awarded for earning 50 points.");
            badge.setIcon("star");
            badge.setUser(user);
            badgeRepository.save(badge);
        }
    }
}
