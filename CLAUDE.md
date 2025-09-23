# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Playwright end-to-end testing project specifically for testing demo todo applications. The codebase contains browser automation tests using Playwright framework with TypeScript.

## Architecture

- **Testing Framework**: Playwright with TypeScript
- **Test Structure**: Located in `tests/` directory
- **Configuration**: `playwright.config.ts` defines test execution settings
- **Target Applications**: External demo applications (primarily TodoMVC demo)

## Key Commands

### Running Tests
```bash
npx playwright test                    # Run all tests
npx playwright test example.spec.ts    # Run specific test file
npx playwright test --headed          # Run tests in headed mode (visible browser)
npx playwright test --debug           # Run tests in debug mode
```

### Test Reports and Debugging
```bash
npx playwright show-report            # Show HTML test report
npx playwright codegen                # Generate test code interactively
```

### Installation
```bash
npm install                           # Install dependencies
npx playwright install              # Install browser binaries
```

## Test Files

- `tests/example.spec.ts`: Basic Playwright demo tests against playwright.dev
- `tests/demo-todo-app.spec.ts`: Comprehensive TodoMVC application tests

## Test Configuration

The project is configured to:
- Run tests in parallel across Chromium, Firefox, and WebKit browsers
- Generate HTML reports in `playwright-report/`
- Capture traces on test retry for debugging
- Use different retry strategies for CI vs local development

## Testing Patterns

Tests primarily interact with external demo applications:
- `https://playwright.dev/` for basic navigation tests
- `https://demo.playwright.dev/todomvc` for TodoMVC functionality tests

The TodoMVC tests include comprehensive scenarios for:
- Adding/editing/deleting todo items
- Marking items as complete/incomplete
- Filtering views (All, Active, Completed)
- Local storage persistence
- Routing and navigation