import { Given, When, Then } from 'cypress-cucumber-preprocessor/steps';
import HomePage from '../../pages/HomePage';
import ProductPage from '../../pages/ProductPage';
import CartPage from '../../pages/CartPage';

let unitPrice = 0;
let productName = '';
let chosenQty = 1;

Given('User is on the homepage', () => {
    HomePage.visit();
});

Given('the cart is empty', () => {
    cy.clearCart();
});

Given('User navigates to a product page', () => {
    HomePage.clickViewDetailsButton(0);
    ProductPage.verifyMainContent();
});

Then('User can see comprehensive product information', () => {
    ProductPage.assertMeaningfulInfo();
    ProductPage.verifyAddToCartButton();
    ProductPage.verifyQuantitySelector();
});

Then('User can easily navigate back to browse more products', () => {
    ProductPage.clickBack();
    cy.url().should('eq', Cypress.config().baseUrl + '/');
    // navigate again so other scenarios are independent
    HomePage.clickViewDetailsButton(0);
});

When('User chooses a quantity from the dropdown', () => {
    cy.fixture('testData').then(({ quantities }) => {
        chosenQty = quantities.medium;
        ProductPage.selectQuantity(chosenQty);
    });
});

Then('the selected quantity is clearly displayed', () => {
    ProductPage.verifySelectedQuantity(chosenQty);
});

Then('User can change their selection before adding to cart', () => {
    cy.fixture('testData').then(({ quantities }) => {
        chosenQty = quantities.small;
        ProductPage.selectQuantity(chosenQty);
        ProductPage.verifySelectedQuantity(chosenQty);
    });
});

When('User clicks the "Add to Cart" button', () => {
    // cache price + name before we leave the page
    ProductPage.readUnitPrice().then(p => (unitPrice = p));
    ProductPage.readProductName().then(n => (productName = n));
    ProductPage.clickAddToCart();
});

Then('the product is successfully added to User\'s cart', () => {
    // verify via UI & storage
    cy.url().should('include', '/cart');
    CartPage.verifyHasItems();
    CartPage.elements.rowName(0).invoke('text').then(t => t.trim()).should('contain', productName);
    CartPage.elements.rowQty(0).should('have.value', String(chosenQty));

    // strong business check: subtotal == unitPrice * qty
    CartPage.readDisplayedSubtotal().then(actual => {
        const expected = unitPrice * chosenQty;
        expect(actual).to.equal(expected);
    });

    // also validate Cart’s own math function stays consistent
    CartPage.assertSubtotalMatches();
});

Then('User is redirected to view their cart contents', () => {
    ProductPage.verifyCartRedirection();
});

When('User selects different quantities from the dropdown', () => {
    cy.fixture('testData').then(({ quantities }) => {
        chosenQty = quantities.large;
        ProductPage.selectQuantity(chosenQty);
    });
});

Then('each selection is properly reflected', () => {
    ProductPage.verifySelectedQuantity(chosenQty);
});

Then('User can make multiple changes before finalizing', () => {
    cy.fixture('testData').then(({ quantities }) => {
        ProductPage.selectQuantity(quantities.default);
        ProductPage.verifySelectedQuantity(quantities.default);
        ProductPage.selectQuantity(quantities.extraLarge);
        ProductPage.verifySelectedQuantity(quantities.extraLarge);
        chosenQty = quantities.extraLarge;
    });
});
