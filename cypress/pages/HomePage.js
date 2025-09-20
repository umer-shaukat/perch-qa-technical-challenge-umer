import BasePage from './BasePage';

class HomePage extends BasePage {
    // ---------- Selectors ----------
    selectors = {
        MAIN_CONTENT: '[data-testid="home-page"]',

        // Header
        PRODUCT_CATALOG_TITLE: 'h1, .product-catalog-title',
        PROFILE_BUTTON: '[data-testid="nav-to-profile"]',
        CART_BUTTON: '[data-testid="nav-to-cart"]',

        // Search / sort
        SEARCH_INPUT: 'input[placeholder*="Search products..."], [data-testid="product-search"]',
        SORT_BY_PRICE_BUTTON: '[data-testid="sort-price"]',

        // Products
        PRODUCT_GRID: '.products-grid',
        PRODUCT_CARDS: '.product-card',
        PRODUCT_IMAGES: '.product-card img',
        PRODUCT_NAMES: '.product-name, .product-card .product-name, .product-card h3',
        PRODUCT_PRICES: '.product-price',
        PRODUCT_DESCRIPTIONS: '.product-description',
        VIEW_DETAILS_BUTTONS: '[data-testid="view-details"]',
        NO_RESULTS_MESSAGE: '[data-testid="no-results"]',
    };

    // ---------- Elements ----------
    elements = {
        mainContent: () => cy.get(this.selectors.MAIN_CONTENT),
        productsGrid: () => cy.get(this.selectors.PRODUCT_GRID),
        productCatalogTitle: () => cy.get(this.selectors.PRODUCT_CATALOG_TITLE),

        productCards: () => cy.get(this.selectors.PRODUCT_CARDS),
        productImages: () => cy.get(this.selectors.PRODUCT_IMAGES),
        productNames: () => cy.get(this.selectors.PRODUCT_NAMES),
        productPrices: () => cy.get(this.selectors.PRODUCT_PRICES),
        productDescriptions: () => cy.get(this.selectors.PRODUCT_DESCRIPTIONS),

        searchField: () => cy.get(this.selectors.SEARCH_INPUT),
        sortButtonPreferTestId: () => cy.get(this.selectors.SORT_BY_PRICE_BUTTON),
        noResultsMessage: () => cy.get(this.selectors.NO_RESULTS_MESSAGE),

        profileButton: () => cy.get(this.selectors.PROFILE_BUTTON),
        cartButton: () => cy.get(this.selectors.CART_BUTTON),
    };

    // ---------- Nav ----------
    visit() { super.visit('/'); }

    // ---------- Helpers ----------
    // Prefer testid; fallback to button text "Sort by Price"
    getSortButton() {
        return cy.get('body').then($b => {
            if ($b.find(this.selectors.SORT_BY_PRICE_BUTTON).length) {
                return cy.get(this.selectors.SORT_BY_PRICE_BUTTON);
            }
            return cy.contains('button', /^Sort by Price/i);
        });
    }

    // Prefer testid; fallback to buttons in cards with text "View Details"
    getViewDetailsButtons() {
        return cy.get('body').then($b => {
            if ($b.find(this.selectors.VIEW_DETAILS_BUTTONS).length) {
                return cy.get(this.selectors.VIEW_DETAILS_BUTTONS);
            }
            // fallback: find any button inside cards that says "View Details"
            return cy.get(this.selectors.PRODUCT_CARDS)
                .find('button')
                .filter((_, el) => /view details/i.test(el.innerText));
        });
    }

    // Record initial product count for reset assertions
    rememberInitialCount() {
        cy.get(this.selectors.PRODUCT_CARDS).then($cards => {
            cy.wrap($cards.length).as('initialCount');
        });
    }

    // Collect prices in the same order the cards are rendered
    getPricesInRenderedOrder() {
        const prices = [];
        return cy.get(this.selectors.PRODUCT_CARDS).each(($card) => {
            const priceText = Cypress.$($card).find(this.selectors.PRODUCT_PRICES).text().trim();
            const num = parseFloat(priceText.replace(/[^\d.]/g, ''));
            prices.push(num);
        }).then(() => prices);
    }

    // ---------- Verifications ----------
    verifyProductsGrid() {
        this.elements.productsGrid().should('be.visible');
    }

    verifyProductCatalogTitle() {
        this.elements.productCatalogTitle()
            .should('be.visible')
            .and('contain.text', 'Product Catalog');
    }

    // Each card has image, name, $price, description (not just “visible”)
    verifyProductInformation() {
        cy.get(this.selectors.PRODUCT_CARDS).should('have.length.greaterThan', 0).each(($card) => {
            const $c = Cypress.$($card);
            expect($c.find('img').attr('src') || '').to.not.equal('');
            const name = $c.find(this.selectors.PRODUCT_NAMES).text().trim();
            expect(name, 'product name').to.match(/\S/);
            const price = $c.find(this.selectors.PRODUCT_PRICES).text().trim();
            expect(price, 'price text').to.match(/^\$?\d/);
            const desc = $c.find(this.selectors.PRODUCT_DESCRIPTIONS).text().trim();
            expect(desc, 'description').to.match(/\S/);
        });
    }

    // ---------- Interactions ----------
    searchForProduct(searchTerm) {
        this.elements.searchField().clear().type(searchTerm);
    }

    // All visible names should include the term (case-insensitive). Non-matching should be hidden.
    verifySearchResults(searchTerm) {
        const term = (searchTerm || '').toLowerCase();
        cy.get(this.selectors.PRODUCT_CARDS).each(($card) => {
            const name = Cypress.$($card).find(this.selectors.PRODUCT_NAMES).text().toLowerCase();
            if (name.includes(term)) {
                cy.wrap($card).should('be.visible');
            } else {
                cy.wrap($card).should('not.be.visible');
            }
        });
        // if something matches, "no results" should not show
        cy.get(this.selectors.PRODUCT_CARDS).then($cards => {
            const anyMatch = Array.from($cards).some(c =>
                Cypress.$(c).find(this.selectors.PRODUCT_NAMES).text().toLowerCase().includes(term)
            );
            if (anyMatch) this.elements.noResultsMessage().should('not.exist');
        });
    }

    clearSearch() { this.elements.searchField().clear(); }

    verifyGridRestoredToInitialCount() {
        cy.get('@initialCount').then((n) => {
            cy.get(this.selectors.PRODUCT_CARDS).should('have.length', n);
            this.elements.noResultsMessage().should('not.exist');
        });
    }

    clickSortButton() { this.getSortButton().click(); }

    verifySortOrder(order) {
        this.getPricesInRenderedOrder().then((prices) => {
            const sorted = [...prices].sort((a, b) => order === 'asc' ? a - b : b - a);
            expect(prices, `prices shown (${order})`).to.deep.equal(sorted);
        });
    }

    verifyNoResultsMessage() {
        cy.get(this.selectors.PRODUCT_CARDS).filter(':visible').should('have.length', 0);
        this.elements.noResultsMessage().should('be.visible');
    }

    // ---------- Nav actions ----------
    clickProfileButton() { this.elements.profileButton().click(); }
    clickCartButton() { this.elements.cartButton().click(); }

    clickViewDetailsButton(index = 0) {
        this.getViewDetailsButtons().eq(index).click();
    }

    verifyNavigatedToProductPage() {
        cy.url().should('match', /\/product\/\w+/);
    }
}

export default new HomePage();
