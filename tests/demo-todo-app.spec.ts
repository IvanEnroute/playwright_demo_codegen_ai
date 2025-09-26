import { test, expect } from '@playwright/test';
import { TodoAppDriver } from './drivers/TodoAppDriver';

test.beforeEach(async ({ page }) => {
  const todoApp = new TodoAppDriver(page);
  await todoApp.navigateToApp();
});

const TODO_ITEMS = [
  'buy some cheese',
  'feed the cat',
  'book a doctors appointment'
] as const;

test.describe('New Todo', () => {
  test('should allow me to add todo items', async ({ page }) => {
    const todoApp = new TodoAppDriver(page);

    // Create 1st todo.
    await todoApp.addTodo(TODO_ITEMS[0]);

    // Make sure the list only has one todo item.
    await todoApp.expectTodoTexts([TODO_ITEMS[0]]);

    // Create 2nd todo.
    await todoApp.addTodo(TODO_ITEMS[1]);

    // Make sure the list now has two todo items.
    await todoApp.expectTodoTexts([TODO_ITEMS[0], TODO_ITEMS[1]]);

    await todoApp.checkNumberOfTodosInLocalStorage(2);
  });

  test('should clear text input field when an item is added', async ({ page }) => {
    const todoApp = new TodoAppDriver(page);

    // Create one todo item.
    await todoApp.addTodo(TODO_ITEMS[0]);

    // Check that input is empty.
    await todoApp.expectInputEmpty();
    await todoApp.checkNumberOfTodosInLocalStorage(1);
  });

  test('should append new items to the bottom of the list', async ({ page }) => {
    const todoApp = new TodoAppDriver(page);

    // Create 3 items.
    await todoApp.addMultipleTodos(TODO_ITEMS);

    // Check test using different methods.
    await expect(page.getByText('3 items left')).toBeVisible();
    await todoApp.expectCounterText('3 items left');
    await todoApp.expectCounterText('3');

    // Check all items in one call.
    await todoApp.expectTodoTexts([...TODO_ITEMS]);
    await todoApp.checkNumberOfTodosInLocalStorage(3);
  });
});

test.describe('Mark all as completed', () => {
  test.beforeEach(async ({ page }) => {
    const todoApp = new TodoAppDriver(page);
    await todoApp.addMultipleTodos(TODO_ITEMS);
    await todoApp.checkNumberOfTodosInLocalStorage(3);
  });

  test.afterEach(async ({ page }) => {
    const todoApp = new TodoAppDriver(page);
    await todoApp.checkNumberOfTodosInLocalStorage(3);
  });

  test('should allow me to mark all items as completed', async ({ page }) => {
    const todoApp = new TodoAppDriver(page);

    // Complete all todos.
    await todoApp.toggleAllTodos();

    // Ensure all todos have 'completed' class.
    await todoApp.expectTodosCompleted([0, 1, 2]);
    await todoApp.checkNumberOfCompletedTodosInLocalStorage(3);
  });

  test('should allow me to clear the complete state of all items', async ({ page }) => {
    const todoApp = new TodoAppDriver(page);

    // Check and then immediately uncheck.
    await todoApp.toggleAllTodos();
    await todoApp.toggleAllTodos();

    // Should be no completed classes.
    await todoApp.expectTodosCompleted([]);
  });

  test('complete all checkbox should update state when items are completed / cleared', async ({ page }) => {
    const todoApp = new TodoAppDriver(page);

    await todoApp.toggleAllTodos();
    await todoApp.expectToggleAllChecked(true);
    await todoApp.checkNumberOfCompletedTodosInLocalStorage(3);

    // Uncheck first todo.
    await todoApp.toggleTodo(0);

    // Reuse toggleAll locator and make sure its not checked.
    await todoApp.expectToggleAllChecked(false);

    await todoApp.toggleTodo(0);
    await todoApp.checkNumberOfCompletedTodosInLocalStorage(3);

    // Assert the toggle all is checked again.
    await todoApp.expectToggleAllChecked(true);
  });
});

