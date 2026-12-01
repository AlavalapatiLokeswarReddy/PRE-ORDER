package com.eatgo.security;

import com.eatgo.entity.Role;
import com.eatgo.entity.User;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import java.util.Collection;
import java.util.List;
import java.util.stream.Collectors;

public class UserDetailsImpl implements UserDetails {
    private final User user;

    public UserDetailsImpl(User user) {
        this.user = user;
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return user.getRoles().stream()
                .flatMap(role -> {
                    String name = role.getName();
                    String roleName = name.startsWith("ROLE_") ? name : "ROLE_" + name;
                    return java.util.stream.Stream.of(
                            new SimpleGrantedAuthority(name),
                            new SimpleGrantedAuthority(roleName)
                    );
                })
                .collect(Collectors.toList());
    }

    @Override
    public String getPassword() {
        return user.getPassword();
    }

    @Override
    public String getUsername() {
        return user.getUsername();
    }

    @Override
    public boolean isAccountNonExpired() { return true; }
    @Override
    public boolean isAccountNonLocked() { return true; }
    @Override
    public boolean isCredentialsNonExpired() { return true; }
    @Override
    public boolean isEnabled() { return true; }

    public Long getId() {
        return user.getId() != null ? user.getId().hashCode() & 0xffffffffL : null;
    }
}
