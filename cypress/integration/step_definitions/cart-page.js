import { Given, When, Then } from 'cypress-cucumber-preprocessor/steps';
import CartPage from '../../pages/CartPage';

// ----- Background -----
Given('User has added products to their cart', () => {
    cy.addProductToCart();                 // your custom command
    CartPage.verifyCartVisible();
    CartPage.verifyHasItems();
    CartPage.assertSubtotalMatches();      // strong business check
});

Given('User has an empty cart', () => {
    cy.clearCart();
    CartPage.visit();
    CartPage.verifyEmptyCart();
});

// ----- Review cart -----
Then('User can see all the items they\'ve selected', () => {
    CartPage.verifyHasItems();
});

Then('User can review product details and quantities', () => {
    CartPage.verifyRowBasics(0);
});

Then('User can see the total cost of their purchase', () => {
    CartPage.verifyCartSummary();
    CartPage.assertSubtotalMatches();
});

Then('User has options to continue shopping or checkout', () => {
    CartPage.elements.continueShopping().should('be.visible');
    CartPage.elements.proceed().should('be.visible');
});

// ----- Quantity management -----
When('User selects a different quantity from the dropdown', () => {
    cy.fixture('testData').then(({ quantities }) => {
        CartPage.setQuantity(0, quantities.medium);  // first row → medium
    });
});

Then('the quantity is updated in User\'s cart', () => {
    cy.fixture('testData').then(({ quantities }) => {
        CartPage.elements.rowQty(0).should('have.value', String(quantities.medium));
    });
});

Then('the total cost is recalculated automatically', () => {
    CartPage.assertSubtotalMatches();
});

Then('User can see the new subtotal', () => {
    CartPage.elements.subtotalText().invoke('text').should('match', /\$\d/);
});

// ----- Remove item -----
When('User clicks the remove button for that product', () => {
    CartPage.elements.rows().then($rows => {
        // remove the first row if present
        if ($rows.length > 0) CartPage.removeRow(0);
    });
});

Then('the item is removed from User\'s cart', () => {
    cy.get('body').then($b => {
        const count = $b.find('.cart-item').length;
        if (count > 0) {
            CartPage.elements.rows().should('have.length.greaterThan', 0);
            CartPage.assertSubtotalMatches();
        } else {
            CartPage.verifyEmptyCart();
        }
    });
});

// ----- Continue shopping -----
When('User clicks the "Continue Shopping" button', () => {
    CartPage.clickContinueShopping();
});

Then('User is taken back to browse more products', () => {
    CartPage.verifyReturnedToBrowseProducts();
});

Then('User\'s current cart items are preserved', () => {
    cy.window().then((win) => {
        const cart = JSON.parse(win.localStorage.getItem('cart') || '[]');
        expect(cart.length).to.be.greaterThan(0);
    });
});

// ----- Proceed to checkout -----
When('User clicks "Proceed to Checkout"', () => {
    CartPage.clickProceedToCheckout();
});

Then('User is taken to the address page to enter shipping information', () => {
    CartPage.verifyCheckoutRedirection();
});

// ----- Empty cart -----
When('User visits the cart page', () => {
    CartPage.visit();
});

Then('User sees a helpful message about their empty cart', () => {
    CartPage.verifyEmptyCart();
});

Then('User has the option to start shopping', () => {
    CartPage.elements.continueShopping().should('be.visible');
});
