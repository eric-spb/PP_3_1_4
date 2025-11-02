package ru.kata.spring.boot_security.demo.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import ru.kata.spring.boot_security.demo.dao.UserDao;
import ru.kata.spring.boot_security.demo.dao.RoleDao;
import ru.kata.spring.boot_security.demo.model.User;
import ru.kata.spring.boot_security.demo.model.Role;
import ru.kata.spring.boot_security.demo.model.dto.UserDTO;

import java.util.List;
import java.util.Set;
import java.util.Objects;
import java.util.stream.Collectors;

@Transactional
@Service
public class UserService {

    private final UserDao userDao;
    private final RoleDao roleDao;
    private final PasswordEncoder passwordEncoder;

    @Autowired
    public UserService(UserDao userDao, RoleDao roleDao, PasswordEncoder passwordEncoder) {
        this.userDao = userDao;
        this.roleDao = roleDao;
        this.passwordEncoder = passwordEncoder;
    }

    public User createUser(UserDTO userDTO) {
        System.out.println("=== CREATE USER DEBUG ===");
        System.out.println("UserDTO password: " + (userDTO.getPassword() != null ? "***" : "NULL"));
        System.out.println("UserDTO email: " + userDTO.getEmail());
        System.out.println("UserDTO firstName: " + userDTO.getFirstName());
        System.out.println("UserDTO roles: " + userDTO.getRoles());

        User user = new User();
        user.setEmail(userDTO.getEmail());
        user.setName(userDTO.getFirstName());
        user.setSurname(userDTO.getLastName());
        user.setAge(userDTO.getAge());

        // Проверка пароля перед кодированием
        if (userDTO.getPassword() == null || userDTO.getPassword().trim().isEmpty()) {
            throw new IllegalArgumentException("Password cannot be null or empty");
        }

        String encodedPassword = passwordEncoder.encode(userDTO.getPassword());
        System.out.println("Encoded password: " + encodedPassword);
        user.setPassword(encodedPassword);

        // Обработка ролей
        Set<Role> roles = userDTO.getRoles().stream()
                .map(roleName -> roleDao.findByName(roleName))
                .filter(Objects::nonNull)
                .collect(Collectors.toSet());
        user.setRoles(roles);

        System.out.println("User before save: " + user.getEmail() + ", password set: " + (user.getPassword() != null));

        return userDao.save(user);
    }

    public User updateUser(Long id, UserDTO userDTO) {
        User user = userDao.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));

        user.setEmail(userDTO.getEmail());
        user.setName(userDTO.getFirstName());
        user.setSurname(userDTO.getLastName());
        user.setAge(userDTO.getAge());

        // Обновляем пароль
        if (userDTO.getPassword() != null && !userDTO.getPassword().trim().isEmpty()) {
            user.setPassword(passwordEncoder.encode(userDTO.getPassword()));
        }

        // Обновляем роли
        Set<Role> roles = userDTO.getRoles().stream()
                .map(roleName -> roleDao.findByName(roleName))
                .filter(Objects::nonNull)
                .collect(Collectors.toSet());
        user.setRoles(roles);

        return userDao.save(user);
    }

    public void deleteUser(Long id) {
        userDao.delete(id);
    }

    public List<User> getAllUsers() {
        return userDao.findAll();
    }

    public User getUserById(Long id) {
        return userDao.findById(id)
                .orElseThrow(() -> new UsernameNotFoundException("User not found with id: " + id));
    }

    public User saveUser(User user) {
        return userDao.save(user);
    }

    public List<Role> getAllRoles() {
        return roleDao.findAll();
    }

    public User findByEmail(String email) {
        return userDao.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("User not found with email: " + email));
    }
}