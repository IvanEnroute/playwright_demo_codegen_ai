import { test, expect } from '@playwright/test';
import { TodoPage } from './pages/TodoPage';

const TODO_ITEMS = [
  'buy some cheese',
  'feed the cat',
  'book a doctors appointment'
] as const;

let todoPage: TodoPage;

test.beforeEach(async ({ page }) => {
  todoPage = new TodoPage(page);
  await todoPage.goto();
});

test.describe('New Todo', () => {
  test('should allow me to add todo items', async () => {
    // Create 1st todo.
    await todoPage.addTodo(TODO_ITEMS[0]);

    // Make sure the list only has one todo item.
    await todoPage.expectTodoText([TODO_ITEMS[0]]);

    // Create 2nd todo.
    await todoPage.addTodo(TODO_ITEMS[1]);

    // Make sure the list now has two todo items.
    await todoPage.expectTodoText([TODO_ITEMS[0], TODO_ITEMS[1]]);

    await todoPage.checkNumberOfTodosInLocalStorage(2);
  });

  test('should clear text input field when an item is added', async () => {
    // Create one todo item.
    await todoPage.addTodo(TODO_ITEMS[0]);

    // Check that input is empty.
    await todoPage.expectNewTodoInputToBeEmpty();
    await todoPage.checkNumberOfTodosInLocalStorage(1);
  });

  test('should append new items to the bottom of the list', async () => {
    // Create 3 items.
    await todoPage.addMultipleTodos(TODO_ITEMS);

    // Check test using different methods.
    await expect(todoPage.page.getByText('3 items left')).toBeVisible();
    await expect(todoPage.todoCount).toHaveText('3 items left');
    await todoPage.expectTodoCount(3);
    await expect(todoPage.todoCount).toHaveText(/3/);

    // Check all items in one call.
    await todoPage.expectTodoText(Array.from(TODO_ITEMS));
    await todoPage.checkNumberOfTodosInLocalStorage(3);
  });
});

test.describe('Mark all as completed', () => {
  test.beforeEach(async () => {
    await todoPage.addMultipleTodos(TODO_ITEMS);
    await todoPage.checkNumberOfTodosInLocalStorage(3);
  });

  test.afterEach(async () => {
    await todoPage.checkNumberOfTodosInLocalStorage(3);
  });

  test('should allow me to mark all items as completed', async () => {
    // Complete all todos.
    await todoPage.toggleAllTodos();

    // Ensure all todos have 'completed' class.
    await todoPage.expectAllTodosToBeCompleted();
    await todoPage.checkNumberOfCompletedTodosInLocalStorage(3);
  });

  test('should allow me to clear the complete state of all items', async () => {
    // Check and then immediately uncheck.
    await todoPage.toggleAllTodos();
    await todoPage.untoggleAllTodos();

    // Should be no completed classes.
    await todoPage.expectAllTodosNotToBeCompleted();
  });

  test('complete all checkbox should update state when items are completed / cleared', async () => {
    await todoPage.toggleAllTodos();
    await todoPage.expectToggleAllToBeChecked();
    await todoPage.checkNumberOfCompletedTodosInLocalStorage(3);

    // Uncheck first todo.
    await todoPage.toggleTodo(0);

    // Reuse toggleAll locator and make sure its not checked.
    await todoPage.expectToggleAllNotToBeChecked();

    await todoPage.toggleTodo(0);
    await todoPage.checkNumberOfCompletedTodosInLocalStorage(3);

    // Assert the toggle all is checked again.
    await todoPage.expectToggleAllToBeChecked();
  });
});

