import BasePage from './BasePage';

const S = {
    // Main content
    MAIN_CONTENT: '[data-testid="cart-page"]',
    EMPTY_CART_MESSAGE: '[data-testid="empty-cart"]',
    CART_TITLE: 'h1[aria-label="Shopping Cart"]',
    PRODUCT_GRID: '.products-grid',
    PRODUCT_CARDS: '.product-card',

    // Items
    CART_ITEMS_CONTAINER: '.cart-items',
    CART_ROW: '.cart-item',
    ITEM_NAME: '.item-name',
    ITEM_IMAGE: '.item-image',
    ITEM_PRICE: '.item-price',
    ITEM_QTY: '.quantity-select',
    ITEM_REMOVE: '.remove-item',

    // Summary
    CART_SUMMARY: '[data-testid="cart-summary"]',
    SUBTOTAL: '[data-testid="subtotal"]',

    // Actions
    CHECKOUT_BUTTON: '[data-testid="proceed-to-checkout"]',
    CONTINUE_SHOPPING_BUTTON: '[data-testid="continue-shopping"]',

    // Loading
    LOADING: '.loading'
};

class CartPage extends BasePage {
    elements = {
        mainContent: () => cy.get(S.MAIN_CONTENT),
        cartTitle: () => cy.get(S.CART_TITLE),
        itemsContainer: () => cy.get(S.CART_ITEMS_CONTAINER),
        rows: () => cy.get(S.CART_ROW),
        row: (i) => cy.get(S.CART_ROW).eq(i),
        rowImage: (i) => this.elements.row(i).find(S.ITEM_IMAGE),
        rowName: (i) => this.elements.row(i).find(S.ITEM_NAME),
        rowPrice: (i) => this.elements.row(i).find(S.ITEM_PRICE),
        rowQty: (i) => this.elements.row(i).find(S.ITEM_QTY),
        rowRemove: (i) => this.elements.row(i).find(S.ITEM_REMOVE),

        cartSummary: () => cy.get(S.CART_SUMMARY),
        subtotalText: () => cy.get(S.SUBTOTAL),

        proceed: () => cy.get(S.CHECKOUT_BUTTON),
        continueShopping: () => cy.get(S.CONTINUE_SHOPPING_BUTTON),

        emptyCartMsg: () => cy.get(S.EMPTY_CART_MESSAGE),

        productGrid: () => cy.get(S.PRODUCT_GRID),
        productCards: () => cy.get(S.PRODUCT_CARDS),
    };

    visit() { super.visit('/cart'); }

    // ---------- Helpers ----------
    parseMoney(text) {
        const n = parseFloat(String(text).replace(/[^\d.]/g, ''));
        return Number.isFinite(n) ? n : 0;
    }

    computeExpectedSubtotal() {
        const totals = [];
        return this.elements.rows().each(($row) => {
            const priceText = Cypress.$($row).find(S.ITEM_PRICE).text();
            const qtyVal = Number(Cypress.$($row).find(S.ITEM_QTY).val());
            const price = this.parseMoney(priceText);
            totals.push(price * qtyVal);
        }).then(() => totals.reduce((a, b) => a + b, 0));
    }

    readDisplayedSubtotal() {
        return this.elements.subtotalText().invoke('text').then(t => this.parseMoney(t));
    }

    assertSubtotalMatches() {
        return this.computeExpectedSubtotal().then(expected => {
            return this.readDisplayedSubtotal().then(actual => {
                expect(actual).to.equal(expected);
            });
        });
    }

    // ---------- Assertions ----------
    verifyCartVisible() {
        this.elements.mainContent().should('be.visible');
        this.elements.cartTitle().should('be.visible');
    }

    verifyHasItems() {
        this.elements.rows().should('have.length.greaterThan', 0);
    }

    verifyRowBasics(i = 0) {
        this.elements.rowImage(i).should('be.visible');
        this.elements.rowName(i).should('be.visible');
        this.elements.rowPrice(i).should('match', /\$\d/);
        this.elements.rowQty(i).should('exist');
    }

    verifyCartSummary() { this.elements.cartSummary().should('be.visible'); }

    verifyEmptyCart() {
        this.elements.emptyCartMsg().should('be.visible');
        // If your UI disables checkout when empty, assert it:
        this.elements.proceed().should('be.disabled');
    }

    // ---------- Interactions ----------
    setQuantity(i, qty) {
        this.elements.rowQty(i).select(String(qty));
    }

    removeRow(i) {
        this.elements.rowRemove(i).click();
    }

    clickProceedToCheckout() { this.elements.proceed().click(); }
    clickContinueShopping() { this.elements.continueShopping().click(); }

    // ---------- Nav checks ----------
    verifyCheckoutRedirection() { super.verifyUrl('/checkout/address'); }
    verifyHomepageRedirection() { super.verifyExactUrl('/'); }

    verifyReturnedToBrowseProducts() {
        super.verifyExactUrl('/');
        this.elements.productGrid().should('be.visible');
        this.elements.productCards().should('have.length.greaterThan', 0);
    }

    verifyMainContent() { this.elements.mainContent().should('be.visible'); }
}

export default new CartPage();
