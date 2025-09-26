/* eslint-disable no-undef */
/* eslint-disable func-names */
/* eslint-disable no-shadow */
/* eslint-disable no-console */
import test, { Page, Locator, TestInfo, errors, expect} from '@playwright/test';

// Type definitions for better type safety - simplified and flexible
type ElementSelectorOptions = {
  [key: string]: any; // Allow any options to be passed through to Playwright methods
};
type ElementSelector = 
  | [string, string, string] 
  | [string, string, string, ElementSelectorOptions];

/**
 * Get a single element from the page based on the selector using various Playwright methods
 * @param page Playwright page object
 * @param elementSelector Selector in format [value, type, description] or [value, type, description, options]
 * @param nofail Whether to throw an error if the element is not found
 * @param wait Time to wait for the element in ms
 * @param testInfo Test info for attaching details to the report
 * @returns Locator for the element or null if not found and nofail is true
 * 
 * @example
 * // Legacy CSS/XPath (auto-detected)
 * await getElement(page, ["#submit-btn", "css", "Submit button"])
 * 
 * // Accessibility-based selection
 * await getElement(page, ["button", "role", "Submit button", { name: "Submit" }])
 */
export async function getElement(page: Page, elementSelector: ElementSelector, nofail: boolean = false, wait: number = 10000, testInfo?: TestInfo): Promise<Locator | null> {
  const [value, type, description, options] = elementSelector;
  let locator: Locator;

  try {
    switch (type.toLowerCase()) {
      // Traditional CSS/XPath selectors (auto-detected by Playwright)
      case "css":
      case "xpath":
      case "locator": // see https://playwright.dev/docs/other-locators
        locator = page.locator(value, options);
        break;
      case "id":
        locator = page.locator(`#${value}`, options);
        break;
      case "class":
        locator = page.locator(`.${value}`, options);
        break;
      case "name":
        locator = page.locator(`[name="${value}"]`, options);
        break;
      // Playwright's semantic selectors - pass options directly
      case "role":
        locator = page.getByRole(value as any, options);
        break;
      case "text":
        locator = page.getByText(value, options);
        break;
      case "label":
        locator = page.getByLabel(value, options);
        break;
      case "testid":
      case "data-testid":
        locator = page.getByTestId(value);
        break;
      case "placeholder":
        locator = page.getByPlaceholder(value, options);
        break;  
      case "alttext":
      case "alt":
        locator = page.getByAltText(value, options);
        break;
      case "title":
        locator = page.getByTitle(value, options);
        break;
      default:
        throw new Error(`Selector type not supported: ${type}. Supported types: css, xpath, id, class, name, role, text, label, testid, placeholder, alttext, title`);
    }
    // Always get first element for consistency
    locator = locator.first();
  } catch (selectorError) {
    throw new Error(`Failed to create locator for ${description}: ${(selectorError as Error).message}. Selector: [${value}, ${type}, ${description}]`);
  }
  let elementFound = true;
  
  await test.step(`Wait for element: ${description ?? 'element'} — type: ${type}, value: ${value}`, async () => {
    try {
      await locator.waitFor({ state: 'attached', timeout: wait });
    } catch (e) {
      const isTimeout = e instanceof errors.TimeoutError || (e as Error)?.name === 'TimeoutError';
      if (nofail && isTimeout) {
        
        if (testInfo) {
          await testInfo.attach('Handled TimeoutError in getElement', {
            body: `Element not found: ${JSON.stringify(elementSelector)}\nError: ${e}`,
            contentType: 'text/plain',
          });
        }
        console.log(`Couldn't find element for ${description ?? 'element'} — type: ${type}, value: ${value}`);
        elementFound = false;
      } else {
        throw new Error(`Couldn't find ${description ?? 'element'} — type: ${type}, value: ${value}. Error: ${(e as Error).message}`);
      }
    }
  });
  return elementFound ? locator : null;
}


