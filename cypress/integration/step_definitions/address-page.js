import { Given, When, Then } from 'cypress-cucumber-preprocessor/steps';
import HomePage from '../../pages/HomePage';
import CartPage from '../../pages/CartPage';
import AddressPage from '../../pages/AddressPage';
import ProductPage from '../../pages/ProductPage';
import PaymentPage from '../../pages/PaymentPage';

let memoAddress = null;

// ---------- Background ----------
Given('User is on the homepage', () => { HomePage.visit(); });

Given('User has added products to their cart', () => {
    HomePage.clickViewDetailsButton(0);
    ProductPage.clickAddToCart();
    cy.url().should('include', '/cart');
});

Given('User has proceeded to checkout', () => {
    CartPage.clickProceedToCheckout();
    cy.url().should('include', '/checkout/address');
});

// ---------- Form presence ----------
Then('User can see a form to enter their shipping address', () => {
    AddressPage.verifyAddressForm();
    AddressPage.verifyAddressFormFields();
});

Then('User can input their full name, street address, city, state, zip code, and country', () => {
    AddressPage.verifyAddressFormFields();
});

// ---------- Validation guard ----------
When('User tries to proceed without filling required fields', () => {
    AddressPage.clearAllFields();
    AddressPage.clickContinueButton();
});

Then('User sees validation error messages for missing information', () => {
    AddressPage.assertValidationErrorsVisible();
});

Then('User cannot proceed to the next step until all required fields are completed', () => {
    AddressPage.assertRemainOnAddressPage();
});

// ---------- Back to cart ----------
When('User clicks the "Back to Cart" button', () => {
    AddressPage.clickBackButton();
});

Then('User is returned to their shopping cart', () => {
    cy.url().should('include', '/cart');
});

Then('User can make changes to their order before returning to checkout', () => {
    CartPage.verifyHasItems?.() || CartPage.verifyCartItems();
});

// ---------- Proceed to payment (valid address) ----------
When('User has completed their address information', () => {
    cy.fixture('addresses').then(({ validAddresses }) => {
        memoAddress = validAddresses[0];
        AddressPage.fillShippingAddress({
            firstName: memoAddress.firstName,
            email: memoAddress.email,
            phone: memoAddress.phone,
            street: memoAddress.street,
            city: memoAddress.city,
            state: memoAddress.state,
            zipCode: memoAddress.zipCode,
            country: memoAddress.country
        });
    });
});

When('User clicks "Continue to Payment"', () => {
    AddressPage.clickContinueButton();
});

Then('User is taken to the payment page', () => {
    cy.url().should('include', '/checkout/payment');
});

// Optional: prove the address is preserved into the order summary on payment page
Then('User\'s address information is preserved for the order', () => {
    // If your PaymentPage exposes an order details block, assert name/street present
    if (PaymentPage.elements?.orderDetails) {
        PaymentPage.elements.orderDetails().should('be.visible')
            .invoke('text')
            .then(t => {
                if (memoAddress?.firstName) expect(t).to.contain(memoAddress.firstName);
                if (memoAddress?.street) expect(t).to.contain(memoAddress.street);
                if (memoAddress?.city) expect(t).to.contain(memoAddress.city);
            });
    } else {
        // fallback: navigate back and ensure the fields are still populated
        cy.go('back'); // back to address
        AddressPage.assertFieldValues(memoAddress);
        // go forward again to keep flow consistent
        AddressPage.clickContinueButton();
        cy.url().should('include', '/checkout/payment');
    }
});
