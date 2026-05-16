package com.example.backend.services;

import com.example.backend.models.*;
import com.example.backend.models.Module;
import com.example.backend.repositories.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class ClassroomService {

    @Autowired
    private ClassroomRepository classroomRepository;

    @Autowired
    private ModuleRepository moduleRepository;

    @Autowired
    private MaterialRepository materialRepository;

    @Autowired
    private EnrollmentRepository enrollmentRepository;

    @Autowired
    private ClassroomDiscussionRepository discussionRepository;

    @Autowired
    private UserRepository userRepository;

    public Classroom createClassroom(Classroom classroom, Long seniorId) {
        User senior = userRepository.findById(seniorId).orElseThrow(() -> new RuntimeException("User not found"));
        if (!"SENIOR".equalsIgnoreCase(senior.getRole())) {
            throw new RuntimeException("Only seniors can create classrooms");
        }
        classroom.setCreatedBy(senior);
        return classroomRepository.save(classroom);
    }

    public List<Classroom> getAllClassrooms(String department, String domain) {
        if (department != null && domain != null) {
            return classroomRepository.findByDepartmentAndDomainOrderByAverageRatingDesc(department, domain);
        } else if (department != null) {
            return classroomRepository.findByDepartmentOrderByAverageRatingDesc(department);
        } else if (domain != null) {
            return classroomRepository.findByDomainOrderByAverageRatingDesc(domain);
        }
        return classroomRepository.findAllByOrderByAverageRatingDesc();
    }

    public Classroom getClassroomById(Long id) {
        return classroomRepository.findById(id).orElseThrow(() -> new RuntimeException("Classroom not found"));
    }

    public Enrollment enrollUser(Long classroomId, Long userId) {
        Classroom classroom = getClassroomById(classroomId);
        User user = userRepository.findById(userId).orElseThrow(() -> new RuntimeException("User not found"));
        
        if (enrollmentRepository.existsByClassroomAndUser(classroom, user)) {
            throw new RuntimeException("User already enrolled");
        }

        Enrollment enrollment = new Enrollment(classroom, user);
        return enrollmentRepository.save(enrollment);
    }

    public boolean isEnrolled(Long classroomId, Long userId) {
        Classroom classroom = getClassroomById(classroomId);
        User user = userRepository.findById(userId).orElseThrow(() -> new RuntimeException("User not found"));
        return enrollmentRepository.existsByClassroomAndUser(classroom, user);
    }

    public Module addModule(Long classroomId, Module module) {
        Classroom classroom = getClassroomById(classroomId);
        module.setClassroom(classroom);
        return moduleRepository.save(module);
    }

    public List<Module> getModules(Long classroomId) {
        Classroom classroom = getClassroomById(classroomId);
        return moduleRepository.findByClassroomOrderByOrderIndexAsc(classroom);
    }

    public Material addMaterial(Long moduleId, Material material) {
        Module module = moduleRepository.findById(moduleId).orElseThrow(() -> new RuntimeException("Module not found"));
        material.setModule(module);
        return materialRepository.save(material);
    }

    public List<Material> getMaterials(Long moduleId) {
        Module module = moduleRepository.findById(moduleId).orElseThrow(() -> new RuntimeException("Module not found"));
        return materialRepository.findByModule(module);
    }

    public ClassroomDiscussion addDiscussion(Long classroomId, Long userId, String message) {
        Classroom classroom = getClassroomById(classroomId);
        User user = userRepository.findById(userId).orElseThrow(() -> new RuntimeException("User not found"));
        ClassroomDiscussion discussion = new ClassroomDiscussion(classroom, user, message);
        return discussionRepository.save(discussion);
    }

    public List<ClassroomDiscussion> getDiscussions(Long classroomId) {
        Classroom classroom = getClassroomById(classroomId);
        return discussionRepository.findByClassroomOrderByCreatedAtAsc(classroom);
    }

    public Long getEnrollmentCount(Long classroomId) {
        Classroom classroom = getClassroomById(classroomId);
        return enrollmentRepository.countByClassroom(classroom);
    }

    public Long getMaterialCount(Long classroomId) {
        List<Module> modules = getModules(classroomId);
        long count = 0;
        for (Module m : modules) {
            count += materialRepository.findByModule(m).size();
        }
        return count;
    }
}
