package com.docflow.api;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class DocumentRequest {
  @NotBlank
  private String title;
  private String description;
}
