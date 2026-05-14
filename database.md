# Capsule: Database Structure & Design

This document outlines the schema design utilizing a hybrid data approach. The current production configuration for the Retrieval-Augmented Generation (RAG) platform relies on standard relational arrays via Supabase (PostgreSQL) combined with highly structured NoSQL-style JSON flat-files indexed into AI Vector models.

## Collections / Collections

### 1. `users` (Relational SQL)
Manages the application's authenticated identity ledger, routing, and access control. 
- **id**: `UUID` (Primary Key) 
- **email**: `String` - User's email address (Unique identifier for authentication).
- **password_hash**: `String` - Hashed secure credentials.
- **first_name**: `String` - Physical ident (derived during signup).
- **last_name**: `String` - Physical ident (derived during signup).
- **created_at**: `DateTime` - Registration timestamp.

### 2. `chats` (Relational SQL with JSONB support)
Records real-time conversations occurring between humans and the Generative AI so users can restore contexts.
- **id**: `UUID` (Primary Key)
- **user_id**: `UUID` (Foreign Key -> `users.id`)
- **title**: `String` - Auto-generated context description.
- **messages**: `JSONB Array` - Contains sequential nested arrays detailing `sender` ("user" or "bot") and `text`.
- **created_at**: `DateTime`

### 3. `cultural_content` (NoSQL / Flat File -> knowledge.json)
The persistent core of the RAG platform. Stores the cultural knowledge artifacts before they are shredded and mapped into the FAISS memory vectors.
- **id**: `String` / `UUID` (Primary Key)
- **tribe**: `String` - High-level cultural group classification (e.g., "Kikuyu", "Maasai").
- **category**: `String` - Content taxonomy sorting (e.g., "mythology", "history").
- **content**: `Text` - The deep, factual paragraph block the AI uses as its context matrix.

### 4. `reports` (NoSQL / Flat File -> reports.json)
Holds flagged AI generated messages actively waiting for an Administrator review protocol.
- **id**: `String` / `UUID` (Primary Key)
- **user_id**: `String` / `UUID` - Identifier of the user reporting it (or "guest").
- **reason**: `String` - Broad severity class ("inaccurate", "offensive", "inappropriate").
- **details**: `Text` - Written contextual complaints from the user.
- **message**: `Text` - A snapshot copy of the exact AI output being reported.
- **status**: `String` - Either "pending" or "resolved".
- **created_at**: `DateTime` 

---

## Entity-Relationship Diagram

Below is a detailed visualization mapping the distinct environments: The SQL Domain handles sequential history and identity matrices, while the backend File System handles cultural data streams.

```mermaid
erDiagram
    USERS ||--o{ CHATS : "initiates"
    USERS ||--o{ REPORTS : "submits"
    CHATS }o--o{ CULTURAL_CONTENT : "references (via AI RAG mapping)"
    
    USERS {
        uuid id PK
        string email
        string first_name
        string last_name
        datetime created_at
    }
    
    CHATS {
        uuid id PK
        uuid user_id FK "References USERS"
        string title
        jsonb messages
        datetime created_at
    }

    CULTURAL_CONTENT {
        string id PK
        string tribe
        string category
        text content
    }
    
    REPORTS {
        string id PK
        string user_id FK "Tracks reporter (Optional)"
        string reason
        text details
        text message
        string status
        datetime created_at
    }
```
