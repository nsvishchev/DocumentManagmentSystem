package com.docflow.api;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class DocumentStatusRequest {
  @NotNull
  private DocumentStatus status;
}
