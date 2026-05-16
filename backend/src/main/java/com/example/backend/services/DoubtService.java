package com.example.backend.services;

import com.example.backend.dto.DoubtRequest;
import com.example.backend.models.Doubt;
import com.example.backend.models.User;
import com.example.backend.repositories.DoubtRepository;
import com.example.backend.repositories.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.Random;

@Service
public class DoubtService {

    @Autowired
    private DoubtRepository doubtRepository;

    @Autowired
    private UserRepository userRepository;

    public Doubt postDoubt(DoubtRequest request) {
        User student = userRepository.findById(request.getStudentId())
                .orElseThrow(() -> new RuntimeException("Student not found"));

        Doubt doubt = new Doubt();
        doubt.setTitle(request.getTitle());
        doubt.setDescription(request.getDescription());
        doubt.setCategory(request.getCategory());
        doubt.setStudent(student);
        doubt.setAnonymous(request.isAnonymous());

        // Mentor Matching Algorithm: Least Busy
        List<User> potentialMentors = userRepository.findByRoleAndDepartmentAndDomain(
                "SENIOR", student.getDepartment(), student.getDomain()
        );

        if (!potentialMentors.isEmpty()) {
            User leastBusyMentor = potentialMentors.stream()
                    .filter(User::isAvailable)
                    .min((m1, m2) -> {
                        long count1 = doubtRepository.findByAssignedMentor_Id(m1.getId()).stream()
                                .filter(d -> !"RESOLVED".equals(d.getStatus())).count();
                        long count2 = doubtRepository.findByAssignedMentor_Id(m2.getId()).stream()
                                .filter(d -> !"RESOLVED".equals(d.getStatus())).count();
                        return Long.compare(count1, count2);
                    }).orElse(potentialMentors.get(0));
            
            doubt.setAssignedMentor(leastBusyMentor);
            doubt.setStatus("ASSIGNED");
        }

        return doubtRepository.save(doubt);
    }

    public List<Doubt> getAllDoubts() {
        return doubtRepository.findAll();
    }

    public List<Doubt> getDoubtsByStudent(Long studentId) {
        return doubtRepository.findByStudent_Id(studentId);
    }

    public List<Doubt> getDoubtsForMentor(Long mentorId) {
        return doubtRepository.findByAssignedMentor_Id(mentorId);
    }
}
