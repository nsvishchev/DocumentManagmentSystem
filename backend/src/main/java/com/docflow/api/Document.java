package com.docflow.api;

import java.time.Instant;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class Document {
  private String id;
  private String title;
  private String description;
  private String owner;
  private DocumentStatus status;
  private Instant createdAt;
  private Instant updatedAt;
}
