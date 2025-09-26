import { test, expect, type Page } from '@playwright/test';
import * as common_functions from '../common/commonFuntions';
import { TodoMvcSelectors } from '../common/selectors';

test.beforeEach(async ({ page }) => {
  await page.goto('https://demo.playwright.dev/todomvc');
});

const TODO_ITEMS = [
  'buy some cheese',
  'feed the cat',
  'book a doctors appointment'
] as const;

test.describe('New Todo', () => {
  test('should allow me to add todo items', async ({ page }) => {
    // create a new todo locator
    const newTodo = await common_functions.getElement(page, TodoMvcSelectors.NewTodoInput);
    if (!newTodo) throw new Error("New todo input not found");

    // Create 1st todo.
    await newTodo.fill(TODO_ITEMS[0]);
    await newTodo.press('Enter');

    // Make sure the list only has one todo item.
    const todoTitles = await common_functions.getElement(page, TodoMvcSelectors.TodoTitle);
    if (!todoTitles) throw new Error("Todo titles not found");
    await expect(todoTitles).toHaveText([
      TODO_ITEMS[0]
    ]);

    // Create 2nd todo.
    await newTodo.fill(TODO_ITEMS[1]);
    await newTodo.press('Enter');

    // Make sure the list now has two todo items.
    await expect(todoTitles).toHaveText([
      TODO_ITEMS[0],
      TODO_ITEMS[1]
    ]);

    await checkNumberOfTodosInLocalStorage(page, 2);
  });

  test('should clear text input field when an item is added', async ({ page }) => {
    // create a new todo locator
    const newTodo = await common_functions.getElement(page, TodoMvcSelectors.NewTodoInput);
    if (!newTodo) throw new Error("New todo input not found");

    // Create one todo item.
    await newTodo.fill(TODO_ITEMS[0]);
    await newTodo.press('Enter');

    // Check that input is empty.
    await expect(newTodo).toBeEmpty();
    await checkNumberOfTodosInLocalStorage(page, 1);
  });

  test('should append new items to the bottom of the list', async ({ page }) => {
    // Create 3 items.
    await createDefaultTodos(page);

    // create a todo count locator
    const todoCount = await common_functions.getElement(page, TodoMvcSelectors.TodoCount);
    if (!todoCount) throw new Error("Todo count not found");

    const threeItemsText = await common_functions.getElement(page, TodoMvcSelectors.ThreeItemsLeftText);
    if (!threeItemsText) throw new Error("Three items text not found");

    // Check test using different methods.
    await expect(threeItemsText).toBeVisible();
    await expect(todoCount).toHaveText('3 items left');
    await expect(todoCount).toContainText('3');
    await expect(todoCount).toHaveText(/3/);

    // Check all items in one call.
    const todoTitles = await common_functions.getElement(page, TodoMvcSelectors.TodoTitle);
    if (!todoTitles) throw new Error("Todo titles not found");
    await expect(todoTitles).toHaveText(TODO_ITEMS);
    await checkNumberOfTodosInLocalStorage(page, 3);
  });
});

test.describe('Mark all as completed', () => {
  test.beforeEach(async ({ page }) => {
    await createDefaultTodos(page);
    await checkNumberOfTodosInLocalStorage(page, 3);
  });

  test.afterEach(async ({ page }) => {
    await checkNumberOfTodosInLocalStorage(page, 3);
  });

  test('should allow me to mark all items as completed', async ({ page }) => {
    // Complete all todos.
    const markAllComplete = await common_functions.getElement(page, TodoMvcSelectors.MarkAllCompleteCheckbox);
    if (!markAllComplete) throw new Error("Mark all complete checkbox not found");
    await markAllComplete.check();

    // Ensure all todos have 'completed' class.
    const todoItems = await common_functions.getElement(page, TodoMvcSelectors.TodoItem);
    if (!todoItems) throw new Error("Todo items not found");
    await expect(todoItems).toHaveClass(['completed', 'completed', 'completed']);
    await checkNumberOfCompletedTodosInLocalStorage(page, 3);
  });

  test('should allow me to clear the complete state of all items', async ({ page }) => {
    const toggleAll = await common_functions.getElement(page, TodoMvcSelectors.MarkAllCompleteCheckbox);
    if (!toggleAll) throw new Error("Mark all complete checkbox not found");
    // Check and then immediately uncheck.
    await toggleAll.check();
    await toggleAll.uncheck();

    // Should be no completed classes.
    const todoItems = await common_functions.getElement(page, TodoMvcSelectors.TodoItem);
    if (!todoItems) throw new Error("Todo items not found");
    await expect(todoItems).toHaveClass(['', '', '']);
  });

  test('complete all checkbox should update state when items are completed / cleared', async ({ page }) => {
    const toggleAll = await common_functions.getElement(page, TodoMvcSelectors.MarkAllCompleteCheckbox);
    if (!toggleAll) throw new Error("Mark all complete checkbox not found");
    await toggleAll.check();
    await expect(toggleAll).toBeChecked();
    await checkNumberOfCompletedTodosInLocalStorage(page, 3);

    // Uncheck first todo.
    const todoItems = await common_functions.getElement(page, TodoMvcSelectors.TodoItem);
    if (!todoItems) throw new Error("Todo items not found");
    const firstTodo = todoItems.nth(0);
    const firstCheckbox = firstTodo.getByRole('checkbox');
    await firstCheckbox.uncheck();

    // Reuse toggleAll locator and make sure its not checked.
    await expect(toggleAll).not.toBeChecked();

    await firstCheckbox.check();
    await checkNumberOfCompletedTodosInLocalStorage(page, 3);

    // Assert the toggle all is checked again.
    await expect(toggleAll).toBeChecked();
  });
});

