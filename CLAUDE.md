# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview
This is a Playwright end-to-end testing project that tests TodoMVC demo applications. The project contains test suites for testing various todo application functionalities like creating, editing, completing, and filtering todo items.

## Commands

### Testing
```bash
# Run all tests
npx playwright test

# Run tests in headed mode (browser visible)
npx playwright test --headed

# Run tests in a specific browser
npx playwright test --project=chromium
npx playwright test --project=firefox
npx playwright test --project=webkit

# Run a specific test file
npx playwright test tests/example.spec.ts
npx playwright test tests/demo-todo-app.spec.ts

# Run tests matching a pattern
npx playwright test --grep "should allow me to add todo items"

# Debug tests
npx playwright test --debug

# Generate test code
npx playwright codegen https://demo.playwright.dev/todomvc
```

### Reports and Debugging
```bash
# Show test report (after running tests)
npx playwright show-report

# Show trace viewer for debugging
npx playwright show-trace

# Take screenshots for debugging
npx playwright screenshot <url> <filename>
```

### Browser Management
```bash
# Install browsers
npx playwright install

# Install system dependencies
npx playwright install-deps
```

## Project Structure
- `tests/` - Contains all test specifications
  - `example.spec.ts` - Basic Playwright.dev website tests
  - `demo-todo-app.spec.ts` - Comprehensive TodoMVC application tests
- `playwright.config.ts` - Playwright configuration with multi-browser setup
- `test-results/` - Generated test results (gitignored)
- `playwright-report/` - HTML test reports (gitignored)

## Configuration
- Tests are configured to run in parallel across Chromium, Firefox, and WebKit
- HTML reporter is enabled by default
- Traces are captured on first retry for failed tests
- Test directory is `./tests`
- Retries are enabled on CI (2 retries)

## Test Patterns
The project uses comprehensive test patterns including:
- **Extracted Locators Pattern** - Locators are encapsulated in separate files for reusability
- Local storage verification for state persistence
- Cross-browser compatibility testing
- UI interaction testing (clicking, typing, form submission)
- State management verification
- Routing and navigation testing

## Locator Extraction Approach
This project follows a pattern of extracting locators into separate files rather than using Page Object Model. This approach provides better reusability and maintainability.

### Structure
- `tests/locators.ts` - Contains reusable locators for the TodoMVC application
- Locators are exported as functions that take `page` or `item` parameters
- Tests import and use locators from the centralized file

### Example Usage

**Locators file (`tests/locators.ts`):**
```typescript
import { type Page } from '@playwright/test';

export const todoLocators = {
  newTodoInput: (page: Page) => page.getByPlaceholder('What needs to be done?'),
  todoTitle: (page: Page) => page.getByTestId('todo-title'),
  todoItem: (page: Page) => page.getByTestId('todo-item'),
  todoItemByIndex: (page: Page, index: number) => page.getByTestId('todo-item').nth(index),
  markAllCompleteToggle: (page: Page) => page.getByLabel('Mark all as complete'),
  editTextboxInItem: (item: any) => item.getByRole('textbox', { name: 'Edit' }),
  // ... more locators
};
```

**Test file usage:**
```typescript
import { test, expect } from '@playwright/test';
import { todoLocators } from './locators';

test('should add todo items', async ({ page }) => {
  const newTodo = todoLocators.newTodoInput(page);
  await newTodo.fill('Buy milk');
  await newTodo.press('Enter');

  await expect(todoLocators.todoTitle(page)).toHaveText(['Buy milk']);
});
```

### Benefits of This Approach
- **Reusability**: Locators can be used across multiple test files
- **Maintainability**: Single source of truth for locators - update once, use everywhere
- **No Page Object overhead**: Simpler than full Page Object Model pattern
- **Type safety**: Full TypeScript support for locators
- **Flexibility**: Easy to create specialized locators for specific scenarios

### When Transforming Codegen Output
1. Run `npx playwright codegen` to generate initial test code
2. Extract all locators to `tests/locators.ts`
3. Replace inline locators in test files with imported locators
4. Create specialized locator functions for complex scenarios (e.g., `editTextboxInItem` for scoped locators)

## Key Test Features
- Tests the TodoMVC demo application at https://demo.playwright.dev/todomvc
- Covers CRUD operations for todo items
- Tests filtering (All, Active, Completed views)
- Validates local storage persistence
- Tests keyboard interactions and editing functionality