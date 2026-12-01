package com.eatgo.service;

import com.eatgo.dto.LoginRequest;
import com.eatgo.dto.RegisterRequest;
import com.eatgo.dto.JwtResponse;
import com.eatgo.entity.Role;
import com.eatgo.entity.User;
import com.eatgo.repository.RoleRepository;
import com.eatgo.repository.UserRepository;
import com.eatgo.security.JwtUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import java.util.HashSet;
import java.util.Optional;
import java.util.Set;

@Service
public class AuthService {

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private PasswordEncoder encoder;

    @Autowired
    private JwtUtils jwtUtils;

    public JwtResponse registerUser(RegisterRequest signUpRequest) {
        String username = signUpRequest.getUsername() != null ? signUpRequest.getUsername().trim() : "";
        String email = signUpRequest.getEmail() != null ? signUpRequest.getEmail().trim() : "";
        String password = signUpRequest.getPassword() != null ? signUpRequest.getPassword().trim() : "";

        // Check if username or email already exists
        if (userRepository.findByUsernameIgnoreCase(username).isPresent()) {
            throw new RuntimeException("Error: Username is already taken!");
        }
        if (userRepository.findByEmailIgnoreCase(email).isPresent()) {
            throw new RuntimeException("Error: Email is already in use!");
        }
        // Create new user account
        User user = new User();
        user.setUsername(username);
        user.setEmail(email);
        user.setPassword(encoder.encode(password));

        // Generate guaranteed-unique permanent customer code
        long customerSeq = 1001 + userRepository.count();
        String customerCode = "CUST-" + customerSeq;
        while (userRepository.findByCustomerCode(customerCode).isPresent()) {
            customerSeq++;
            customerCode = "CUST-" + customerSeq;
        }
        user.setCustomerCode(customerCode);

        // Assign CUSTOMER role by default (auto-create if missing)
        Role userRole = roleRepository.findByName("CUSTOMER")
                .orElseGet(() -> {
                    Role r = new Role();
                    r.setName("CUSTOMER");
                    return roleRepository.save(r);
                });
        Set<Role> roles = new HashSet<>();
        roles.add(userRole);
        user.setRoles(roles);
        User savedUser = userRepository.save(user);

        // Build response
        return new JwtResponse(null, savedUser.getId().hashCode() & 0xffffffffL,
                savedUser.getId().toString(), savedUser.getUsername(), savedUser.getEmail(), new String[]{"CUSTOMER"}, savedUser.getCustomerCode());
    }

    public JwtResponse authenticateUser(LoginRequest loginRequest) {
        String rawUsername = loginRequest.getUsername() != null ? loginRequest.getUsername().trim() : "";
        String rawPassword = loginRequest.getPassword() != null ? loginRequest.getPassword().trim() : "";

        // Case-insensitive lookup to find the canonical username stored in DB
        User user = userRepository.findByUsernameIgnoreCase(rawUsername)
                .or(() -> userRepository.findByEmailIgnoreCase(rawUsername))
                .orElseThrow(() -> new RuntimeException("Invalid username or password"));

        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(user.getUsername(), rawPassword));
        SecurityContextHolder.getContext().setAuthentication(authentication);
        String jwt = jwtUtils.generateJwtToken(authentication);
        com.eatgo.security.UserDetailsImpl userDetails = (com.eatgo.security.UserDetailsImpl) authentication.getPrincipal();
        Set<String> roles = userDetails.getAuthorities().stream()
                .map(auth -> auth.getAuthority())
                .collect(java.util.stream.Collectors.toSet());
        return new JwtResponse(jwt, user.getId().hashCode() & 0xffffffffL,
                user.getId().toString(), user.getUsername(), user.getEmail(), roles.toArray(new String[0]), user.getCustomerCode());
    }
}