test.describe('Item', () => {

  test('should allow me to mark items as complete', async ({ page }) => {
    // create a new todo locator
    const newTodo = await common_functions.getElement(page, TodoMvcSelectors.NewTodoInput);
    if (!newTodo) throw new Error("New todo input not found");

    // Create two items.
    for (const item of TODO_ITEMS.slice(0, 2)) {
      await newTodo.fill(item);
      await newTodo.press('Enter');
    }

    // Check first item.
    const todoItems = await common_functions.getElement(page, TodoMvcSelectors.TodoItem);
    if (!todoItems) throw new Error("Todo items not found");
    const firstTodo = todoItems.nth(0);
    const firstCheckbox = firstTodo.getByRole('checkbox');
    await firstCheckbox.check();
    await expect(firstTodo).toHaveClass('completed');

    // Check second item.
    const secondTodo = todoItems.nth(1);
    await expect(secondTodo).not.toHaveClass('completed');
    const secondCheckbox = secondTodo.getByRole('checkbox');
    await secondCheckbox.check();

    // Assert completed class.
    await expect(firstTodo).toHaveClass('completed');
    await expect(secondTodo).toHaveClass('completed');
  });

  test('should allow me to un-mark items as complete', async ({ page }) => {
    // create a new todo locator
    const newTodo = await common_functions.getElement(page, TodoMvcSelectors.NewTodoInput);
    if (!newTodo) throw new Error("New todo input not found");

    // Create two items.
    for (const item of TODO_ITEMS.slice(0, 2)) {
      await newTodo.fill(item);
      await newTodo.press('Enter');
    }

    const todoItems = await common_functions.getElement(page, TodoMvcSelectors.TodoItem);
    if (!todoItems) throw new Error("Todo items not found");
    const firstTodo = todoItems.nth(0);
    const secondTodo = todoItems.nth(1);
    const firstTodoCheckbox = firstTodo.getByRole('checkbox');

    await firstTodoCheckbox.check();
    await expect(firstTodo).toHaveClass('completed');
    await expect(secondTodo).not.toHaveClass('completed');
    await checkNumberOfCompletedTodosInLocalStorage(page, 1);

    await firstTodoCheckbox.uncheck();
    await expect(firstTodo).not.toHaveClass('completed');
    await expect(secondTodo).not.toHaveClass('completed');
    await checkNumberOfCompletedTodosInLocalStorage(page, 0);
  });

  test('should allow me to edit an item', async ({ page }) => {
    await createDefaultTodos(page);

    const todoItems = await common_functions.getElement(page, TodoMvcSelectors.TodoItem);
    if (!todoItems) throw new Error("Todo items not found");
    const secondTodo = todoItems.nth(1);
    await secondTodo.dblclick();
    const editInput = secondTodo.getByRole('textbox', { name: 'Edit' });
    await expect(editInput).toHaveValue(TODO_ITEMS[1]);
    await editInput.fill('buy some sausages');
    await editInput.press('Enter');

    // Explicitly assert the new text value.
    await expect(todoItems).toHaveText([
      TODO_ITEMS[0],
      'buy some sausages',
      TODO_ITEMS[2]
    ]);
    await checkTodosInLocalStorage(page, 'buy some sausages');
  });
});