test.describe('Item', () => {

  test('should allow me to mark items as complete', async () => {
    // Create two items.
    await todoPage.addMultipleTodos(TODO_ITEMS.slice(0, 2));

    // Check first item.
    await todoPage.toggleTodo(0);
    await todoPage.expectTodoToBeCompleted(0);

    // Check second item.
    await todoPage.expectTodoNotToBeCompleted(1);
    await todoPage.toggleTodo(1);

    // Assert completed class.
    await todoPage.expectTodoToBeCompleted(0);
    await todoPage.expectTodoToBeCompleted(1);
  });

  test('should allow me to un-mark items as complete', async () => {
    // Create two items.
    await todoPage.addMultipleTodos(TODO_ITEMS.slice(0, 2));

    await todoPage.toggleTodo(0);
    await todoPage.expectTodoToBeCompleted(0);
    await todoPage.expectTodoNotToBeCompleted(1);
    await todoPage.checkNumberOfCompletedTodosInLocalStorage(1);

    await todoPage.toggleTodo(0);
    await todoPage.expectTodoNotToBeCompleted(0);
    await todoPage.expectTodoNotToBeCompleted(1);
    await todoPage.checkNumberOfCompletedTodosInLocalStorage(0);
  });

  test('should allow me to edit an item', async () => {
    await todoPage.addMultipleTodos(TODO_ITEMS);

    const secondTodo = todoPage.todoItems.nth(1);
    await secondTodo.dblclick();
    await expect(secondTodo.getByRole('textbox', { name: 'Edit' })).toHaveValue(TODO_ITEMS[1]);
    await todoPage.editTodo(1, 'buy some sausages');

    // Explicitly assert the new text value.
    await todoPage.expectTodoText([
      TODO_ITEMS[0],
      'buy some sausages',
      TODO_ITEMS[2]
    ]);
    await todoPage.checkTodosInLocalStorage('buy some sausages');
  });
});

test.describe('Editing', () => {
  test.beforeEach(async () => {
    await todoPage.addMultipleTodos(TODO_ITEMS);
    await todoPage.checkNumberOfTodosInLocalStorage(3);
  });

  test('should hide other controls when editing', async () => {
    const todoItem = todoPage.todoItems.nth(1);
    await todoItem.dblclick();
    await todoPage.expectEditingControlsToBeHidden(1);
    await expect(todoItem.locator('label', {
      hasText: TODO_ITEMS[1],
    })).not.toBeVisible();
    await todoPage.checkNumberOfTodosInLocalStorage(3);
  });

  test('should save edits on blur', async () => {
    await todoPage.editTodoAndBlur(1, 'buy some sausages');

    await todoPage.expectTodoText([
      TODO_ITEMS[0],
      'buy some sausages',
      TODO_ITEMS[2],
    ]);
    await todoPage.checkTodosInLocalStorage('buy some sausages');
  });

  test('should trim entered text', async () => {
    await todoPage.editTodo(1, '    buy some sausages    ');

    await todoPage.expectTodoText([
      TODO_ITEMS[0],
      'buy some sausages',
      TODO_ITEMS[2],
    ]);
    await todoPage.checkTodosInLocalStorage('buy some sausages');
  });

  test('should remove the item if an empty text string was entered', async () => {
    await todoPage.editTodo(1, '');

    await todoPage.expectTodoText([
      TODO_ITEMS[0],
      TODO_ITEMS[2],
    ]);
  });

  test('should cancel edits on escape', async () => {
    await todoPage.editTodoAndCancel(1, 'buy some sausages');
    await todoPage.expectTodoText(Array.from(TODO_ITEMS));
  });
});

test.describe('Counter', () => {
  test('should display the current number of todo items', async () => {
    await todoPage.addTodo(TODO_ITEMS[0]);
    await todoPage.expectTodoCount(1);

    await todoPage.addTodo(TODO_ITEMS[1]);
    await todoPage.expectTodoCount(2);

    await todoPage.checkNumberOfTodosInLocalStorage(2);
  });
});

