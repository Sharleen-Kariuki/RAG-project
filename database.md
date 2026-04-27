# Alternative Database Structure & Design

This document outlines an alternative database schema designed using a document-oriented approach (NoSQL, like MongoDB) or a flexible relational model (like PostgreSQL with JSONB). The structure is optimized for the Retrieval-Augmented Generation (RAG) platform, focusing on user management, cultural content storage, and query interactions.

## Collections / Tables

### 1. `users`
Stores all information related to the platform's users (e.g., standard users, administrators).

- **user_id**: `String` / `UUID` (Primary Key)
- **name**: `String` - Full name of the user.
- **email**: `String` - User's email address (Unique).
- **password_hash**: `String` - Hashed password for authentication.
- **role**: `String` - Role for access control (e.g., `user`, `admin`).

### 2. `cultural_content`
Stores the knowledge base of cultural artifacts, stories, and information that the RAG model will use to answer queries.

- **content_id**: `String` / `UUID` (Primary Key)
- **category**: `String` - Topic or category (e.g., `mythology`, `history`, `art`).
- **title**: `String` - Title of the content.
- **description**: `Text` - Detailed information, article, or story.
- **media_links**: `Array of Strings` - URLs to images, audio, or video related to the content.
- **source**: `String` - Origin of the information or citation.

### 3. `chat_logs`
Records the interactions between the users and the RAG system to maintain conversation history and analyze system performance.

- **log_id**: `String` / `UUID` (Primary Key)
- **user_id**: `String` / `UUID` (Foreign Key -> `users.user_id`)
- **query**: `Text` - The question or prompt submitted by the user.
- **response**: `Text` - The generated answer provided by the system.
- **referenced_content_ids**: `Array of Strings` (Foreign Keys -> `cultural_content.content_id`) - The cultural content items retrieved to answer the query.
- **timestamp**: `DateTime` - When the interaction occurred.

## Entity-Relationship Diagram

Below is a visualization of how the components relate to one another:

- **Users** submit multiple queries, generating **Chat Logs** (1-to-many).
- **Chat Logs** reference one or multiple pieces of **Cultural Content** (many-to-many).

```mermaid
erDiagram
    USERS ||--o{ CHAT_LOGS : "submits"
    CHAT_LOGS }o--o{ CULTURAL_CONTENT : "references"
    
    USERS {
        string user_id PK
        string name
        string email
        string password_hash
        string role
    }
    
    CULTURAL_CONTENT {
        string content_id PK
        string category
        string title
        text description
        array media_links
        string source
    }
    
    CHAT_LOGS {
        string log_id PK
        string user_id FK "References users"
        text query
        text response
        array referenced_content_ids FK "References cultural_content"
        datetime timestamp
    }
```
