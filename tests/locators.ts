import { type Page } from '@playwright/test';

export const todoLocators = {
  newTodoInput: (page: Page) => page.getByPlaceholder('What needs to be done?'),
  todoTitle: (page: Page) => page.getByTestId('todo-title'),
  todoItem: (page: Page) => page.getByTestId('todo-item'),
  todoCount: (page: Page) => page.getByTestId('todo-count'),
  markAllCompleteToggle: (page: Page) => page.getByLabel('Mark all as complete'),
  clearCompletedButton: (page: Page) => page.getByRole('button', { name: 'Clear completed' }),

  // Navigation links
  allLink: (page: Page) => page.getByRole('link', { name: 'All' }),
  activeLink: (page: Page) => page.getByRole('link', { name: 'Active' }),
  completedLink: (page: Page) => page.getByRole('link', { name: 'Completed' }),

  // Dynamic locators for specific items
  todoItemByIndex: (page: Page, index: number) => page.getByTestId('todo-item').nth(index),
  todoCheckboxByIndex: (page: Page, index: number) => page.getByTestId('todo-item').nth(index).getByRole('checkbox'),
  editTextbox: (page: Page) => page.getByRole('textbox', { name: 'Edit' }),
  editTextboxInItem: (item: any) => item.getByRole('textbox', { name: 'Edit' }),

  // CSS selectors for specific cases
  todoToggleFirst: (page: Page) => page.locator('.todo-list li .toggle').first(),
  todoLabel: (page: Page, text: string) => page.locator('label', { hasText: text }),
  todoLabelInItem: (item: any, text: string) => item.locator('label', { hasText: text })
};

export const loginLocators = {
  // Login form locators
  emailUsernameTextbox: (page: Page) => page.getByRole('textbox', { name: 'Email / Username' }),
  passwordTextbox: (page: Page) => page.getByRole('textbox', { name: 'Password' }),
  continueButton: (page: Page) => page.getByRole('button', { name: 'Continue' }),
  signInButton: (page: Page) => page.getByRole('button', { name: 'Sign In', exact: true }),
  invalidCredentialsMessage: (page: Page) => page.getByText('Username and/or password is')
};