test.describe('Clear completed button', () => {
  test.beforeEach(async () => {
    await todoPage.addMultipleTodos(TODO_ITEMS);
  });

  test('should display the correct text', async () => {
    await todoPage.page.locator('.todo-list li .toggle').first().check();
    await todoPage.expectClearCompletedToBeVisible();
  });

  test('should remove completed items when clicked', async () => {
    await todoPage.toggleTodo(1);
    await todoPage.clearCompleted();
    await todoPage.expectTodoItemsCount(2);
    await todoPage.expectTodoText([TODO_ITEMS[0], TODO_ITEMS[2]]);
  });

  test('should be hidden when there are no items that are completed', async () => {
    await todoPage.page.locator('.todo-list li .toggle').first().check();
    await todoPage.clearCompleted();
    await todoPage.expectClearCompletedToBeHidden();
  });
});

test.describe('Persistence', () => {
  test('should persist its data', async () => {
    await todoPage.addMultipleTodos(TODO_ITEMS.slice(0, 2));

    const firstTodoCheck = todoPage.getTodoCheckbox(0);
    await todoPage.toggleTodo(0);
    await todoPage.expectTodoText([TODO_ITEMS[0], TODO_ITEMS[1]]);
    await expect(firstTodoCheck).toBeChecked();
    await expect(todoPage.todoItems).toHaveClass(['completed', '']);

    // Ensure there is 1 completed item.
    await todoPage.checkNumberOfCompletedTodosInLocalStorage(1);

    // Now reload.
    await todoPage.page.reload();
    await todoPage.expectTodoText([TODO_ITEMS[0], TODO_ITEMS[1]]);
    await expect(firstTodoCheck).toBeChecked();
    await expect(todoPage.todoItems).toHaveClass(['completed', '']);
  });
});

test.describe('Routing', () => {
  test.beforeEach(async () => {
    await todoPage.addMultipleTodos(TODO_ITEMS);
    // make sure the app had a chance to save updated todos in storage
    // before navigating to a new view, otherwise the items can get lost :(
    // in some frameworks like Durandal
    await todoPage.checkTodosInLocalStorage(TODO_ITEMS[0]);
  });

  test('should allow me to display active items', async () => {
    await todoPage.toggleTodo(1);

    await todoPage.checkNumberOfCompletedTodosInLocalStorage(1);
    await todoPage.filterByActive();
    await todoPage.expectTodoItemsCount(2);
    await todoPage.expectTodoText([TODO_ITEMS[0], TODO_ITEMS[2]]);
  });

  test('should respect the back button', async () => {
    await todoPage.toggleTodo(1);

    await todoPage.checkNumberOfCompletedTodosInLocalStorage(1);

    await test.step('Showing all items', async () => {
      await todoPage.filterByAll();
      await todoPage.expectTodoItemsCount(3);
    });

    await test.step('Showing active items', async () => {
      await todoPage.filterByActive();
    });

    await test.step('Showing completed items', async () => {
      await todoPage.filterByCompleted();
    });

    await todoPage.expectTodoItemsCount(1);
    await todoPage.page.goBack();
    await todoPage.expectTodoItemsCount(2);
    await todoPage.page.goBack();
    await todoPage.expectTodoItemsCount(3);
  });

  test('should allow me to display completed items', async () => {
    await todoPage.toggleTodo(1);
    await todoPage.checkNumberOfCompletedTodosInLocalStorage(1);
    await todoPage.filterByCompleted();
    await todoPage.expectTodoItemsCount(1);
  });

  test('should allow me to display all items', async () => {
    await todoPage.toggleTodo(1);
    await todoPage.checkNumberOfCompletedTodosInLocalStorage(1);
    await todoPage.filterByActive();
    await todoPage.filterByCompleted();
    await todoPage.filterByAll();
    await todoPage.expectTodoItemsCount(3);
  });

  test('should highlight the currently applied filter', async () => {
    await todoPage.expectFilterToBeSelected('All');

    await todoPage.filterByActive();

    // Page change - active items.
    await todoPage.expectFilterToBeSelected('Active');
    await todoPage.filterByCompleted();

    // Page change - completed items.
    await todoPage.expectFilterToBeSelected('Completed');
  });
});

