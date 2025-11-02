package ru.kata.spring.boot_security.demo.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import ru.kata.spring.boot_security.demo.model.User;
import ru.kata.spring.boot_security.demo.model.dto.UserDTO;
import ru.kata.spring.boot_security.demo.service.UserService;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin")
public class AdminRestController {

    private final UserService userService;

    @Autowired
    public AdminRestController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/users")
    public ResponseEntity<List<UserDTO>> getAllUsers() {
        try {
            List<User> users = userService.getAllUsers();
            System.out.println("=== DEBUG: Found " + users.size() + " users ===");

            List<UserDTO> userDTOs = users.stream()
                    .map(UserDTO::new)
                    .collect(Collectors.toList());

            return ResponseEntity.ok(userDTOs);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).build();
        }
    }

    // POST /api/admin/users - создание пользователя
    @PostMapping("/users")
    public ResponseEntity<?> createUser(@RequestBody UserDTO userDTO) {
        try {
            System.out.println("=== REST CONTROLLER ===");
            System.out.println("Received userDTO: " + userDTO.getEmail());
            System.out.println("Password received: " + (userDTO.getPassword() != null ? "***" : "NULL"));
            System.out.println("Roles received: " + userDTO.getRoles());

            User user = userService.createUser(userDTO);
            return ResponseEntity.ok(new UserDTO(user));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PutMapping("/users/{id}")
    public ResponseEntity<?> updateUser(@PathVariable Long id, @RequestBody UserDTO userDTO) {
        try {
            System.out.println("=== UPDATE USER REQUEST ===");
            System.out.println("ID: " + id);
            System.out.println("Email: " + userDTO.getEmail());
            System.out.println("Password: " + (userDTO.getPassword() != null ? "***" : "null"));
            System.out.println("Roles: " + userDTO.getRoles());

            User updatedUser = userService.updateUser(id, userDTO);
            return ResponseEntity.ok(new UserDTO(updatedUser));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().body("Error: " + e.getMessage());
        }
    }

    // DELETE /api/admin/users/{id} - удаление пользователя
    @DeleteMapping("/users/{id}")
    public ResponseEntity<?> deleteUser(@PathVariable Long id) {
        try {
            userService.deleteUser(id);
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // Вспомогательные методы
    private User convertToUser(UserDTO userDTO) {
        User user = new User();
        updateUserFromDTO(user, userDTO);
        return user;
    }

    private void updateUserFromDTO(User user, UserDTO userDTO) {
        user.setEmail(userDTO.getEmail());
        user.setName(userDTO.getFirstName());
        user.setSurname(userDTO.getLastName());
        user.setAge(userDTO.getAge());

        // ДОБАВЬТЕ ОБРАБОТКУ ПАРОЛЯ
        if (userDTO.getPassword() != null && !userDTO.getPassword().trim().isEmpty()) {
            // Нужен PasswordEncoder для кодирования пароля
            user.setPassword(userDTO.getPassword()); // ВРЕМЕННО - без кодирования
            System.out.println("Password updated for user: " + user.getEmail());
        }

        // ДОБАВЬТЕ ОБРАБОТКУ РОЛЕЙ
        if (userDTO.getRoles() != null && !userDTO.getRoles().isEmpty()) {
            // Нужен доступ к RoleDao или RoleService для получения ролей
            System.out.println("Roles to update: " + userDTO.getRoles());
            // user.setRoles(roles); // Раскомментируйте когда добавите логику ролей
        }
    }

    @GetMapping("/users/{id}")
    public ResponseEntity<UserDTO> getUserById(@PathVariable Long id) {
        try {
            User user = userService.getUserById(id);
            UserDTO userDTO = new UserDTO(user);
            return ResponseEntity.ok(userDTO);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.notFound().build();
        }
    }
}