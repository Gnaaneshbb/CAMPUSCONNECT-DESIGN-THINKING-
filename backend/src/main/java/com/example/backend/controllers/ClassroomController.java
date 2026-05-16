package com.example.backend.controllers;

import com.example.backend.models.*;
import com.example.backend.models.Module;
import com.example.backend.services.ClassroomService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/classrooms")
public class ClassroomController {

    @Autowired
    private ClassroomService classroomService;

    @PostMapping("/create")
    public ResponseEntity<?> createClassroom(@RequestBody Classroom classroom, @RequestParam Long seniorId) {
        try {
            return ResponseEntity.ok(classroomService.createClassroom(classroom, seniorId));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> getAllClassrooms(
            @RequestParam(required = false) String department,
            @RequestParam(required = false) String domain) {
        List<Classroom> classrooms = classroomService.getAllClassrooms(department, domain);
        List<Map<String, Object>> response = classrooms.stream().map(c -> {
            Map<String, Object> map = new HashMap<>();
            map.put("id", c.getId());
            map.put("title", c.getTitle());
            map.put("description", c.getDescription());
            map.put("department", c.getDepartment());
            map.put("domain", c.getDomain());
            map.put("coverImage", c.getCoverImage());
            map.put("createdBy", c.getCreatedBy().getName());
            map.put("enrolledCount", classroomService.getEnrollmentCount(c.getId()));
            map.put("materialCount", classroomService.getMaterialCount(c.getId()));
            map.put("averageRating", c.getAverageRating());
            map.put("ratingCount", c.getRatingCount());
            return map;
        }).collect(Collectors.toList());
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getClassroom(@PathVariable Long id, @RequestParam Long userId) {
        try {
            Classroom classroom = classroomService.getClassroomById(id);
            boolean isEnrolled = classroomService.isEnrolled(id, userId);
            boolean isCreator = classroom.getCreatedBy().getId().equals(userId);

            Map<String, Object> response = new HashMap<>();
            response.put("classroom", classroom);
            response.put("isEnrolled", isEnrolled);
            response.put("isCreator", isCreator);

            if (isEnrolled || isCreator) {
                List<Module> modules = classroomService.getModules(id);
                List<Map<String, Object>> modulesWithMaterials = modules.stream().map(m -> {
                    Map<String, Object> mData = new HashMap<>();
                    mData.put("id", m.getId());
                    mData.put("name", m.getName());
                    mData.put("materials", classroomService.getMaterials(m.getId()));
                    return mData;
                }).collect(Collectors.toList());
                response.put("modules", modulesWithMaterials);
            }

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PostMapping("/{id}/join")
    public ResponseEntity<?> joinClassroom(@PathVariable Long id, @RequestParam Long userId) {
        try {
            return ResponseEntity.ok(classroomService.enrollUser(id, userId));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PostMapping("/{id}/modules")
    public ResponseEntity<?> addModule(@PathVariable Long id, @RequestBody Module module) {
        try {
            return ResponseEntity.ok(classroomService.addModule(id, module));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PostMapping("/modules/{moduleId}/materials")
    public ResponseEntity<?> addMaterial(@PathVariable Long moduleId, @RequestBody Material material) {
        try {
            return ResponseEntity.ok(classroomService.addMaterial(moduleId, material));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PostMapping("/{id}/discussions")
    public ResponseEntity<?> addDiscussion(@PathVariable Long id, @RequestParam Long userId, @RequestBody Map<String, String> body) {
        try {
            return ResponseEntity.ok(classroomService.addDiscussion(id, userId, body.get("message")));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/{id}/discussions")
    public ResponseEntity<?> getDiscussions(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(classroomService.getDiscussions(id));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}
