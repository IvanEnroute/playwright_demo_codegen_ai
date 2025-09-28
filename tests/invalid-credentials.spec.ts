import { test, expect } from '@playwright/test';
import { loginLocators } from './locators';

test('invalid login credentials', async ({ page }) => {
  await page.goto('https://login.n2y-main.com/Account/Login?ReturnUrl=%2Fconnect%2Fauthorize%2Fcallback%3Fclient_id%3Dmyaccount%26redirect_uri%3Dhttps%253A%252F%252Fmyaccount.n2y-main.com%252Fsignin-oidc%26response_type%3Did_token%26scope%3Dopenid%2520profile%2520email%26response_mode%3Dform_post%26nonce%3D638946998651632924.OWUzZjIwZjMtOTJmNC00MmYyLTkwYjQtOTA5ZmIxZTg4MjE1NjRhN2U4YTMtMGMyOS00ZDVhLTg2ZmItMjFjMTBmNzI1Y2Ix%26acr_values%3Dsourcedatetime%253A2025-09-28T23%253A44%253A25Z%26state%3DCfDJ8I2MUmUmciFDgrLqp-uhHqDupYTeYNkPZjJZ2qxsVW24fCuDIQxfFY2kOgb5gMR83MAGdHaChAh3KDDGZ3g4j3sJ8lA1Ma-CACdI4vmWxYMTOO70x_sj1dnrPaK1_M62Ck_1GrF5y-KiBSx1_fAT72YQMmyGXNtm4YluQUak5mU_HQhmIPgZTTkfrxPhixSZRFXAjp_xeU4aQFeAeLhKiunpYS-KtPWRTiaDpe5XDebhMHFlLAynOgnUwxTVI__L8_etGOWQ5KXtrC-btpzeSK6D28tRZX8NeQ8vJ_07wvJ5X4PW9rxml_TFm_hw-VcB_Gyx4iGbRkKvhZ2kIwDfHt_ov2hyup7QH4YBde0lqBNDP2QMKuICqHDEElJZ_8QVuTIZAfpSOTmm2sIKJEbNDFFhs-3fP0NGQLFwv3nbIWhB09dlztdirxkJZ_eKfoVVoKyzpPHu2sdfEa1yPH7tc9Y%26x-client-SKU%3DID_NET8_0%26x-client-ver%3D7.3.1.0');
  await loginLocators.emailUsernameTextbox(page).click();
  await loginLocators.emailUsernameTextbox(page).fill('ivan@enoure.com');
  // await loginLocators.emailUsernameTextbox(page).press('Enter');
  await loginLocators.continueButton(page).click();
  await loginLocators.passwordTextbox(page).fill('123123');
  await loginLocators.signInButton(page).click();
  await expect(loginLocators.invalidCredentialsMessage(page)).toBeVisible();
});
