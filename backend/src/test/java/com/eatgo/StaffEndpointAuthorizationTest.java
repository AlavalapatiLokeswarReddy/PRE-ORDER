package com.eatgo;

import com.eatgo.dto.JwtResponse;
import com.eatgo.dto.LoginRequest;
import com.eatgo.entity.Role;
import com.eatgo.entity.User;
import com.eatgo.repository.RoleRepository;
import com.eatgo.repository.UserRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.util.Set;
import java.util.UUID;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class StaffEndpointAuthorizationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    private String loginWithRole(String roleName) throws Exception {
        Role role = roleRepository.findByName(roleName).orElseGet(() -> {
            Role r = new Role();
            r.setName(roleName);
            return roleRepository.save(r);
        });

        String username = roleName.toLowerCase() + "_" + UUID.randomUUID().toString().substring(0, 8);
        User user = new User();
        user.setUsername(username);
        user.setEmail(username + "@example.com");
        user.setPassword(passwordEncoder.encode("password123"));
        user.setRoles(Set.of(role));
        userRepository.save(user);

        LoginRequest login = new LoginRequest();
        login.setUsername(username);
        login.setPassword("password123");

        MvcResult result = mockMvc.perform(post("/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(login)))
                .andExpect(status().isOk())
                .andReturn();

        JwtResponse jwtResponse = objectMapper.readValue(result.getResponse().getContentAsString(), JwtResponse.class);
        return jwtResponse.getToken();
    }

    @Test
    void studentCannotAccessStaffKitchenEndpoints() throws Exception {
        String studentJwt = loginWithRole("CUSTOMER");
        UUID someId = UUID.randomUUID();

        mockMvc.perform(get("/api/orders/restaurant/" + someId)
                        .header("Authorization", "Bearer " + studentJwt))
                .andExpect(status().isForbidden());

        mockMvc.perform(post("/api/orders/" + someId + "/accept")
                        .header("Authorization", "Bearer " + studentJwt))
                .andExpect(status().isForbidden());

        mockMvc.perform(post("/api/orders/" + someId + "/start-prep")
                        .header("Authorization", "Bearer " + studentJwt))
                .andExpect(status().isForbidden());

        mockMvc.perform(post("/api/orders/" + someId + "/ready")
                        .header("Authorization", "Bearer " + studentJwt))
                .andExpect(status().isForbidden());
    }

    @Test
    void studentCannotReadAnotherCustomersOrderList() throws Exception {
        String studentJwt = loginWithRole("CUSTOMER");

        mockMvc.perform(get("/api/orders/customer/" + UUID.randomUUID())
                        .header("Authorization", "Bearer " + studentJwt))
                .andExpect(status().isForbidden());
    }

    @Test
    void staffCannotAccessCustomerOnlyOrderActions() throws Exception {
        String staffJwt = loginWithRole("RESTAURANT");
        UUID someId = UUID.randomUUID();

        mockMvc.perform(post("/api/orders")
                        .header("Authorization", "Bearer " + staffJwt)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"customerId\":\"" + someId + "\",\"restaurantId\":\"" + someId + "\"}"))
                .andExpect(status().isForbidden());

        mockMvc.perform(post("/api/orders/" + someId + "/pay")
                        .header("Authorization", "Bearer " + staffJwt))
                .andExpect(status().isForbidden());
    }

    @Test
    void unauthenticatedRequestsAreRejected() throws Exception {
        UUID someId = UUID.randomUUID();

        mockMvc.perform(get("/api/orders/restaurant/" + someId))
                .andExpect(status().is4xxClientError());

        mockMvc.perform(get("/api/orders/customer/" + someId))
                .andExpect(status().is4xxClientError());
    }
}
