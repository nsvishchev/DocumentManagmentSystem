package com.docflow.api;

import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/documents")
public class DocumentController {
  private final DocumentService documentService;

  public DocumentController(DocumentService documentService) {
    this.documentService = documentService;
  }

  @GetMapping
  public List<Document> list() {
    String username = currentUsername();
    if (hasRole("ROLE_ADMIN") || hasRole("ROLE_MANAGER")) {
      return documentService.listAll();
    }
    return documentService.listByOwner(username);
  }

  @GetMapping("/{id}")
  public ResponseEntity<Document> get(@PathVariable String id) {
    Document doc = documentService.getById(id);
    if (doc == null) {
      return ResponseEntity.notFound().build();
    }
    if (!hasRole("ROLE_ADMIN") && !hasRole("ROLE_MANAGER") && !doc.getOwner().equals(currentUsername())) {
      return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
    }
    return ResponseEntity.ok(doc);
  }

  @PostMapping
  public ResponseEntity<Document> create(@Valid @RequestBody DocumentRequest request) {
    Document doc = documentService.create(currentUsername(), request.getTitle(), request.getDescription());
    return ResponseEntity.status(HttpStatus.CREATED).body(doc);
  }

  @PutMapping("/{id}/status")
  public ResponseEntity<Document> updateStatus(
      @PathVariable String id,
      @Valid @RequestBody DocumentStatusRequest request) {
    if (!hasRole("ROLE_ADMIN") && !hasRole("ROLE_MANAGER")) {
      return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
    }
    Document doc = documentService.updateStatus(id, request.getStatus());
    if (doc == null) {
      return ResponseEntity.notFound().build();
    }
    return ResponseEntity.ok(doc);
  }

  private boolean hasRole(String role) {
    Authentication auth = SecurityContextHolder.getContext().getAuthentication();
    if (auth == null) {
      return false;
    }
    return auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals(role));
  }

  private String currentUsername() {
    Authentication auth = SecurityContextHolder.getContext().getAuthentication();
    return auth != null ? auth.getName() : "anonymous";
  }
}