test.describe('Editing', () => {
  test.beforeEach(async ({ page }) => {
    await createDefaultTodos(page);
    await checkNumberOfTodosInLocalStorage(page, 3);
  });

  test('should hide other controls when editing', async ({ page }) => {
    const todoItems = await common_functions.getElement(page, TodoMvcSelectors.TodoItem);
    if (!todoItems) throw new Error("Todo items not found");
    const todoItem = todoItems.nth(1);
    await todoItem.dblclick();
    const checkbox = todoItem.getByRole('checkbox');
    await expect(checkbox).not.toBeVisible();
    await expect(todoItem.locator('label', {
      hasText: TODO_ITEMS[1],
    })).not.toBeVisible();
    await checkNumberOfTodosInLocalStorage(page, 3);
  });

  test('should save edits on blur', async ({ page }) => {
    const todoItems = await common_functions.getElement(page, TodoMvcSelectors.TodoItem);
    if (!todoItems) throw new Error("Todo items not found");
    await todoItems.nth(1).dblclick();
    const editInput = todoItems.nth(1).getByRole('textbox', { name: 'Edit' });
    await editInput.fill('buy some sausages');
    await editInput.dispatchEvent('blur');

    await expect(todoItems).toHaveText([
      TODO_ITEMS[0],
      'buy some sausages',
      TODO_ITEMS[2],
    ]);
    await checkTodosInLocalStorage(page, 'buy some sausages');
  });

  test('should trim entered text', async ({ page }) => {
    const todoItems = await common_functions.getElement(page, TodoMvcSelectors.TodoItem);
    if (!todoItems) throw new Error("Todo items not found");
    await todoItems.nth(1).dblclick();
    const editInput = todoItems.nth(1).getByRole('textbox', { name: 'Edit' });
    await editInput.fill('    buy some sausages    ');
    await editInput.press('Enter');

    await expect(todoItems).toHaveText([
      TODO_ITEMS[0],
      'buy some sausages',
      TODO_ITEMS[2],
    ]);
    await checkTodosInLocalStorage(page, 'buy some sausages');
  });

  test('should remove the item if an empty text string was entered', async ({ page }) => {
    const todoItems = await common_functions.getElement(page, TodoMvcSelectors.TodoItem);
    if (!todoItems) throw new Error("Todo items not found");
    await todoItems.nth(1).dblclick();
    const editInput = todoItems.nth(1).getByRole('textbox', { name: 'Edit' });
    await editInput.fill('');
    await editInput.press('Enter');

    await expect(todoItems).toHaveText([
      TODO_ITEMS[0],
      TODO_ITEMS[2],
    ]);
  });

  test('should cancel edits on escape', async ({ page }) => {
    const todoItems = await common_functions.getElement(page, TodoMvcSelectors.TodoItem);
    if (!todoItems) throw new Error("Todo items not found");
    await todoItems.nth(1).dblclick();
    const editInput = todoItems.nth(1).getByRole('textbox', { name: 'Edit' });
    await editInput.fill('buy some sausages');
    await editInput.press('Escape');
    await expect(todoItems).toHaveText(TODO_ITEMS);
  });
});

test.describe('Counter', () => {
  test('should display the current number of todo items', async ({ page }) => {
    // create a new todo locator
    const newTodo = await common_functions.getElement(page, TodoMvcSelectors.NewTodoInput);
    if (!newTodo) throw new Error("New todo input not found");

    // create a todo count locator
    const todoCount = await common_functions.getElement(page, TodoMvcSelectors.TodoCount);
    if (!todoCount) throw new Error("Todo count not found");

    await newTodo.fill(TODO_ITEMS[0]);
    await newTodo.press('Enter');

    await expect(todoCount).toContainText('1');

    await newTodo.fill(TODO_ITEMS[1]);
    await newTodo.press('Enter');
    await expect(todoCount).toContainText('2');

    await checkNumberOfTodosInLocalStorage(page, 2);
  });
});

