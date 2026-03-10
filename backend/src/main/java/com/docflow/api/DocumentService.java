package com.docflow.api;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;
import org.springframework.stereotype.Service;

@Service
public class DocumentService {
  private final Map<String, Document> documents = new ConcurrentHashMap<>();
  private final AtomicLong sequence = new AtomicLong(1000);

  public DocumentService() {
    seed();
  }

  private void seed() {
    createInternal("admin", "Регламент отдела", "Политика внутренних процессов", DocumentStatus.IN_REVIEW);
    createInternal("manager", "Договор поставки", "Черновик договора с подрядчиком", DocumentStatus.DRAFT);
    createInternal("user", "Отчет за квартал", "Финансовый отчет", DocumentStatus.APPROVED);
  }

  public List<Document> listAll() {
    return new ArrayList<>(documents.values());
  }

  public List<Document> listByOwner(String owner) {
    List<Document> result = new ArrayList<>();
    for (Document doc : documents.values()) {
      if (doc.getOwner().equals(owner)) {
        result.add(doc);
      }
    }
    return result;
  }

  public Document getById(String id) {
    return documents.get(id);
  }

  public Document create(String owner, String title, String description) {
    return createInternal(owner, title, description, DocumentStatus.DRAFT);
  }

  public Document updateStatus(String id, DocumentStatus status) {
    Document doc = documents.get(id);
    if (doc == null) {
      return null;
    }
    doc.setStatus(status);
    doc.setUpdatedAt(Instant.now());
    documents.put(id, doc);
    return doc;
  }

  private Document createInternal(String owner, String title, String description, DocumentStatus status) {
    String id = String.valueOf(sequence.incrementAndGet());
    Instant now = Instant.now();
    Document doc = Document.builder()
        .id(id)
        .title(title)
        .description(description)
        .owner(owner)
        .status(status)
        .createdAt(now)
        .updatedAt(now)
        .build();
    documents.put(id, doc);
    return doc;
  }
}
