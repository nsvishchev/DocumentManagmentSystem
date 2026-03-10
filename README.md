# DocFlow — минимальная система документооборота

Небольшой, но грамотно собранный клиент‑серверный проект с JWT‑аутентификацией и аккуратным минималистичным UI.

## Стек
- Backend: Java 17+, Spring Boot, Spring Security, JWT, Lombok
- Frontend: React, Vite
- Хранение: in‑memory (без базы)

## Архитектура
- Публичный доступ только к `/api/auth/login`.
- Остальные эндпоинты защищены JWT‑токеном.
- Роли:
  - `ROLE_ADMIN` и `ROLE_MANAGER` видят все документы и могут менять статус.
  - `ROLE_USER` видит только свои документы.

## Запуск

### Backend
```bash
cd /Users/nsvishchev/DocumentManagmentSystem/backend
mvn spring-boot:run
```

### Frontend
```bash
cd /Users/nsvishchev/DocumentManagmentSystem/frontend
npm install
npm run dev
```

Откройте `http://localhost:5173`.

## Демо‑пользователи
- `admin` / `admin123` (ROLE_ADMIN)
- `manager` / `manager123` (ROLE_MANAGER)
- `user` / `user123` (ROLE_USER)

## Эндпоинты
- `POST /api/auth/login`
- `GET /api/documents`
- `POST /api/documents`
- `GET /api/documents/{id}`
- `PUT /api/documents/{id}/status`

## Примеры запросов

### Авторизация
```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'
```

### Получить документы
```bash
curl http://localhost:8080/api/documents \
  -H "Authorization: Bearer <TOKEN>"
```

### Создать документ
```bash
curl -X POST http://localhost:8080/api/documents \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN>" \
  -d '{"title":"Политика безопасности","description":"Краткое описание"}'
```

### Изменить статус (только ADMIN/MANAGER)
```bash
curl -X PUT http://localhost:8080/api/documents/1001/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN>" \
  -d '{"status":"APPROVED"}'
```

## Настройки
- JWT‑секрет и TTL находятся в `/Users/nsvishchev/DocumentManagmentSystem/backend/src/main/resources/application.yml`
- Базовый URL фронтенда можно переопределить через `VITE_API_BASE`
