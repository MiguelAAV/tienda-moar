package com.example.pweb_backend.controller;

import com.example.pweb_backend.dto.AdminUserRequest;
import com.example.pweb_backend.model.User;
import com.example.pweb_backend.repository.UserRepository;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/users")
@CrossOrigin(origins = "*")
@Tag(name = "Admin Users", description = "Gestión de cuentas ADMIN por el SUPER_ADMIN")
@RequiredArgsConstructor
@PreAuthorize("hasRole('SUPER_ADMIN')")
public class AdminUserController {
    private final UserRepository userRepository;
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

    @GetMapping
    public List<User> listAdmins() {
        return userRepository.findAll().stream()
                .filter(u -> !"SUPER_ADMIN".equalsIgnoreCase(u.getRole()))
                .toList();
    }

    @PostMapping
    public ResponseEntity<?> createAdmin(@RequestBody AdminUserRequest req) {

        if (userRepository.existsByEmail(req.getEmail())) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", "El correo ya está registrado")
            );
        }

        if (req.getPassword() == null || req.getPassword().isBlank()) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", "La contraseña es obligatoria para crear un admin")
            );
        }

        String assignedRole = "CLIENTE".equalsIgnoreCase(req.getRole()) ? "CLIENTE" : "ADMIN";

        User u = new User();
        u.setNombre(req.getNombre());
        u.setApellido(req.getApellido());
        u.setEmail(req.getEmail());
        u.setTelefono(req.getTelefono());
        u.setRole(assignedRole);
        u.setEnabled(true);
        u.setPassword(encoder.encode(req.getPassword()));

        u.setRut(null);
        u.setCalle(null);
        u.setNumeroCasa(null);
        u.setNumeroDepto(null);
        u.setComuna(null);
        u.setFotoPerfilUrl(null);

        userRepository.save(u);
        return ResponseEntity.ok(u);
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateAdmin(@PathVariable Long id, @RequestBody AdminUserRequest req) {

        User u = userRepository.findById(id).orElse(null);

        if (u == null || "SUPER_ADMIN".equalsIgnoreCase(u.getRole())) {
            return ResponseEntity.notFound().build();
        }

        if (req.getNombre() == null || req.getApellido() == null) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", "Nombre y apellido son obligatorios")
            );
        }

        u.setNombre(req.getNombre());
        u.setApellido(req.getApellido());
        u.setTelefono(req.getTelefono());

        if (req.getEmail() != null && !req.getEmail().isBlank()) {

            boolean emailEnUso = userRepository.existsByEmail(req.getEmail())
                    && !req.getEmail().equalsIgnoreCase(u.getEmail());

            if (emailEnUso) {
                return ResponseEntity.badRequest().body(
                        Map.of("message", "El correo ya está registrado en otro usuario")
                );
            }

            u.setEmail(req.getEmail());
        }

        if (req.getEnabled() != null) {
            u.setEnabled(req.getEnabled());
        }

        if (req.getRole() != null && ("ADMIN".equalsIgnoreCase(req.getRole()) || "CLIENTE".equalsIgnoreCase(req.getRole()))) {
            u.setRole(req.getRole().toUpperCase());
        }

        if (req.getPassword() != null && !req.getPassword().isBlank()) {
            u.setPassword(encoder.encode(req.getPassword()));
        }

        userRepository.save(u);
        return ResponseEntity.ok(u);
    }

    @PatchMapping("/{id}/enabled")
    public ResponseEntity<?> toggleEnabled(
            @PathVariable Long id,
            @RequestBody Map<String, Boolean> body
    ) {
        User u = userRepository.findById(id).orElse(null);

        if (u == null || "SUPER_ADMIN".equalsIgnoreCase(u.getRole())) {
            return ResponseEntity.notFound().build();
        }

        Boolean enabled = body.get("enabled");
        if (enabled == null) enabled = true;

        u.setEnabled(enabled);
        userRepository.save(u);

        return ResponseEntity.ok(Map.of(
                "id", u.getId(),
                "enabled", u.getEnabled()
        ));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteAdmin(@PathVariable Long id) {
        User u = userRepository.findById(id).orElse(null);

        if (u == null || "SUPER_ADMIN".equalsIgnoreCase(u.getRole())) {
            return ResponseEntity.notFound().build();
        }

        userRepository.delete(u);

        return ResponseEntity.noContent().build();
    }

}

