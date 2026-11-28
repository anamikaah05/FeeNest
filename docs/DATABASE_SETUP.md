FeeNest — Database Setup Guide
================================

## 1. Create PostgreSQL Database

Connect to PostgreSQL as superuser and run:

```sql
-- Create dedicated user
CREATE USER feenest_user WITH PASSWORD 'feenest_pass';

-- Create database
CREATE DATABASE feenest_db OWNER feenest_user;

-- Grant privileges
GRANT ALL PRIVILEGES ON DATABASE feenest_db TO feenest_user;
```

## 2. Database Schema Overview

### Tables Created by Alembic Migrations

| Table | Description | Org-scoped? |
|-------|-------------|-------------|
| organizations | Schools, colleges, institutes | No (platform level) |
| branches | Sub-locations within an org | Yes |
| users | All system users (all roles) | Nullable (platform admins have NULL) |
| members | Students / payers | Yes |
| groups | Classes, batches, cohorts | Yes |
| group_members | Member ↔ Group many-to-many | Yes (via group) |
| audit_logs | Immutable action trail | Nullable |

### Module 2 tables (coming next):
- fee_types, fee_assignments, fee_installments, discounts

### Module 3 tables (coming last):
- payments, payment_allocations, refunds, receipts, notifications

## 3. Run Migrations

```bash
cd backend
alembic upgrade head
```

## 4. Seed Initial Platform Admin

After migrations:
```bash
python -m app.scripts.seed
```

This creates:
- Platform Admin: admin@feenest.com / FeeNest@2024!

## 5. ER Diagram (Module 1)

```
Organization ──┬── Branch ──── Member
               │                 │
               └── User          └── GroupMember ──── Group
                                                        │
                                               (org-scoped)

AuditLog (references any entity)
```

## 6. Data Isolation Strategy

Every query on org-scoped tables MUST include:
```python
# In every repository/service function:
query = select(Member).where(
    Member.organization_id == current_user.organization_id
)
```

This is enforced at the application layer. The API dependencies 
(`get_org_id`) extract organization_id from the JWT token — not 
from user input — making it tamper-proof.
