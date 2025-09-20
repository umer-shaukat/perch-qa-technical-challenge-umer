import { Given, When, Then } from 'cypress-cucumber-preprocessor/steps';
import HomePage from '../../pages/HomePage';

Given('User is on the homepage', () => {
    HomePage.visit();
    HomePage.rememberInitialCount(); // baseline for reset checks
});

Then('User can see a clear product catalog title', () => {
    HomePage.verifyProductCatalogTitle();
});

Then('User can browse through available products', () => {
    HomePage.verifyProductsGrid();
    HomePage.elements.productCards().should('have.length.greaterThan', 0);
});

Then('User can see product images, names, prices, and descriptions', () => {
    HomePage.verifyProductInformation();
});

When('User types a product name in the search field', () => {
    cy.loadTestData('testData').then((data) => {
        HomePage.searchForProduct(data.search.validProduct);
    });
});

Then('the product list filters to show matching results', () => {
    cy.loadTestData('testData').then((data) => {
        HomePage.verifySearchResults(data.search.validProduct);
    });
});

Then('User can see only products that match their search', () => {
    cy.loadTestData('testData').then((data) => {
        HomePage.verifySearchResults(data.search.validProduct);
    });
});

Then('User can clear the search to see all products again', () => {
    HomePage.clearSearch();
    HomePage.verifyGridRestoredToInitialCount();
});

When('User clicks the sort by price button', () => {
    HomePage.clickSortButton();
});

Then('the products are arranged from lowest to highest price', () => {
    HomePage.verifySortOrder('asc');
});

When('User clicks the sort button again', () => {
    HomePage.clickSortButton();
});

Then('the products are arranged from highest to lowest price', () => {
    HomePage.verifySortOrder('desc');
});

When("User searches for a product that doesn't exist", () => {
    cy.loadTestData('testData').then((data) => {
        HomePage.searchForProduct(data.search.invalidProduct);
    });
});

Then('User sees a helpful message indicating no results found', () => {
    HomePage.verifyNoResultsMessage();
});

Then('User can modify their search to find available products', () => {
    HomePage.clearSearch();
    HomePage.verifyGridRestoredToInitialCount();
});

// Extra: prove product details link works from the grid
When('User opens the first product details from the grid', () => {
    HomePage.clickViewDetailsButton(0);
});

Then('User is taken to the product detail page', () => {
    HomePage.verifyNavigatedToProductPage();
});