// Get multiple elements from the page based on the selector using various Playwright methods
export async function getElements(page: Page, elementSelector: ElementSelector, nofail: boolean = false, wait: number = 10000, testInfo?: TestInfo): Promise<Locator[]> {
  const [value, type, description, options] = elementSelector;
  let baseLocator: Locator;
  try {
    // Use the same logic as getElement but don't call .first()
    switch (type.toLowerCase()) {
      case "css":
      case "xpath":
      case "locator":
        baseLocator = page.locator(value, options);
        break;
      case "id":
        baseLocator = page.locator(`#${value}`, options);
        break;     
      case "class":
        baseLocator = page.locator(`.${value}`, options);
        break;     
      case "name":
        baseLocator = page.locator(`[name="${value}"]`, options);
        break;    
      case "role":
        baseLocator = page.getByRole(value as any, options);
        break;      
      case "text":
        baseLocator = page.getByText(value, options);
        break;     
      case "label":
        baseLocator = page.getByLabel(value, options);
        break;   
      case "testid":
      case "data-testid":
        baseLocator = page.getByTestId(value);
        break;      
      case "placeholder":
        baseLocator = page.getByPlaceholder(value, options);
        break;    
      case "alttext":
      case "alt":
        baseLocator = page.getByAltText(value, options);
        break;    
      case "title":
        baseLocator = page.getByTitle(value, options);
        break;   
      default:
        throw new Error(`Selector type not supported: ${type}`);
    }
  } catch (selectorError) {
    throw new Error(`Failed to create locator for ${description}: ${(selectorError as Error).message}`);
  }

  let elementsFound = true;

  await test.step(`Wait for elements: ${description ?? 'element'} — type: ${type}, value: ${value}`, async () => {
    try {
      await baseLocator.first().waitFor({ state: 'attached', timeout: wait });
    } catch (e) {
      const isTimeout = e instanceof errors.TimeoutError || (e as Error)?.name === 'TimeoutError';
      if (nofail && isTimeout) {
     
        if (testInfo) {
          await testInfo.attach('Handled TimeoutError in getElements', {
            body: `Element not found: ${JSON.stringify(elementSelector)}\nError: ${e}`,
            contentType: 'text/plain',
          });
        }
        console.log(`Couldn't find elements for ${description ?? 'element'} — type: ${type}, value: ${value}`);
        elementsFound = false;
      } else {
        throw new Error(`Couldn't find ${description ?? 'element'} — type: ${type}, value: ${value}. Error: ${(e as Error).message}`);
      }
    }
  });

  // If no elements were found and nofail is true, return empty array
  if (!elementsFound) {
    return [];
  }
  
  // Otherwise collect all matching elements
  const count = await baseLocator.count();
  const locators: Locator[] = [];
  for (let i = 0; i < count; i++) {
    locators.push(baseLocator.nth(i));
  }

  return locators;
}

/**
 * Checks if an element is visible on the page
 * @param page Playwright page object
 * @param elementSelector Selector in format [value, type, description] or [value, type, description, options]
 * @param wait Time to wait for the element in ms
 * @returns True if the element is visible, false otherwise
 */
export async function isElementVisible(
  page: Page, 
  elementSelector: ElementSelector,
  wait: number = 5000
): Promise<boolean> {
  try {
    const element = await getElement(page, elementSelector, true, wait);
    if (!element) return false;
    
    return await element.isVisible();
  } catch (e) {
    return false;
  }
}

/**
 * Waits for a specific amount of time
 * @param ms Time to wait in milliseconds
 */
