# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Playwright testing repository used for experimenting with different codegen versions and testing approaches. The project contains end-to-end tests that demonstrate Playwright's capabilities through practical examples.

## Commands

### Testing
- `npx playwright test` - Run all tests
- `npx playwright test --ui` - Run tests in interactive UI mode
- `npx playwright test --headed` - Run tests in headed mode (visible browser)
- `npx playwright test tests/example.spec.ts` - Run a specific test file
- `npx playwright test --grep "should allow me to add todo items"` - Run tests matching a pattern
- `npx playwright show-report` - Show the HTML test report
- `npx playwright codegen` - Generate test code by recording browser interactions

### Development
- `npx playwright install` - Install browser binaries
- `npx playwright --version` - Check Playwright version

## Test Architecture

### Test Structure
- `tests/` - Contains all test files
  - `example.spec.ts` - Basic Playwright.dev website tests demonstrating fundamental concepts
  - `demo-todo-app.spec.ts` - Comprehensive TodoMVC application tests showcasing complex interactions

### Test Configuration
- `playwright.config.ts` - Main configuration file
  - Tests run in parallel by default
  - Configured for Chromium, Firefox, and WebKit browsers
  - HTML reporter enabled
  - Traces collected on first retry for debugging

### Key Testing Patterns
- **Driver Pattern**: The `TodoAppDriver` class in `tests/drivers/TodoAppDriver.ts` encapsulates all page interactions and assertions, making tests more maintainable and readable
- **Test Organization**: Tests are grouped using `test.describe()` blocks for logical separation
- **Data-driven Testing**: Uses constants like `TODO_ITEMS` array for consistent test data
- **Local Storage Validation**: Tests include localStorage checks to verify data persistence
- **Cross-browser Testing**: All tests run against multiple browser engines

### Driver Architecture
- `tests/drivers/TodoAppDriver.ts` - Main driver class containing:
  - Navigation methods (`navigateToApp()`, `clickFilter()`)
  - Action methods (`addTodo()`, `toggleTodo()`, `editTodo()`)
  - Assertion methods (`expectTodoCount()`, `expectTodoTexts()`)
  - Helper methods for localStorage validation

### Test Targets
- **Example Tests**: Target https://playwright.dev/ for basic navigation and element interaction
- **TodoMVC Tests**: Target https://demo.playwright.dev/todomvc for comprehensive application testing including:
  - Todo creation, editing, and deletion
  - State management and persistence
  - Routing and filtering
  - Bulk operations

## Development Notes

- No build process required - this is a pure testing repository
- Tests are designed to run against external demo applications
- The project uses TypeScript with Playwright's built-in type definitions
- All test artifacts (reports, results) are gitignored