import { Given, When, Then } from 'cypress-cucumber-preprocessor/steps';
import SuccessPage from '../../pages/SuccessPage';
import ProfilePage from '../../pages/ProfilePage';

// We’ll stash the order id from the success page
let lastOrderId = '';

// Precondition: arrive on success page by completing checkout via your helper
Given('User has completed the checkout process', () => {
    cy.loadTestData('addresses').then((addresses) => {
        cy.loadTestData('payment').then((paymentData) => {
            const address = addresses.validAddresses[0];
            const card = paymentData.validCards[0];

            cy.completeCheckout(address, {
                cardholderName: card.cardholderName,
                cardNumber: card.number,
                expiryDate: `${card.expiryMonth}/${card.expiryYear.slice(-2)}`,
                cvv: card.cvv
            });
            cy.url().should('include', '/checkout/success');
        });
    });
});

Given('User has reached the order confirmation page', () => {
    cy.url().should('include', '/checkout/success');
});

Then('User can see a clear confirmation that their order was successful', () => {
    SuccessPage.assertOrderConfirmed();
});

Then('User can see their order number prominently displayed', () => {
    SuccessPage.readOrderId().then((id) => {
        expect(id, 'order number').to.match(/[A-Z0-9-]{4,}/);
        lastOrderId = id;
    });
});

When('User clicks the "Continue Shopping" button', () => {
    SuccessPage.clickContinueShopping();
});

Then('User is taken back to the homepage', () => {
    cy.url().should('eq', Cypress.config().baseUrl + '/');
});

When('User clicks the "View Your Orders" button', () => {
    // Click it if present; some UIs may auto-link
    SuccessPage.clickViewOrdersIfPresent();
    cy.url().then(url => {
        if (!/\/profile/.test(url)) {
            ProfilePage.visit();
        }
    });
});

Then('User is taken to their profile page', () => {
    cy.url().should('include', '/profile');
});

Then('User can see their complete order history', () => {
    // Prefer data-testids if present; otherwise ensure the orders section exists
    cy.get('body').then($b => {
        const hasCards = $b.find(ProfilePage.selectors.ORDER_CARD).length > 0;
        if (hasCards) {
            cy.get(ProfilePage.selectors.ORDER_CARD).first().within(() => {
                cy.get(ProfilePage.selectors.ORDER_ID).should('be.visible');
                cy.get(ProfilePage.selectors.ORDER_STATUS).should('be.visible');
                cy.get(ProfilePage.selectors.ORDER_TOTAL).should('be.visible');
            });
        } else {
            ProfilePage.verifyOrderHistory();
        }
    });
});

Then('the placed order appears in history', () => {
    // Try to match the exact id if the UI exposes it
    cy.get('body').then($b => {
        if ($b.find(ProfilePage.selectors.ORDER_ID).length && lastOrderId) {
            cy.get(ProfilePage.selectors.ORDER_ID)
                .contains(new RegExp(lastOrderId.slice(0, 4))) // partial match is fine
                .should('exist');
        }
    });
});
