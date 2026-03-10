package com.docflow.api;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
  private final InMemoryUserService userService;
  private final PasswordEncoder passwordEncoder;
  private final JwtService jwtService;

  public AuthController(
      InMemoryUserService userService,
      PasswordEncoder passwordEncoder,
      JwtService jwtService) {
    this.userService = userService;
    this.passwordEncoder = passwordEncoder;
    this.jwtService = jwtService;
  }

  @PostMapping("/login")
  public ResponseEntity<AuthResponse> login(@Valid @RequestBody AuthRequest request) {
    UserRecord record = userService.getRecord(request.getUsername());
    if (record == null || !passwordEncoder.matches(request.getPassword(), record.getPasswordHash())) {
      return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
    }

    String token = jwtService.generateToken(record);
    return ResponseEntity.ok(AuthResponse.builder()
        .token(token)
        .username(record.getUsername())
        .role(record.getRole())
        .build());
  }
}