export async function waitFor(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Captures screenshots of all pages in a browser context when an error occurs
 * @param context The browser context containing the pages
 * @param screenshotDir The directory where screenshots will be saved
 * @param testInfo The Playwright TestInfo object for attaching screenshots to the report
 */
export async function captureErrorScreenshots(context: any, screenshotDir: string, testInfo?: any): Promise<void> {
  if (!context) return;
  
  // Check if context.pages is a function or already an array
  const pages = typeof context.pages === 'function' ? context.pages() : context.pages;
  if (!pages || !Array.isArray(pages)) {
    console.log('No pages available to capture screenshots');
    return;
  }
  
  for (let i = 0; i < pages.length; i++) {
    try {
      const page = pages[i];
      if (page && !page.isClosed()) {
        const errorPath = `${screenshotDir}/error-state-page${i}-${Date.now()}.png`;
        
        // Add timeout protection for screenshot operations
        interface ScreenshotResult {
          buffer: Buffer | null;
          error?: Error;
        }

        try {
          // Increase the timeout value for the screenshot operation
          const screenshotBuffer = await page.screenshot({ 
            path: errorPath, 
            timeout: 15000 // Increased from 5000ms to 15000ms
          }).catch((e: Error): Buffer | null => {
            console.log(`Timeout or error taking screenshot for page ${i}:`, e);
            return null;
          });
          
          // Only attach if screenshot was successful and testInfo is provided
          if (screenshotBuffer && testInfo) {
            try {
              await testInfo.attach(`error-state-page${i}`, {
                path: errorPath,
                contentType: 'image/png'
              });
            } catch (attachError) {
              console.log(`Error attaching screenshot for page ${i}:`, attachError);
            }
          }
        } catch (screenshotError) {
          console.log(`Failed to take screenshot for page ${i}:`, screenshotError);
        }
      }
    } catch (e) {
      console.log(`Error handling screenshot for page ${i}:`, e);
    }
  }
}

/**
 * Create a locator from a selector tuple with optional text matching
 * @param page Playwright page object
 * @param elementSelector Selector in format [value, type, description] or [value, type, description, options]
 * @param returnFirstOnly Whether to return only the first matching element
 * @param textToSearch Optional text to search for within elements
 * @param hasExactText Whether textToSearch should be an exact match
 * @returns Locator for the element(s)
 */
export async function createLocator(
  page: Page, 
  elementSelector: ElementSelector, 
  returnFirstOnly?: boolean, 
  textToSearch?: string, 
  hasExactText?: boolean
): Promise<Locator> {
  const [value, type, description, options] = elementSelector;
  
  try {
    // Create the base locator using the same logic as getElement but without .first()
    let locator: Locator;
    
    switch (type.toLowerCase()) {
      case "css":
      case "xpath":
      case "locator":
        locator = page.locator(value, options);
        break;
      case "id":
        locator = page.locator(`#${value}`, options);
        break;
      case "class":
        locator = page.locator(`.${value}`, options);
        break;
      case "name":
        locator = page.locator(`[name="${value}"]`, options);
        break;
      case "role":
        locator = page.getByRole(value as any, options);
        break; 
      case "text":
        locator = page.getByText(value, options);
        break; 
      case "label":
        locator = page.getByLabel(value, options);
        break; 
      case "testid":
      case "data-testid":
        locator = page.getByTestId(value);
        break;
      case "placeholder":
        locator = page.getByPlaceholder(value, options);
        break;  
      case "alttext":
      case "alt":
        locator = page.getByAltText(value, options);
        break;
      case "title":
        locator = page.getByTitle(value, options);
        break;
      default:
        throw new Error(`Selector type not supported: ${type}`);
    }
    
    // Apply text filtering if specified
    if (textToSearch) {
      if (hasExactText) {
        // Exact text matching
        locator = locator.filter({ hasText: new RegExp(`^${textToSearch.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') });
      } else {
        // Partial text matching (default behavior)
        locator = locator.filter({ hasText: textToSearch.trim() });
      }
    }
    if (returnFirstOnly) {
      locator = locator.first();
    }
    return locator;
  } catch (error) {
    throw new Error(`Couldn't create locator for ${description ?? 'element'} — type: ${type}, value: ${value}. Error: ${(error as Error).message}`);
  }
}

/**
 * Expects a locator to be visible within a timeout, throws an error if not
 * @param locator The locator to check for visibility
 * @param timeout Maximum time to wait in milliseconds
 */
export async function expectVisibleLocator(locator: Locator, timeout: number = 5000): Promise<void> {
  if (!locator) {
    throw new Error('Locator cannot be null or undefined');
  }
  try {
    await expect(locator).toBeVisible({ timeout });
  } catch (error) {
    throw new Error(`Element not visible within ${timeout}ms: ${(error as Error).message}`);
  }
}

/**
 * Expects a locator to have a specific count within a timeout, throws an error if not
 * @param locator The locator to check the count for
 * @param count Expected number of elements
 * @param timeout Maximum time to wait in milliseconds
 */
export async function expectLocatorToHaveCount(locator: Locator, count: number, timeout: number = 5000): Promise<void> {
  if (!locator) {
    throw new Error('Locator cannot be null or undefined');
  }
  try {
    await expect(locator).toHaveCount(count, { timeout });
  } catch (error) {
    throw new Error(`Element count mismatch within ${timeout}ms: expected ${count}. Error: ${(error as Error).message}`);
  }
}