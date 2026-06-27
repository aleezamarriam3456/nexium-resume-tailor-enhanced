# Contributing to ResumeCraft AI

Thank you for your interest in contributing to ResumeCraft AI! We welcome contributions from developers, designers, and everyone in between.

## 📋 Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Setup](#development-setup)
- [Making Changes](#making-changes)
- [Commit Guidelines](#commit-guidelines)
- [Pull Request Process](#pull-request-process)
- [Coding Standards](#coding-standards)
- [Testing](#testing)
- [Documentation](#documentation)

---

## 🤝 Code of Conduct

This project adheres to the Contributor Covenant Code of Conduct. By participating, you are expected to uphold this code. Please report unacceptable behavior to conduct@resumecraft.ai.

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18.17+ or 20+
- npm 9+ or yarn 3.4+
- Git
- GitHub account
- Basic understanding of React and Next.js

### Fork & Clone

1. Fork the repository on GitHub
2. Clone your fork:
   ```bash
   git clone https://github.com/your-username/resume-tailor.git
   cd resume-tailor
   ```

3. Add upstream remote:
   ```bash
   git remote add upstream https://github.com/original-owner/resume-tailor.git
   ```

---

## 💻 Development Setup

### Install Dependencies

```bash
npm install
```

### Configure Environment

```bash
cp .env.example .env.local
# Edit .env.local with your settings
```

### Start Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Run Tests

```bash
npm test
npm test -- --coverage  # with coverage report
```

### Build for Production

```bash
npm run build
npm start
```

---

## 🔄 Making Changes

### Create Feature Branch

```bash
# Update main branch
git checkout main
git pull upstream main

# Create feature branch
git checkout -b feature/your-feature-name
```

### Branch Naming Convention

- `feature/` - New features
- `fix/` - Bug fixes
- `docs/` - Documentation updates
- `refactor/` - Code refactoring
- `perf/` - Performance improvements
- `test/` - Test additions/improvements
- `style/` - Code style changes (formatting, etc.)

Examples:
- `feature/resume-templates`
- `fix/api-error-handling`
- `docs/deployment-guide`

### Development Workflow

1. Make your changes
2. Test your changes locally
3. Update documentation if needed
4. Commit with meaningful messages
5. Push to your fork

---

## 📝 Commit Guidelines

### Commit Message Format

```
<type>(<scope>): <subject>

<body>

<footer>
```

### Examples

```bash
# Good
git commit -m "feat(api): add resume validation endpoint"
git commit -m "fix(ui): correct button alignment on mobile"
git commit -m "docs(readme): update installation instructions"

# Bad
git commit -m "updated stuff"
git commit -m "WIP"
git commit -m "fixed bugs"
```

### Commit Types

- **feat**: New feature
- **fix**: Bug fix
- **docs**: Documentation
- **style**: Code style changes
- **refactor**: Code refactoring
- **perf**: Performance improvements
- **test**: Test additions/fixes
- **chore**: Dependency updates, config changes

### Commit Best Practices

- Make atomic commits (one logical change per commit)
- Write descriptive commit messages
- Reference issues: "Fix #123" or "Closes #456"
- Keep commits focused and testable
- Don't mix formatting changes with functional changes

---

## 🔀 Pull Request Process

### Before Submitting

1. Update your branch with latest upstream changes:
   ```bash
   git fetch upstream
   git rebase upstream/main
   ```

2. Test your changes thoroughly:
   ```bash
   npm test
   npm run lint
   npm run build
   ```

3. Update documentation and tests

### Submit Pull Request

1. Push your branch to your fork:
   ```bash
   git push origin feature/your-feature-name
   ```

2. Create Pull Request on GitHub
3. Fill out the PR template completely
4. Link related issues

### PR Description Template

```markdown
## Description
Brief description of your changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Related Issues
Fixes #123

## Testing
Describe testing performed

## Checklist
- [ ] Code follows project style guidelines
- [ ] Tests added/updated
- [ ] Documentation updated
- [ ] No new warnings generated
- [ ] Changes are backward compatible
```

### PR Review Process

- At least 2 approvals required
- All CI checks must pass
- Conversations must be resolved
- Maintainer will merge when ready

---

## 📐 Coding Standards

### TypeScript

- Use strict mode: `"strict": true` in tsconfig.json
- Always type function parameters and return values
- Avoid `any` type; use `unknown` or generics
- Use interfaces for object shapes

```typescript
// Good
interface UserProfile {
  name: string
  email: string
  age: number
}

function getUserProfile(id: string): Promise<UserProfile> {
  // ...
}

// Bad
function getUserProfile(id: any): any {
  // ...
}
```

### React Components

- Use functional components with hooks
- Name components with PascalCase
- Use descriptive prop names
- Add JSDoc comments for complex props

```typescript
interface CardProps {
  title: string
  description: string
  onClick?: () => void
}

/**
 * A reusable card component for displaying content
 * @param title - The card title
 * @param description - The card description
 * @param onClick - Optional click handler
 */
export function Card({ title, description, onClick }: CardProps) {
  return (
    <div onClick={onClick}>
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  )
}
```

### CSS/Tailwind

- Use Tailwind utility classes
- Avoid inline styles
- Use consistent spacing (multiples of 4px)
- Mobile-first responsive design

```jsx
// Good
<div className="p-4 md:p-8 lg:p-12">
  <h1 className="text-2xl md:text-3xl font-bold">Title</h1>
</div>

// Bad
<div style={{ padding: '20px' }}>
  <h1 style={{ fontSize: '20px', fontWeight: 'bold' }}>Title</h1>
</div>
```

### File Organization

```
component/
├── ComponentName.tsx      # Component file
├── ComponentName.test.tsx # Tests
└── index.ts             # Exports
```

---

## 🧪 Testing

### Test Requirements

- Write tests for new features
- Maintain test coverage above 80%
- Update existing tests when changing behavior

### Running Tests

```bash
# Run all tests
npm test

# Run specific test file
npm test -- ComponentName.test.tsx

# Watch mode
npm test -- --watch

# Coverage report
npm test -- --coverage
```

### Test Naming Convention

```typescript
describe('AnalyticsPanel', () => {
  it('should display overall score correctly', () => {
    // ...
  })

  it('should show recommendations when score is low', () => {
    // ...
  })
})
```

---

## 📚 Documentation

### Update Documentation When

- Adding new features
- Changing API behavior
- Adding configuration options
- Creating new components
- Fixing bugs that weren't obvious

### Documentation Standards

- Use clear, simple language
- Include code examples
- Add screenshots for UI changes
- Update README, CONTRIBUTING, and relevant guides
- Use proper Markdown formatting

---

## 🐛 Reporting Issues

### Bug Reports Should Include

- Clear, descriptive title
- Detailed description of the issue
- Steps to reproduce
- Expected vs actual behavior
- Screenshots/screen recordings if applicable
- Environment details (OS, browser, Node version)

### Feature Requests Should Include

- Clear title describing the feature
- Detailed description of the use case
- Why this feature would be useful
- Proposed implementation (optional)

---

## ⚖️ License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

## 🎓 Learning Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [React Documentation](https://react.dev)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Tailwind CSS Docs](https://tailwindcss.com/docs)
- [Git Workflow](https://guides.github.com/introduction/flow/)

---

## ❓ Questions?

- Open an issue on GitHub
- Email: dev@resumecraft.ai
- Discord: [Join Community](#)

---

Thank you for contributing to ResumeCraft AI! 🚀