test.describe('Item', () => {

  test('should allow me to mark items as complete', async ({ page }) => {
    const todoApp = new TodoAppDriver(page);

    // Create two items.
    await todoApp.addMultipleTodos(TODO_ITEMS.slice(0, 2));

    // Check first item.
    await todoApp.toggleTodo(0);
    await todoApp.expectTodoCompleted(0, true);

    // Check second item.
    await todoApp.expectTodoCompleted(1, false);
    await todoApp.toggleTodo(1);

    // Assert completed class.
    await todoApp.expectTodoCompleted(0, true);
    await todoApp.expectTodoCompleted(1, true);
  });

  test('should allow me to un-mark items as complete', async ({ page }) => {
    const todoApp = new TodoAppDriver(page);

    // Create two items.
    await todoApp.addMultipleTodos(TODO_ITEMS.slice(0, 2));

    await todoApp.toggleTodo(0);
    await todoApp.expectTodoCompleted(0, true);
    await todoApp.expectTodoCompleted(1, false);
    await todoApp.checkNumberOfCompletedTodosInLocalStorage(1);

    await todoApp.toggleTodo(0);
    await todoApp.expectTodoCompleted(0, false);
    await todoApp.expectTodoCompleted(1, false);
    await todoApp.checkNumberOfCompletedTodosInLocalStorage(0);
  });

  test('should allow me to edit an item', async ({ page }) => {
    const todoApp = new TodoAppDriver(page);
    await todoApp.addMultipleTodos(TODO_ITEMS);

    const todoItems = page.getByTestId('todo-item');
    const secondTodo = todoItems.nth(1);
    await secondTodo.dblclick();
    await todoApp.expectEditBoxValue(1, TODO_ITEMS[1]);
    await todoApp.editTodo(1, 'buy some sausages');

    // Explicitly assert the new text value.
    await todoApp.expectTodoTexts([
      TODO_ITEMS[0],
      'buy some sausages',
      TODO_ITEMS[2]
    ]);
    await todoApp.checkTodosInLocalStorage('buy some sausages');
  });
});

test.describe('Editing', () => {
  test.beforeEach(async ({ page }) => {
    const todoApp = new TodoAppDriver(page);
    await todoApp.addMultipleTodos(TODO_ITEMS);
    await todoApp.checkNumberOfTodosInLocalStorage(3);
  });

  test('should hide other controls when editing', async ({ page }) => {
    const todoApp = new TodoAppDriver(page);
    const todoItem = page.getByTestId('todo-item').nth(1);
    await todoItem.dblclick();
    await todoApp.expectEditingHidden(1);
    await todoApp.checkNumberOfTodosInLocalStorage(3);
  });

  test('should save edits on blur', async ({ page }) => {
    const todoApp = new TodoAppDriver(page);
    await todoApp.editTodoWithBlur(1, 'buy some sausages');

    await todoApp.expectTodoTexts([
      TODO_ITEMS[0],
      'buy some sausages',
      TODO_ITEMS[2],
    ]);
    await todoApp.checkTodosInLocalStorage('buy some sausages');
  });

  test('should trim entered text', async ({ page }) => {
    const todoApp = new TodoAppDriver(page);
    await todoApp.editTodo(1, '    buy some sausages    ');

    await todoApp.expectTodoTexts([
      TODO_ITEMS[0],
      'buy some sausages',
      TODO_ITEMS[2],
    ]);
    await todoApp.checkTodosInLocalStorage('buy some sausages');
  });

  test('should remove the item if an empty text string was entered', async ({ page }) => {
    const todoApp = new TodoAppDriver(page);
    await todoApp.editTodo(1, '');

    await todoApp.expectTodoTexts([
      TODO_ITEMS[0],
      TODO_ITEMS[2],
    ]);
  });

  test('should cancel edits on escape', async ({ page }) => {
    const todoApp = new TodoAppDriver(page);
    await todoApp.editTodoWithEscape(1, 'buy some sausages');
    await todoApp.expectTodoTexts([...TODO_ITEMS]);
  });
});

test.describe('Counter', () => {
  test('should display the current number of todo items', async ({ page }) => {
    const todoApp = new TodoAppDriver(page);

    await todoApp.addTodo(TODO_ITEMS[0]);
    await todoApp.expectCounterText('1');

    await todoApp.addTodo(TODO_ITEMS[1]);
    await todoApp.expectCounterText('2');

    await todoApp.checkNumberOfTodosInLocalStorage(2);
  });
});