test.describe('Clear completed button', () => {
  test.beforeEach(async ({ page }) => {
    await createDefaultTodos(page);
  });

  test('should display the correct text', async ({ page }) => {
    const todoToggle = await common_functions.getElement(page, TodoMvcSelectors.TodoToggle);
    if (!todoToggle) throw new Error("Todo toggle not found");
    await todoToggle.first().check();
    const clearCompletedBtn = await common_functions.getElement(page, TodoMvcSelectors.ClearCompletedButton);
    if (!clearCompletedBtn) throw new Error("Clear completed button not found");
    await expect(clearCompletedBtn).toBeVisible();
  });

  test('should remove completed items when clicked', async ({ page }) => {
    const todoItems = await common_functions.getElement(page, TodoMvcSelectors.TodoItem);
    if (!todoItems) throw new Error("Todo items not found");
    const checkbox = todoItems.nth(1).getByRole('checkbox');
    await checkbox.check();
    const clearCompletedBtn = await common_functions.getElement(page, TodoMvcSelectors.ClearCompletedButton);
    if (!clearCompletedBtn) throw new Error("Clear completed button not found");
    await clearCompletedBtn.click();
    await expect(todoItems).toHaveCount(2);
    await expect(todoItems).toHaveText([TODO_ITEMS[0], TODO_ITEMS[2]]);
  });

  test('should be hidden when there are no items that are completed', async ({ page }) => {
    const todoToggle = await common_functions.getElement(page, TodoMvcSelectors.TodoToggle);
    if (!todoToggle) throw new Error("Todo toggle not found");
    await todoToggle.first().check();
    const clearCompletedBtn = await common_functions.getElement(page, TodoMvcSelectors.ClearCompletedButton);
    if (!clearCompletedBtn) throw new Error("Clear completed button not found");
    await clearCompletedBtn.click();
    await expect(clearCompletedBtn).toBeHidden();
  });
});

test.describe('Persistence', () => {
  test('should persist its data', async ({ page }) => {
    // create a new todo locator
    const newTodo = await common_functions.getElement(page, TodoMvcSelectors.NewTodoInput);
    if (!newTodo) throw new Error("New todo input not found");

    for (const item of TODO_ITEMS.slice(0, 2)) {
      await newTodo.fill(item);
      await newTodo.press('Enter');
    }

    const todoItems = await common_functions.getElement(page, TodoMvcSelectors.TodoItem);
    if (!todoItems) throw new Error("Todo items not found");
    const firstTodoCheck = todoItems.nth(0).getByRole('checkbox');
    await firstTodoCheck.check();
    await expect(todoItems).toHaveText([TODO_ITEMS[0], TODO_ITEMS[1]]);
    await expect(firstTodoCheck).toBeChecked();
    await expect(todoItems).toHaveClass(['completed', '']);

    // Ensure there is 1 completed item.
    await checkNumberOfCompletedTodosInLocalStorage(page, 1);

    // Now reload.
    await page.reload();
    await expect(todoItems).toHaveText([TODO_ITEMS[0], TODO_ITEMS[1]]);
    await expect(firstTodoCheck).toBeChecked();
    await expect(todoItems).toHaveClass(['completed', '']);
  });
});

