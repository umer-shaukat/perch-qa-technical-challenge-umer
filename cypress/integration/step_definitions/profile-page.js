import { Given, When, Then } from 'cypress-cucumber-preprocessor/steps';
import HomePage from '../../pages/HomePage';
import ProfilePage from '../../pages/ProfilePage';

let memo = { name: '' };

Given('User is on the homepage', () => {
  HomePage.visit();
});

Given('User is logged into their account', () => {
  cy.fixture('users').then(users => {
    const user = users.validUsers[0];
    cy.window().then(win => win.localStorage.setItem('user', JSON.stringify(user)));
  });
});

When('User navigates to their profile page', () => {
  ProfilePage.visit();
  ProfilePage.elements.profilePage().should('be.visible');
});

Then('the profile header is visible', () => {
  ProfilePage.elements.profileHeader().should('be.visible');
});

Then('the profile name and email are shown and non-empty', () => {
  ProfilePage.elements.profileName().invoke('text').should('match', /\S/);
  ProfilePage.elements.profileEmail().invoke('text').should('match', /\S+@\S+\.\S+/);
});

Then('the Back to Home button is visible', () => {
  ProfilePage.elements.backToHomeButton().should('be.visible');
});

When('the user clicks Edit Profile', () => {
  ProfilePage.clickEditProfile();
});

Then('the name and email inputs appear with current values prefilled', () => {
  ProfilePage.elements.profileNameInput().should('be.visible').invoke('val').should('match', /\S/);
  ProfilePage.elements.profileEmailInput().should('be.visible').invoke('val').should('match', /\S+@\S+\.\S+/);
});

When('the user types {string} as name', (val) => {
  ProfilePage.elements.profileNameInput().should('be.visible').clear().type(val);
});

When('the user types {string} as email', (val) => {
  ProfilePage.elements.profileEmailInput().should('be.visible').clear().type(val);
});

When('the user clicks Save', () => {
  ProfilePage.saveProfileChanges();
});

Then('the name validation message is shown', () => {
  ProfilePage.assertNameError();
});

Then('the email validation message is shown', () => {
  ProfilePage.assertEmailError();
});

Then('the Save button is disabled', () => {
  ProfilePage.elements.saveProfileButton().should('be.disabled');
});

Then('the page remains in Edit mode', () => {
  ProfilePage.elements.profileNameInput().should('be.visible');
  ProfilePage.elements.profileEmailInput().should('be.visible');
});

Then('the validation messages disappear', () => {
  ProfilePage.assertNoValidationErrors();
});

Then('the Save button becomes enabled', () => {
  ProfilePage.elements.saveProfileButton().should('be.enabled');
});

Then('the profile switches to read-only mode', () => {
  ProfilePage.elements.profileNameInput().should('not.exist');
  ProfilePage.elements.profileEmailInput().should('not.exist');
  ProfilePage.elements.profileName().should('be.visible');
  ProfilePage.elements.profileEmail().should('be.visible');
});

Then('the profile shows name {string} and email {string}', (n, e) => {
  ProfilePage.elements.profileName().invoke('text').then(t => t.trim()).should('eq', n);
  ProfilePage.elements.profileEmail().invoke('text').then(t => t.trim()).should('eq', e);
});

When('the current profile name is noted', () => {
  ProfilePage.elements.profileName().invoke('text').then(t => (memo.name = t.trim()));
});

When('the user clicks Cancel', () => {
  ProfilePage.clickCancelEdit();
});

Then('the edit inputs are closed', () => {
  ProfilePage.elements.profileNameInput().should('not.exist');
  ProfilePage.elements.profileEmailInput().should('not.exist');
});

Then('the profile name equals the originally noted value', () => {
  ProfilePage.elements.profileName().invoke('text').then(t => t.trim()).should('eq', memo.name);
});

Then('the Order History section is visible', () => {
  ProfilePage.elements.ordersCard().should('be.visible');
});

Then('an empty-orders message is shown', () => {
  ProfilePage.verifyNoOrdersMessage();
});

Then('the Start Shopping button is visible', () => {
  ProfilePage.elements.startShoppingButton().should('be.visible');
});

When('the user clicks Back to Home', () => {
  ProfilePage.clickBackToHome();
});

Then('the app is on the homepage', () => {
  cy.url().should('eq', Cypress.config().baseUrl + '/');
});

Then('an order row is visible with id, total, and status', () => {
  cy.get(ProfilePage.selectors.ORDER_CARD).first().within(() => {
    cy.get(ProfilePage.selectors.ORDER_ID).should('be.visible');
    cy.get(ProfilePage.selectors.ORDER_STATUS).should('be.visible');
    cy.get(ProfilePage.selectors.ORDER_TOTAL).should('be.visible');
  });
});