test.describe('Clear completed button', () => {
  test.beforeEach(async ({ page }) => {
    const todoApp = new TodoAppDriver(page);
    await todoApp.addMultipleTodos(TODO_ITEMS);
  });

  test('should display the correct text', async ({ page }) => {
    const todoApp = new TodoAppDriver(page);
    await todoApp.toggleTodo(0);
    await todoApp.expectClearCompletedVisible(true);
  });

  test('should remove completed items when clicked', async ({ page }) => {
    const todoApp = new TodoAppDriver(page);
    await todoApp.toggleTodo(1);
    await todoApp.clearCompleted();
    await todoApp.expectTodoCount(2);
    await todoApp.expectTodoTexts([TODO_ITEMS[0], TODO_ITEMS[2]]);
  });

  test('should be hidden when there are no items that are completed', async ({ page }) => {
    const todoApp = new TodoAppDriver(page);
    await todoApp.toggleTodo(0);
    await todoApp.clearCompleted();
    await todoApp.expectClearCompletedVisible(false);
  });
});

test.describe('Persistence', () => {
  test('should persist its data', async ({ page }) => {
    const todoApp = new TodoAppDriver(page);

    await todoApp.addMultipleTodos(TODO_ITEMS.slice(0, 2));

    const todoItems = page.getByTestId('todo-item');
    const firstTodoCheck = todoItems.nth(0).getByRole('checkbox');
    await todoApp.toggleTodo(0);
    await todoApp.expectTodoTexts([TODO_ITEMS[0], TODO_ITEMS[1]]);
    await expect(firstTodoCheck).toBeChecked();
    await todoApp.expectTodosCompleted([0]);

    // Ensure there is 1 completed item.
    await todoApp.checkNumberOfCompletedTodosInLocalStorage(1);

    // Now reload.
    await todoApp.reload();
    await todoApp.expectTodoTexts([TODO_ITEMS[0], TODO_ITEMS[1]]);
    await expect(firstTodoCheck).toBeChecked();
    await todoApp.expectTodosCompleted([0]);
  });
});

test.describe('Routing', () => {
  test.beforeEach(async ({ page }) => {
    const todoApp = new TodoAppDriver(page);
    await todoApp.addMultipleTodos(TODO_ITEMS);
    // make sure the app had a chance to save updated todos in storage
    // before navigating to a new view, otherwise the items can get lost :(
    // in some frameworks like Durandal
    await todoApp.checkTodosInLocalStorage(TODO_ITEMS[0]);
  });

  test('should allow me to display active items', async ({ page }) => {
    const todoApp = new TodoAppDriver(page);
    await todoApp.toggleTodo(1);

    await todoApp.checkNumberOfCompletedTodosInLocalStorage(1);
    await todoApp.clickFilter('Active');
    await todoApp.expectTodoCount(2);
    await todoApp.expectTodoTexts([TODO_ITEMS[0], TODO_ITEMS[2]]);
  });

  test('should respect the back button', async ({ page }) => {
    const todoApp = new TodoAppDriver(page);
    await todoApp.toggleTodo(1);

    await todoApp.checkNumberOfCompletedTodosInLocalStorage(1);

    await test.step('Showing all items', async () => {
      await todoApp.clickFilter('All');
      await todoApp.expectTodoCount(3);
    });

    await test.step('Showing active items', async () => {
      await todoApp.clickFilter('Active');
    });

    await test.step('Showing completed items', async () => {
      await todoApp.clickFilter('Completed');
    });

    await todoApp.expectTodoCount(1);
    await todoApp.goBack();
    await todoApp.expectTodoCount(2);
    await todoApp.goBack();
    await todoApp.expectTodoCount(3);
  });

  test('should allow me to display completed items', async ({ page }) => {
    const todoApp = new TodoAppDriver(page);
    await todoApp.toggleTodo(1);
    await todoApp.checkNumberOfCompletedTodosInLocalStorage(1);
    await todoApp.clickFilter('Completed');
    await todoApp.expectTodoCount(1);
  });

  test('should allow me to display all items', async ({ page }) => {
    const todoApp = new TodoAppDriver(page);
    await todoApp.toggleTodo(1);
    await todoApp.checkNumberOfCompletedTodosInLocalStorage(1);
    await todoApp.clickFilter('Active');
    await todoApp.clickFilter('Completed');
    await todoApp.clickFilter('All');
    await todoApp.expectTodoCount(3);
  });

  test('should highlight the currently applied filter', async ({ page }) => {
    const todoApp = new TodoAppDriver(page);
    await todoApp.expectFilterSelected('All');

    await todoApp.clickFilter('Active');
    // Page change - active items.
    await todoApp.expectFilterSelected('Active');

    await todoApp.clickFilter('Completed');
    // Page change - completed items.
    await todoApp.expectFilterSelected('Completed');
  });
});

