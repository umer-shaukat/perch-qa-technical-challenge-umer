import { Given, When, Then } from 'cypress-cucumber-preprocessor/steps';
import HomePage from '../../pages/HomePage';
import ProductPage from '../../pages/ProductPage';
import CartPage from '../../pages/CartPage';
import AddressPage from '../../pages/AddressPage';
import PaymentPage from '../../pages/PaymentPage';

// -------- Background chain --------
Given('User is on the homepage', () => {
    HomePage.visit();
});

Given('User has added products to their cart', () => {
    // via UI: open first product and add to cart
    HomePage.clickViewDetailsButton(0);
    ProductPage.clickAddToCart();
    cy.url().should('include', '/cart');
});

Given('User goes to the address page and completes their address information', () => {
    CartPage.clickProceedToCheckout();
    cy.url().should('include', '/checkout/address');
    cy.fixture('addresses').then(({ validAddresses }) => {
        const a = validAddresses[0];
        AddressPage.fillShippingAddress({
            firstName: a.firstName,
            email: a.email,
            phone: a.phone,
            street: a.street,
            city: a.city,
            state: a.state,
            zipCode: a.zipCode,
            country: a.country
        });
    });
    AddressPage.clickContinueButton();
});

Given('User has proceeded to payment', () => {
    cy.url().should('include', '/checkout/payment');
    PaymentPage.verifyPaymentForm();
    PaymentPage.verifyCreditCardFields();
});

// -------- Field presence --------
Then('User can input their card number, expiration date, and CVV', () => {
    PaymentPage.verifyCreditCardFields();
});

Then('User can enter the cardholder name as it appears on the card', () => {
    PaymentPage.verifyCreditCardFields(); // already includes name
});

// -------- Validation guard --------
When('User tries to proceed with incomplete payment details', () => {
    PaymentPage.clearAllFields();
    PaymentPage.clickPayButton();
});

Then('User cannot complete the purchase until all payment fields are valid', () => {
    cy.url().should('include', '/checkout/payment');
    PaymentPage.assertValidationErrorsVisible();
    PaymentPage.assertPayDisabledOrBlocked();
});

// -------- Back nav --------
When('User clicks the "Back to Address" button', () => {
    PaymentPage.clickBackButton();
});

Then('User is returned to the address page', () => {
    cy.url().should('include', '/checkout/address');
    AddressPage.verifyAddressForm();
});

// -------- Happy path --------
When('User has entered all valid payment information', () => {
    cy.fixture('payment').then(({ validCards }) => {
        const card = validCards[0];
        PaymentPage.fillPaymentDetails({
            cardholderName: card.cardholderName,
            cardNumber: card.number,                          // e.g. 4242424242424242
            expiryDate: `${card.expiryMonth}/${card.expiryYear.slice(-2)}`, // MM/YY
            cvv: card.cvv                                     // e.g. 123
        });
    });
});

When('User clicks "Complete Purchase"', () => {
    PaymentPage.assertPayEnabled();
    PaymentPage.clickPayButton();
});

Then('User is taken to the order confirmation page', () => {
    cy.url().should('include', '/checkout/success');
});
