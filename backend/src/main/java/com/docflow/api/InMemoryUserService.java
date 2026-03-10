package com.docflow.api;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import lombok.Getter;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class InMemoryUserService implements UserDetailsService {
  private final Map<String, UserRecord> users = new ConcurrentHashMap<>();

  @Getter
  private final PasswordEncoder passwordEncoder;

  public InMemoryUserService(PasswordEncoder passwordEncoder) {
    this.passwordEncoder = passwordEncoder;
    seedUsers();
  }

  private void seedUsers() {
    register("admin", "admin123", "ROLE_ADMIN");
    register("manager", "manager123", "ROLE_MANAGER");
    register("user", "user123", "ROLE_USER");
  }

  public void register(String username, String rawPassword, String role) {
    users.put(username,
        UserRecord.builder()
            .username(username)
            .passwordHash(passwordEncoder.encode(rawPassword))
            .role(role)
            .build());
  }

  public UserRecord getRecord(String username) {
    return users.get(username);
  }

  @Override
  public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
    UserRecord record = users.get(username);
    if (record == null) {
      throw new UsernameNotFoundException("User not found");
    }
    return new User(
        record.getUsername(),
        record.getPasswordHash(),
        true,
        true,
        true,
        true,
        java.util.List.of(new SimpleGrantedAuthority(record.getRole())));
  }
}
