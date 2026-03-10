package com.docflow.api;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class UserRecord {
  private String username;
  private String passwordHash;
  private String role;
}
