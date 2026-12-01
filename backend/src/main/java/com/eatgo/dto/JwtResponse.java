package com.eatgo.dto;

public class JwtResponse {
    private String token;
    private String type = "Bearer";
    private Long id;
    private String userId;   // actual UUID string for order creation
    private String username;
    private String email;
    private String[] roles;
    private String customerCode;

    public JwtResponse() {}

    public JwtResponse(String token, Long id, String userId, String username, String email, String[] roles) {
        this(token, id, userId, username, email, roles, null);
    }

    public JwtResponse(String token, Long id, String userId, String username, String email, String[] roles, String customerCode) {
        this.token = token;
        this.id = id;
        this.userId = userId;
        this.username = username;
        this.email = email;
        this.roles = roles;
        this.customerCode = customerCode;
    }

    public String getToken() { return token; }
    public void setToken(String token) { this.token = token; }
    public String getAccessToken() { return token; }
    public void setAccessToken(String token) { this.token = token; }
    public String getTokenType() { return type; }
    public void setTokenType(String type) { this.type = type; }
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }
    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String[] getRoles() { return roles; }
    public void setRoles(String[] roles) { this.roles = roles; }
    public String getCustomerCode() { return customerCode; }
    public void setCustomerCode(String customerCode) { this.customerCode = customerCode; }
}