test.describe('Routing', () => {
  test.beforeEach(async ({ page }) => {
    await createDefaultTodos(page);
    // make sure the app had a chance to save updated todos in storage
    // before navigating to a new view, otherwise the items can get lost :(
    // in some frameworks like Durandal
    await checkTodosInLocalStorage(page, TODO_ITEMS[0]);
  });

  test('should allow me to display active items', async ({ page }) => {
    const todoItem = await common_functions.getElement(page, TodoMvcSelectors.TodoItem);
    if (!todoItem) throw new Error("Todo items not found");
    const checkbox = todoItem.nth(1).getByRole('checkbox');
    await checkbox.check();

    await checkNumberOfCompletedTodosInLocalStorage(page, 1);
    const activeLink = await common_functions.getElement(page, TodoMvcSelectors.ActiveFilterLink);
    if (!activeLink) throw new Error("Active filter link not found");
    await activeLink.click();
    await expect(todoItem).toHaveCount(2);
    await expect(todoItem).toHaveText([TODO_ITEMS[0], TODO_ITEMS[2]]);
  });

  test('should respect the back button', async ({ page }) => {
    const todoItem = await common_functions.getElement(page, TodoMvcSelectors.TodoItem);
    if (!todoItem) throw new Error("Todo items not found");
    const checkbox = todoItem.nth(1).getByRole('checkbox');
    await checkbox.check();

    await checkNumberOfCompletedTodosInLocalStorage(page, 1);

    await test.step('Showing all items', async () => {
      const allLink = await common_functions.getElement(page, TodoMvcSelectors.AllFilterLink);
      if (!allLink) throw new Error("All filter link not found");
      await allLink.click();
      await expect(todoItem).toHaveCount(3);
    });

    await test.step('Showing active items', async () => {
      const activeLink = await common_functions.getElement(page, TodoMvcSelectors.ActiveFilterLink);
      if (!activeLink) throw new Error("Active filter link not found");
      await activeLink.click();
    });

    await test.step('Showing completed items', async () => {
      const completedLink = await common_functions.getElement(page, TodoMvcSelectors.CompletedFilterLink);
      if (!completedLink) throw new Error("Completed filter link not found");
      await completedLink.click();
    });

    await expect(todoItem).toHaveCount(1);
    await page.goBack();
    await expect(todoItem).toHaveCount(2);
    await page.goBack();
    await expect(todoItem).toHaveCount(3);
  });

  test('should allow me to display completed items', async ({ page }) => {
    const todoItems = await common_functions.getElement(page, TodoMvcSelectors.TodoItem);
    if (!todoItems) throw new Error("Todo items not found");
    const checkbox = todoItems.nth(1).getByRole('checkbox');
    await checkbox.check();
    await checkNumberOfCompletedTodosInLocalStorage(page, 1);
    const completedLink = await common_functions.getElement(page, TodoMvcSelectors.CompletedFilterLink);
    if (!completedLink) throw new Error("Completed filter link not found");
    await completedLink.click();
    await expect(todoItems).toHaveCount(1);
  });

  test('should allow me to display all items', async ({ page }) => {
    const todoItems = await common_functions.getElement(page, TodoMvcSelectors.TodoItem);
    if (!todoItems) throw new Error("Todo items not found");
    const checkbox = todoItems.nth(1).getByRole('checkbox');
    await checkbox.check();
    await checkNumberOfCompletedTodosInLocalStorage(page, 1);
    const activeLink = await common_functions.getElement(page, TodoMvcSelectors.ActiveFilterLink);
    if (!activeLink) throw new Error("Active filter link not found");
    await activeLink.click();
    const completedLink = await common_functions.getElement(page, TodoMvcSelectors.CompletedFilterLink);
    if (!completedLink) throw new Error("Completed filter link not found");
    await completedLink.click();
    const allLink = await common_functions.getElement(page, TodoMvcSelectors.AllFilterLink);
    if (!allLink) throw new Error("All filter link not found");
    await allLink.click();
    await expect(todoItems).toHaveCount(3);
  });

  test('should highlight the currently applied filter', async ({ page }) => {
    const allLink = await common_functions.getElement(page, TodoMvcSelectors.AllFilterLink);
    if (!allLink) throw new Error("All filter link not found");
    await expect(allLink).toHaveClass('selected');

    //create locators for active and completed links
    const activeLink = await common_functions.getElement(page, TodoMvcSelectors.ActiveFilterLink);
    if (!activeLink) throw new Error("Active filter link not found");
    const completedLink = await common_functions.getElement(page, TodoMvcSelectors.CompletedFilterLink);
    if (!completedLink) throw new Error("Completed filter link not found");
    await activeLink.click();

    // Page change - active items.
    await expect(activeLink).toHaveClass('selected');
    await completedLink.click();

    // Page change - completed items.
    await expect(completedLink).toHaveClass('selected');
  });
});

async function createDefaultTodos(page: Page) {
  // create a new todo locator
  const newTodo = await common_functions.getElement(page, TodoMvcSelectors.NewTodoInput);
  if (!newTodo) throw new Error("New todo input not found");

  for (const item of TODO_ITEMS) {
    await newTodo.fill(item);
    await newTodo.press('Enter');
  }
}

async function checkNumberOfTodosInLocalStorage(page: Page, expected: number) {
  return await page.waitForFunction(e => {
    return JSON.parse(localStorage['react-todos']).length === e;
  }, expected);
}

async function checkNumberOfCompletedTodosInLocalStorage(page: Page, expected: number) {
  return await page.waitForFunction(e => {
    return JSON.parse(localStorage['react-todos']).filter((todo: any) => todo.completed).length === e;
  }, expected);
}

async function checkTodosInLocalStorage(page: Page, title: string) {
  return await page.waitForFunction(t => {
    return JSON.parse(localStorage['react-todos']).map((todo: any) => todo.title).includes(t);
  }, title);
}
