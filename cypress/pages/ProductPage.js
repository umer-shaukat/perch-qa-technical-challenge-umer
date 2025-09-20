import BasePage from './BasePage';

class ProductPage extends BasePage {
    // Product Page Selectors
    selectors = {
        MAIN_CONTENT: '[data-testid="product-detail-page"]',

        // Core product data
        PRODUCT_NAME: '.product-name',
        PRODUCT_PRICE: '.product-price',
        PRODUCT_DESCRIPTION: '.product-description',
        PRODUCT_IMAGE: '.product-detail-image',

        // Actions
        ADD_TO_CART_BUTTON: '.add-to-cart-button',
        BACK_BUTTON: '[data-testid="back-to-products"]',

        // Quantity
        QUANTITY_SELECTOR: '[data-testid="quantity-selector"]',
        QUANTITY_LABEL: 'label[for="quantity"]',
    };

    elements = {
        main: () => cy.get(this.selectors.MAIN_CONTENT),
        back: () => cy.get(this.selectors.BACK_BUTTON),
        image: () => cy.get(this.selectors.PRODUCT_IMAGE),
        name: () => cy.get(this.selectors.PRODUCT_NAME),
        price: () => cy.get(this.selectors.PRODUCT_PRICE),
        description: () => cy.get(this.selectors.PRODUCT_DESCRIPTION),
        qty: () => cy.get(this.selectors.QUANTITY_SELECTOR),
        qtyLabel: () => cy.get(this.selectors.QUANTITY_LABEL),
        addToCart: () => cy.get(this.selectors.ADD_TO_CART_BUTTON),
    };

    visit(productId) { super.visit(`/product/${productId}`); }

    // ---- Meaningful assertions ----
    verifyProductInformation() {
        this.elements.image().should('be.visible');
        this.elements.name().should('be.visible');
        this.elements.price().should('be.visible');
        this.elements.description().should('be.visible');
    }

    assertMeaningfulInfo() {
        this.verifyProductInformation();
        this.elements.image().invoke('attr', 'src').should('match', /\S/);
        this.elements.name().invoke('text').then(t => t.trim()).should('match', /\S/);
        this.elements.description().invoke('text').then(t => t.trim()).should('match', /\S/);
        this.elements.price().invoke('text').then(t => t.trim()).should('match', /^\$?\d/);
    }

    verifyAddToCartButton() {
        this.elements.addToCart().should('be.visible').and('contain.text', 'Add to Cart');
    }

    // Quantity
    verifyQuantitySelector() {
        this.elements.qty().should('be.visible');
        this.elements.qtyLabel().should('be.visible');
    }

    selectQuantity(quantity) {
        this.elements.qty().select(String(quantity));
    }

    verifySelectedQuantity(quantity) {
        this.elements.qty().should('have.value', String(quantity));
    }

    // Actions
    clickAddToCart() { this.elements.addToCart().click(); }
    clickBack() { this.elements.back().click(); }

    // Helpers for E2E math
    readUnitPrice() {
        return this.elements.price().invoke('text').then(txt => {
            const n = parseFloat(String(txt).replace(/[^\d.]/g, ''));
            return Number.isFinite(n) ? n : 0;
        });
    }
    readProductName() { return this.elements.name().invoke('text').then(t => t.trim()); }

    verifyCartRedirection() { super.verifyUrl('/cart'); }

    verifyMainContent() { this.elements.main().should('be.visible'); }
}

export default new ProductPage();
