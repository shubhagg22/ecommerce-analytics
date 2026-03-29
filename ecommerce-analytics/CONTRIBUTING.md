# Contributing

## Local setup

```bash
# 1. Clone
git clone https://github.com/YOUR_USERNAME/ecommerce-analytics.git
cd ecommerce-analytics

# 2. Run the stack
docker compose up --build

# 3. Open http://localhost  →  admin@demo.com / admin1234
```

## Branch strategy

| Branch | Purpose |
|--------|---------|
| `main` | Production-ready code. Protected — no direct pushes. |
| `develop` | Integration branch. PRs merge here first. |
| `feature/your-feature` | Your work. Branch from `develop`. |
| `fix/bug-name` | Bug fixes. Branch from `main` for hotfixes. |

## Making a change

```bash
git checkout develop
git pull origin develop
git checkout -b feature/my-feature

# ... make changes ...

git add .
git commit -m "feat: add revenue breakdown by category"
git push origin feature/my-feature
# → open Pull Request to develop on GitHub
```

## Commit message format

```
type: short description (max 72 chars)

Optional longer body.
```

Types: `feat` · `fix` · `refactor` · `test` · `docs` · `chore` · `ci`

## Running tests locally

```bash
# Backend (needs postgres + redis running)
docker compose up postgres redis -d
cd backend
pip install -r requirements.txt
python manage.py test users orders analytics --verbosity=2

# Or with docker
docker compose exec django python manage.py test users orders analytics
```

## Adding a Django migration

```bash
# After changing a model:
docker compose exec django python manage.py makemigrations
docker compose exec django python manage.py migrate
# Commit the generated migration file
```

## Code style

- Python: 120 char line length, snake_case, PEP8 via flake8
- TypeScript: camelCase, standalone Angular components only
- No secrets ever committed — use `.env` (gitignored)
