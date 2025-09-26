
// TodoMVC Demo App Selectors
export const TodoMvcSelectors = {
  // Input Elements
  NewTodoInput: ["What needs to be done?", "placeholder", "New todo input field"] as [string, string, string],
  EditTodoInput: ["textbox", "role", "Edit todo input field", { name: "Edit" }] as [string, string, string, object],

  // Todo Items
  TodoItem: ["todo-item", "testid", "Todo item container"] as [string, string, string],
  TodoTitle: ["todo-title", "testid", "Todo title text"] as [string, string, string],
  TodoCheckbox: ["checkbox", "role", "Todo item checkbox"] as [string, string, string],
  TodoToggle: [".todo-list li .toggle", "css", "Todo toggle checkbox"] as [string, string, string],

  // Counters and Status
  TodoCount: ["todo-count", "testid", "Todo items counter"] as [string, string, string],

  // Controls
  MarkAllCompleteCheckbox: ["Mark all as complete", "label", "Mark all todos as complete checkbox"] as [string, string, string],
  ClearCompletedButton: ["button", "role", "Clear completed todos button", { name: "Clear completed" }] as [string, string, string, object],

  // Navigation Links
  AllFilterLink: ["link", "role", "Show all todos filter", { name: "All" }] as [string, string, string, object],
  ActiveFilterLink: ["link", "role", "Show active todos filter", { name: "Active" }] as [string, string, string, object],
  CompletedFilterLink: ["link", "role", "Show completed todos filter", { name: "Completed" }] as [string, string, string, object],

  // Text Content
  ThreeItemsLeftText: ["3 items left", "text", "Three items left counter text"] as [string, string, string],
};

// Code examples for selectors within the Accommodations section of the Draft IEP Document page
// export const N2Y_DraftIepDocument_Accommodations = {
//   FirstReadOnlyListItem: [":nth-match(div:nth-child(2) > .smartlist > .eds-textarea > .bullet-list > li > div > .list-item-readonly, 1)", "css", "First accommodations list item in read-only mode"] as [string, string, string],
//   SecoundAccommodationsListItem: ["div:nth-child(2) > .smartlist > .eds-textarea > .bullet-list > li:nth-child(2) > div", "css", "Second accommodations list item in read-only mode"] as [string, string, string],
//   FirstTextArea: [":nth-match(div:nth-child(2) > .smartlist > .eds-textarea, 1)", "css", "First accommodations text area container"] as [string, string, string],
//   CopyTextButton: ["role=button[name=\"Copy Text\"]", "css", "Copy Text button within accommodations section"] as [string, string, string],
//   DeleteTextButtonLocator: ["button", "role", "Delete button", { name: 'Delete Text' }] as [string, string, string, object],
//   DeleteConfirmationHeading: ["heading", "role", "Delete accommodations confirmation heading", { name: 'Delete accommodations?' }] as [string, string, string, object],
//   DeleteConfirmationText: ["This will delete all the", "text", "Delete confirmation description text"] as [string, string, string],
// };