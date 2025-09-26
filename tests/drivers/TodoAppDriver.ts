import { Page, expect } from '@playwright/test';

export class TodoAppDriver {
  private page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async navigateToApp() {
    await this.page.goto('https://demo.playwright.dev/todomvc');
  }

  async addTodo(text: string) {
    const newTodo = this.page.getByPlaceholder('What needs to be done?');
    await newTodo.fill(text);
    await newTodo.press('Enter');
  }

  async addMultipleTodos(todos: readonly string[]) {
    for (const todo of todos) {
      await this.addTodo(todo);
    }
  }

  async toggleTodo(index: number) {
    await this.page.getByTestId('todo-item').nth(index).getByRole('checkbox').click();
  }

  async editTodo(index: number, newText: string) {
    const todoItem = this.page.getByTestId('todo-item').nth(index);
    await todoItem.dblclick();
    const editBox = todoItem.getByRole('textbox', { name: 'Edit' });
    await editBox.fill(newText);
    await editBox.press('Enter');
  }

  async deleteTodo(index: number) {
    const todoItem = this.page.getByTestId('todo-item').nth(index);
    await todoItem.hover();
    await todoItem.getByRole('button', { name: 'Delete' }).click();
  }

  async toggleAllTodos() {
    await this.page.getByLabel('Mark all as complete').click();
  }

  async clearCompleted() {
    await this.page.getByRole('button', { name: 'Clear completed' }).click();
  }

  async clickFilter(filter: 'All' | 'Active' | 'Completed') {
    await this.page.getByRole('link', { name: filter }).click();
  }

  async expectTodoCount(count: number) {
    await expect(this.page.getByTestId('todo-item')).toHaveCount(count);
  }

  async expectTodoTexts(texts: string[]) {
    await expect(this.page.getByTestId('todo-title')).toHaveText(texts);
  }

  async expectTodoAtIndex(index: number, text: string) {
    await expect(this.page.getByTestId('todo-title').nth(index)).toHaveText(text);
  }

  async expectTodoCompleted(index: number, completed: boolean = true) {
    const todoItem = this.page.getByTestId('todo-item').nth(index);
    if (completed) {
      await expect(todoItem).toHaveClass('completed');
    } else {
      await expect(todoItem).not.toHaveClass('completed');
    }
  }

  async expectTodosCompleted(indices: number[]) {
    const expectedClasses = [];
    const todoItems = this.page.getByTestId('todo-item');
    const count = await todoItems.count();

    for (let i = 0; i < count; i++) {
      expectedClasses.push(indices.includes(i) ? 'completed' : '');
    }

    await expect(todoItems).toHaveClass(expectedClasses);
  }

  async expectCounterText(text: string) {
    await expect(this.page.getByTestId('todo-count')).toContainText(text);
  }

  async expectInputEmpty() {
    await expect(this.page.getByPlaceholder('What needs to be done?')).toBeEmpty();
  }

  async expectClearCompletedVisible(visible: boolean = true) {
    const button = this.page.getByRole('button', { name: 'Clear completed' });
    if (visible) {
      await expect(button).toBeVisible();
    } else {
      await expect(button).toBeHidden();
    }
  }

  async expectToggleAllChecked(checked: boolean = true) {
    const toggleAll = this.page.getByLabel('Mark all as complete');
    if (checked) {
      await expect(toggleAll).toBeChecked();
    } else {
      await expect(toggleAll).not.toBeChecked();
    }
  }

  async expectFilterSelected(filter: 'All' | 'Active' | 'Completed') {
    await expect(this.page.getByRole('link', { name: filter })).toHaveClass('selected');
  }

  async expectEditingHidden(index: number) {
    const todoItem = this.page.getByTestId('todo-item').nth(index);
    await expect(todoItem.getByRole('checkbox')).not.toBeVisible();
    await expect(todoItem.locator('label')).not.toBeVisible();
  }

  async editTodoWithBlur(index: number, newText: string) {
    const todoItem = this.page.getByTestId('todo-item').nth(index);
    await todoItem.dblclick();
    const editBox = todoItem.getByRole('textbox', { name: 'Edit' });
    await editBox.fill(newText);
    await editBox.dispatchEvent('blur');
  }

  async editTodoWithEscape(index: number, newText: string) {
    const todoItem = this.page.getByTestId('todo-item').nth(index);
    await todoItem.dblclick();
    const editBox = todoItem.getByRole('textbox', { name: 'Edit' });
    await editBox.fill(newText);
    await editBox.press('Escape');
  }

  async expectEditBoxValue(index: number, value: string) {
    const todoItem = this.page.getByTestId('todo-item').nth(index);
    await expect(todoItem.getByRole('textbox', { name: 'Edit' })).toHaveValue(value);
  }

  async goBack() {
    await this.page.goBack();
  }

  async reload() {
    await this.page.reload();
  }

  async checkNumberOfTodosInLocalStorage(expected: number) {
    return await this.page.waitForFunction(e => {
      return JSON.parse(localStorage['react-todos']).length === e;
    }, expected);
  }

  async checkNumberOfCompletedTodosInLocalStorage(expected: number) {
    return await this.page.waitForFunction(e => {
      return JSON.parse(localStorage['react-todos']).filter((todo: any) => todo.completed).length === e;
    }, expected);
  }

  async checkTodosInLocalStorage(title: string) {
    return await this.page.waitForFunction(t => {
      return JSON.parse(localStorage['react-todos']).map((todo: any) => todo.title).includes(t);
    }, title);
  }
}