## FeeNest — Developer Guide & Conventions

### Beginner-Friendly Code Rules

---

## 1. Project Architecture (How It All Connects)

```
Browser (React)
     │
     │  HTTP requests (Axios)
     ▼
FastAPI (Python)
     │
     │  SQL queries (SQLAlchemy)
     ▼
PostgreSQL (Database)
```

Every user action on the screen → API call → database change.

---

## 2. Backend Conventions

### File Naming
- Models: `app/models/member.py` → class `Member`
- Schemas: `app/schemas/member.py` → classes `MemberCreate`, `MemberUpdate`, `MemberResponse`
- Routers: `app/routers/members.py` → router with `/members` prefix
- Always plural file names for routers, singular for models

### How to Add a New Feature (Example: Add a new API endpoint)
1. Add the SQLAlchemy model in `app/models/`
2. Add Pydantic schemas in `app/schemas/`
3. Add the router endpoints in `app/routers/`
4. Register the router in `app/main.py`
5. Create Alembic migration: `alembic revision --autogenerate -m "add_xxx_table"`
6. Run migration: `alembic upgrade head`

### Database Query Pattern
```python
# ALWAYS filter by organization_id for org-scoped data
async def get_members(db: AsyncSession, org_id: UUID):
    result = await db.execute(
        select(Member)
        .where(Member.organization_id == org_id)
        .where(Member.is_active == True)
        .order_by(Member.full_name)
    )
    return result.scalars().all()
```

### Response Pattern
```python
# Success responses
return MemberResponse.model_validate(member)  # single item
return {"items": members, "total": count, "page": page}  # list

# Error responses (FastAPI raises automatically)
raise HTTPException(status_code=404, detail="Member not found")
raise HTTPException(status_code=403, detail="Not authorized")
```

### Authentication Flow
1. User POSTs email+password to `/api/v1/auth/login`
2. Backend verifies password, returns JWT access token + refresh token
3. Frontend stores tokens, includes `Authorization: Bearer <token>` in every request
4. Backend `get_current_user` dependency decodes token on every protected endpoint
5. `organization_id` is read FROM the token (tamper-proof) — never from request body

---

## 3. Frontend Conventions

### File Naming
- Pages: `PascalCase` (e.g., `MemberListPage.jsx`)
- Components: `PascalCase` (e.g., `Button.jsx`)
- Hooks: `camelCase` starting with `use` (e.g., `useAuth.js`)
- Services: `camelCase` ending in `Service` (e.g., `memberService.js`)

### How to Add a New Page
1. Create the page file in `src/pages/<role>/`
2. Add a route in `src/App.jsx` inside the correct `ProtectedRoute`
3. Add the nav link in `src/components/layout/Sidebar.jsx`
4. Create a service function in `src/services/` for API calls

### Component Usage Pattern
```jsx
// Always use the shared UI components
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Table from '@/components/ui/Table';
import Badge from '@/components/ui/Badge';

// Always use react-hook-form for forms
const { register, handleSubmit, formState: { errors } } = useForm({
  resolver: zodResolver(mySchema)
});
```

### API Call Pattern
```js
// In a service file (e.g., memberService.js)
import api from '@/utils/api';

export const getMembers = (params) => api.get('/members', { params });
export const createMember = (data) => api.post('/members', data);
export const updateMember = (id, data) => api.put(`/members/${id}`, data);

// In a component
const [members, setMembers] = useState([]);
const [loading, setLoading] = useState(false);

useEffect(() => {
  const fetchMembers = async () => {
    setLoading(true);
    try {
      const { data } = await getMembers();
      setMembers(data.items);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };
  fetchMembers();
}, []);
```

---

## 4. Git Workflow for 3-Person Team

### Branch Strategy
```
main          ← Only merge tested, working code here
dev           ← Merge all features here first
feature/M1-auth        ← Dev 1: authentication
feature/M1-orgs        ← Dev 1: organization management
feature/M1-members     ← Dev 2: member management
feature/M1-groups      ← Dev 2: group management
```

### Daily Workflow
```bash
# Start of day: sync with dev
git checkout dev
git pull origin dev

# Create your feature branch
git checkout -b feature/M1-members

# ... write code ...

# Commit often with meaningful messages
git add .
git commit -m "feat: add member list endpoint with org filtering"
git commit -m "fix: resolve duplicate member creation bug"

# Push and create Pull Request to dev
git push origin feature/M1-members
# → Create PR on GitHub → teammate reviews → merge to dev
```

### Commit Message Format
```
feat: add new feature
fix: bug fix
docs: documentation change
refactor: code restructure (no behavior change)
test: add or fix tests
chore: build/tooling changes
```

---

## 5. Module 1 → Module 2 Handoff Checklist

Before starting Module 2, ensure Module 1 is complete:

- [ ] All users can log in and get a JWT token
- [ ] Platform Admin can create organizations + org admin accounts
- [ ] Org Admin can manage branches (CRUD)
- [ ] Org Admin can manage staff users (CRUD) 
- [ ] Org Admin can manage members (CRUD)
- [ ] Org Admin can create groups and assign members
- [ ] Organization data isolation verified (org A cannot see org B's data)
- [ ] All audit logs written correctly
- [ ] API docs at `/docs` are accurate
- [ ] Frontend Login page works end-to-end
- [ ] Role-based routing works (each role sees correct pages)

---

## 6. Security Checklist (Review Before Every Merge)

- [ ] Does this endpoint check `organization_id` from token (not request)?
- [ ] Does this endpoint require authentication (`Depends(get_current_user)`)?
- [ ] Does this endpoint enforce the correct role?
- [ ] Is `password_hash` excluded from all API responses?
- [ ] Is any sensitive data logged that shouldn't be?
- [ ] Is user input validated by Pydantic schema before hitting the DB?
