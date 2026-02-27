# Data Storage Architecture

## Database Type: MongoDB (NoSQL Document Database)

Your application uses **MongoDB**, which stores data as **BSON documents** (Binary JSON). This is a document-oriented NoSQL database.

## Storage Model: Document-Based (Key-Value Pairs)

MongoDB stores data as **documents** - similar to JSON objects with key-value pairs. Each document is stored in a **collection** (similar to tables in SQL).

---

## How Data is Stored

### 1. **Document Structure (Key-Value Pairs)**

Each record is a document with key-value pairs:

```json
{
  "_id": ObjectId("699e1b85c98c85d984122754"),
  "org_id": "default",
  "posting_title": "Senior Software Engineer",
  "job_title": "Software Engineer",
  "department": "Engineering",
  "number_of_vacancies": 2,
  "industry": "Technology",
  "job_type": "full time",
  "work_mode": "Hybrid",
  "city": "San Francisco",
  "country": "USA",
  "salary_min": 120000,
  "salary_max": 180000,
  "skills": "Python,FastAPI,MongoDB,React",
  "status": "open",
  "created_at": "2024-02-26T10:30:00Z",
  "updated_at": "2024-02-26T10:30:00Z"
}
```

---

## Collections in Your Database

Your application has these collections (like tables):

### 1. **users**
Stores user account information
```json
{
  "_id": ObjectId("..."),
  "email": "user@example.com",
  "hashed_password": "...",
  "full_name": "John Doe",
  "google_id": null,
  "is_active": true,
  "is_verified": true,
  "created_at": "2024-02-26T10:00:00Z"
}
```

### 2. **organizations**
Stores company/organization data
```json
{
  "_id": ObjectId("..."),
  "name": "Tech Corp",
  "slug": "tech-corp",
  "owner_user_id": ObjectId("..."),
  "created_at": "2024-02-26T10:00:00Z"
}
```

### 3. **jobs**
Stores job postings
```json
{
  "_id": ObjectId("..."),
  "org_id": "default",
  "posting_title": "Senior Developer",
  "job_title": "Developer",
  "department": "Engineering",
  "status": "open",
  "skills": "Python,React",
  "created_at": "2024-02-26T10:00:00Z"
}
```

### 4. **candidates**
Stores candidate information
```json
{
  "_id": ObjectId("..."),
  "org_id": "default",
  "name": "Jane Smith",
  "email": "jane@example.com",
  "phone": "+1234567890",
  "gender": "Female",
  "source": "LinkedIn",
  "resume_url": "/uploads/resumes/resume.pdf",
  "resume_score": 85,
  "created_at": "2024-02-26T10:00:00Z"
}
```

### 5. **applications**
Links candidates to jobs (relationship table)
```json
{
  "_id": ObjectId("..."),
  "org_id": "default",
  "candidate_id": ObjectId("699ed870d2114133dc62aa7c"),
  "job_id": ObjectId("699e1b85c98c85d984122754"),
  "status": "applied",
  "current_stage": "Screening",
  "applied_at": "2024-02-26T10:00:00Z",
  "created_at": "2024-02-26T10:00:00Z"
}
```

### 6. **tasks**
Stores tasks/todos
```json
{
  "_id": ObjectId("..."),
  "org_id": "default",
  "title": "Review resume",
  "description": "Review candidate resume",
  "assignee_id": ObjectId("..."),
  "status": "pending",
  "due_date": "2024-02-28T10:00:00Z"
}
```

### 7. **calendar_events**
Stores interviews and meetings
```json
{
  "_id": ObjectId("..."),
  "org_id": "default",
  "title": "Interview with Jane",
  "start_datetime": "2024-02-27T14:00:00Z",
  "end_datetime": "2024-02-27T15:00:00Z",
  "attendees": ["user1@example.com", "user2@example.com"]
}
```

---

## Key Differences from Traditional Databases

### MongoDB (Your Current Setup)
- **Storage**: Documents (JSON-like objects)
- **Schema**: Flexible - each document can have different fields
- **Relationships**: Stored as ObjectId references
- **Queries**: Use MongoDB query language
- **Scalability**: Horizontal scaling (sharding)

### SQL Databases (Traditional)
- **Storage**: Tables with rows and columns
- **Schema**: Fixed - all rows must have same columns
- **Relationships**: Foreign keys with JOIN operations
- **Queries**: Use SQL language
- **Scalability**: Vertical scaling (more powerful server)

### Redis (Key-Value Store)
- **Storage**: Simple key-value pairs in memory
- **Use Case**: Caching, sessions, real-time data
- **Speed**: Extremely fast (in-memory)
- **Persistence**: Optional

---

## How Your Data Flows

1. **Frontend** (React) → Makes API request
2. **Backend** (FastAPI) → Receives request
3. **MongoDB Driver** (PyMongo) → Converts to BSON
4. **MongoDB Database** → Stores as document
5. **Indexes** → Speed up queries (like a book index)

---

## Example: How Stage Update Works

When you change a candidate's stage:

1. **Frontend sends**:
```javascript
PATCH /api/v1/jobs/699e1b85c98c85d984122754/applications/699ed870d2114133dc62aa7c/stage?stage=Screening
```

2. **Backend finds document**:
```python
application = applications_collection.find_one({
    "job_id": ObjectId("699e1b85c98c85d984122754"),
    "candidate_id": ObjectId("699ed870d2114133dc62aa7c")
})
```

3. **Backend updates document**:
```python
applications_collection.update_one(
    {"_id": application["_id"]},
    {"$set": {"current_stage": "Screening"}}
)
```

4. **MongoDB stores**:
```json
{
  "_id": ObjectId("..."),
  "job_id": ObjectId("699e1b85c98c85d984122754"),
  "candidate_id": ObjectId("699ed870d2114133dc62aa7c"),
  "current_stage": "Screening",  // ← Updated field
  "updated_at": "2024-02-26T11:00:00Z"
}
```

---

## Indexes for Performance

Your database has indexes (like a book's index) to speed up queries:

```python
# Jobs collection indexes
jobs.create_index("org_id")        # Find jobs by organization
jobs.create_index("status")        # Find jobs by status
jobs.create_index("created_at")    # Sort by creation date

# Applications collection indexes
applications.create_index("job_id")        # Find applications by job
applications.create_index("candidate_id")  # Find applications by candidate
```

---

## Summary

**Your data is stored as:**
- ✅ **Documents** (JSON-like objects with key-value pairs)
- ✅ **Collections** (groups of documents)
- ✅ **BSON format** (Binary JSON for efficiency)
- ✅ **Indexed** for fast queries

**NOT stored as:**
- ❌ Traditional SQL tables with fixed schemas
- ❌ Simple key-value pairs (like Redis)
- ❌ Graph database (like Neo4j)
- ❌ Column-family store (like Cassandra)

Your MongoDB setup gives you flexibility to add new fields without changing schemas, while maintaining good query performance through indexes.
