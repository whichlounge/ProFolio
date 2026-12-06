Final ERD image: `docs/erd.png` (generated from `docs/erd.dot` with Graphviz: `dot -Tpng docs/erd.dot -o docs/erd.png`). Mermaid version below.

```mermaid
erDiagram
  USER ||--o{ RESUME : owns
  RESUME }o--o{ TAG : tagged
  USER ||--o{ SHORTLIST : "recruiter shortlists"
  RESUME ||--o{ SHORTLIST : "is shortlisted"
  RESUME }o--|| TEMPLATE : "uses (slug)"
  USER { ObjectId id PK
    string name
    string email UK
    string passwordHash "nullable, bcrypt"
    Role role "USER | RECRUITER | ADMIN" }
  RESUME { ObjectId id PK
    ObjectId userId FK
    string fullName
    string jobTitle
    string templateId
    boolean isPublic
    string[] skills
    ObjectId[] tagIds FK }
  TAG { ObjectId id PK
    string name UK
    ObjectId[] resumeIds FK }
  SHORTLIST { ObjectId id PK
    ObjectId recruiterId FK
    ObjectId resumeId FK
    string note }
  TEMPLATE { ObjectId id PK
    string slug UK
    string name }
  CONTACTMESSAGE { ObjectId id PK
    string email
    string message }
```
