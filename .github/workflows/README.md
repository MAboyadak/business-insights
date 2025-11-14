# GitHub Actions Workflows

This directory contains CI/CD workflows for the Business Analytics API.

## Workflows

### `ci.yml` - Continuous Integration

Runs on every push and pull request to `main` and `develop` branches.

**Jobs:**
1. **Test & Lint** - Runs tests and linting on multiple Node.js versions
   - Node.js 20.x and 22.x
   - MySQL service for database tests
   - Unit tests
   - E2E tests
   - Test coverage generation
   - Codecov integration (optional)

2. **Build** - Verifies the application builds successfully
   - Compiles TypeScript
   - Checks for build artifacts

3. **Docker Build** - Builds and tests Docker image
   - Builds Docker image
   - Tests container startup

### `release.yml` - Release Workflow

Runs when a tag starting with `v` is pushed (e.g., `v1.0.0`).

**Jobs:**
1. **Build and Push Docker Image** - Builds and pushes to Docker Hub
   - Requires `DOCKER_USERNAME` and `DOCKER_PASSWORD` secrets
   - Tags images with semantic versioning
   - Supports multiple tag formats

## Setup

### Required Secrets

For the release workflow, add these secrets in GitHub Settings → Secrets:

- `DOCKER_USERNAME` - Your Docker Hub username
- `DOCKER_PASSWORD` - Your Docker Hub password/token

### Optional Secrets

- `CODECOV_TOKEN` - For code coverage reporting (optional)

## Usage

### Running Tests Locally

```bash
# Run all tests
npm run test

# Run E2E tests
npm run test:e2e

# Generate coverage
npm run test:cov
```

### Manual Workflow Trigger

Workflows run automatically on push/PR. To manually trigger:

1. Go to Actions tab in GitHub
2. Select the workflow
3. Click "Run workflow"

## Workflow Status Badge

Add this to your README.md:

```markdown
![CI](https://github.com/YOUR_USERNAME/business-analytics/workflows/CI/badge.svg)
```

