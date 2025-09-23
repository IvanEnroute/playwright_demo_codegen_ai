import { type Locator, type Page, expect } from '@playwright/test';

export class TodoPage {
  readonly page: Page;
  readonly newTodoInput: Locator;
  readonly todoItems: Locator;
  readonly todoCount: Locator;
  readonly toggleAll: Locator;
  readonly clearCompletedButton: Locator;
  readonly allLink: Locator;
  readonly activeLink: Locator;
  readonly completedLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.newTodoInput = page.getByPlaceholder('What needs to be done?');
    this.todoItems = page.getByTestId('todo-item');
    this.todoCount = page.getByTestId('todo-count');
    this.toggleAll = page.getByLabel('Mark all as complete');
    this.clearCompletedButton = page.getByRole('button', { name: 'Clear completed' });
    this.allLink = page.getByRole('link', { name: 'All' });
    this.activeLink = page.getByRole('link', { name: 'Active' });
    this.completedLink = page.getByRole('link', { name: 'Completed' });
  }

  async goto() {
    await this.page.goto('https://demo.playwright.dev/todomvc');
  }

  async addTodo(text: string) {
    await this.newTodoInput.fill(text);
    await this.newTodoInput.press('Enter');
  }

  async addMultipleTodos(todos: readonly string[]) {
    for (const todo of todos) {
      await this.addTodo(todo);
    }
  }

  async toggleTodo(index: number) {
    await this.todoItems.nth(index).getByRole('checkbox').click();
  }

  async toggleAllTodos() {
    await this.toggleAll.check();
  }

  async untoggleAllTodos() {
    await this.toggleAll.uncheck();
  }

  async editTodo(index: number, newText: string) {
    const todoItem = this.todoItems.nth(index);
    await todoItem.dblclick();
    const editInput = todoItem.getByRole('textbox', { name: 'Edit' });
    await editInput.fill(newText);
    await editInput.press('Enter');
  }

  async editTodoAndBlur(index: number, newText: string) {
    const todoItem = this.todoItems.nth(index);
    await todoItem.dblclick();
    const editInput = todoItem.getByRole('textbox', { name: 'Edit' });
    await editInput.fill(newText);
    await editInput.dispatchEvent('blur');
  }

  async editTodoAndCancel(index: number, newText: string) {
    const todoItem = this.todoItems.nth(index);
    await todoItem.dblclick();
    const editInput = todoItem.getByRole('textbox', { name: 'Edit' });
    await editInput.fill(newText);
    await editInput.press('Escape');
  }

  async clearCompleted() {
    await this.clearCompletedButton.click();
  }

  async filterByAll() {
    await this.allLink.click();
  }

  async filterByActive() {
    await this.activeLink.click();
  }

  async filterByCompleted() {
    await this.completedLink.click();
  }

  getTodoTitle(index: number): Locator {
    return this.todoItems.nth(index).getByTestId('todo-title');
  }

  getTodoTitles(): Locator {
    return this.page.getByTestId('todo-title');
  }

  getTodoCheckbox(index: number): Locator {
    return this.todoItems.nth(index).getByRole('checkbox');
  }

  async expectTodoCount(count: number) {
    await expect(this.todoCount).toContainText(count.toString());
  }

  async expectTodoText(expectedTexts: string[]) {
    await expect(this.getTodoTitles()).toHaveText(expectedTexts);
  }

  async expectTodoToBeCompleted(index: number) {
    await expect(this.todoItems.nth(index)).toHaveClass('completed');
  }

  async expectTodoNotToBeCompleted(index: number) {
    await expect(this.todoItems.nth(index)).not.toHaveClass('completed');
  }

  async expectAllTodosToBeCompleted() {
    const todoCount = await this.todoItems.count();
    const completedClasses = Array(todoCount).fill('completed');
    await expect(this.todoItems).toHaveClass(completedClasses);
  }

  async expectAllTodosNotToBeCompleted() {
    const todoCount = await this.todoItems.count();
    const emptyClasses = Array(todoCount).fill('');
    await expect(this.todoItems).toHaveClass(emptyClasses);
  }

  async expectTodoItemsCount(count: number) {
    await expect(this.todoItems).toHaveCount(count);
  }

  async expectNewTodoInputToBeEmpty() {
    await expect(this.newTodoInput).toBeEmpty();
  }

  async expectToggleAllToBeChecked() {
    await expect(this.toggleAll).toBeChecked();
  }

  async expectToggleAllNotToBeChecked() {
    await expect(this.toggleAll).not.toBeChecked();
  }

  async expectClearCompletedToBeVisible() {
    await expect(this.clearCompletedButton).toBeVisible();
  }

  async expectClearCompletedToBeHidden() {
    await expect(this.clearCompletedButton).toBeHidden();
  }

  async expectFilterToBeSelected(filter: 'All' | 'Active' | 'Completed') {
    const linkMap = {
      'All': this.allLink,
      'Active': this.activeLink,
      'Completed': this.completedLink
    };
    await expect(linkMap[filter]).toHaveClass('selected');
  }

  async expectEditingControlsToBeHidden(index: number) {
    const todoItem = this.todoItems.nth(index);
    await expect(todoItem.getByRole('checkbox')).not.toBeVisible();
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