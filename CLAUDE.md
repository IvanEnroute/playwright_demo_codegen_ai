# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Playwright test automation project focused on testing web applications, particularly todo applications. The project uses TypeScript and includes a comprehensive set of utilities for cross-browser testing.

## Common Commands

### Testing
- `npx playwright test` - Run all tests
- `npx playwright test --ui` - Run tests in UI mode for debugging
- `npx playwright test --headed` - Run tests in headed mode (visible browser)
- `npx playwright test tests/demo-todo-app.spec.ts` - Run specific test file
- `npx playwright show-report` - Show HTML test report
- `npx playwright codegen` - Generate test code by recording interactions

### Development
- `npm install` - Install dependencies
- No build step required (TypeScript is compiled at runtime by Playwright)

## Project Structure

### Key Directories
- `tests/` - Main test specifications
- `common/` - Shared utilities and helper functions
- `playwright-report/` - Generated HTML test reports
- `test-results/` - Test execution artifacts and screenshots

### Core Architecture

**Common Utilities (`common/`)**:
- `commonFuntions.ts` - Universal element interaction utilities with flexible selector system
- `selectors.ts` - Centralized selector definitions (currently contains commented examples)

**Test Framework**:
- Uses Playwright Test with TypeScript
- Configured for cross-browser testing (Chromium, Firefox, WebKit)
- HTML reporter for detailed test results
- Trace collection on test failures

### Element Selection System

The project uses a sophisticated element selection system in `common/commonFuntions.ts`:

- **Flexible selector format**: `[value, type, description]` or `[value, type, description, options]`
- **Multiple selector types**: CSS, XPath, role-based, text-based, accessibility-focused
- **Built-in waiting and error handling**: Configurable timeouts and no-fail options
- **Action utilities**: Click, fill, select, drag-and-drop, file upload, and navigation helpers

**Example selector usage**:
```typescript
// CSS selector
["#submit-btn", "css", "Submit button"]
// Role-based with options
["button", "role", "Submit button", { name: "Submit" }]
```

## Configuration

- `playwright.config.ts` - Main Playwright configuration
- Tests run in parallel by default
- Configured for CI/CD with retry logic
- Trace collection enabled for debugging failed tests

## Transforming Codegen Output

When using `npx playwright codegen` to generate test code, transform the output to use this project's patterns:

### Standard Approach
Instead of using raw Playwright selectors:
```typescript
// Codegen output (DON'T USE)
await page.getByRole('button', { name: 'Submit' }).click();
await page.locator('#email-input').fill('test@example.com');
```

### Project Pattern
Transform to use the centralized selector system:

1. **Add selectors to `common/selectors.ts`**:
```typescript
export const MyPageSelectors = {
  SubmitButton: ["button", "role", "Submit button", { name: "Submit" }] as [string, string, string, object],
  EmailInput: ["#email-input", "css", "Email input field"] as [string, string, string],
  ParentInputSection: [".parent-section", "css", "Parent input section container"] as [string, string, string],
};
```

2. **Import and use in tests**:
```typescript
import * as common_functions from '../common/commonFuntions';
import { MyPageSelectors } from '../common/selectors';

// Use getElement function
const section = await common_functions.getElement(page, MyPageSelectors.ParentInputSection);
if (!section) throw new Error("Parent Input section not found");

const submitBtn = await common_functions.getElement(page, MyPageSelectors.SubmitButton);
await submitBtn?.click();

const emailInput = await common_functions.getElement(page, MyPageSelectors.EmailInput);
await emailInput?.fill('test@example.com');
```

### Selector Definition Pattern
Always define selectors in the format:
```typescript
SelectorName: [value, type, description] as [string, string, string]
// OR with options
SelectorName: [value, type, description, options] as [string, string, string, object]
```

## Development Notes

- The project includes ESLint disable comments indicating a relaxed linting approach
- Common functions are designed to be framework-agnostic and reusable
- Test files follow Playwright's standard patterns with `test.describe` and `test` blocks
- The codebase emphasizes type safety with TypeScript interfaces for selector options
- Always use the `getElement` function instead of direct Playwright locators for consistency
- Centralize all selectors in `common/selectors.ts` for maintainability