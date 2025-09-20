import BasePage from './BasePage';

class SuccessPage extends BasePage {
    // ---- Selectors (match your app) ----
    selectors = {
        MAIN_CONTENT: '[data-testid="success-page"]',
        SUCCESS_CONTENT: '.success-content',
        SUCCESS_ICON: '.success-icon',
        ORDER_INFO: '[data-testid="order-info"]',
        ORDER_NUMBER: '[data-testid="order-number"]',
        CONFIRMATION_MESSAGE: '.confirmation-message',

        CONTINUE_SHOPPING_BUTTON: '[data-testid="continue-shopping"]',
        VIEW_ORDERS_BUTTON: '[data-testid="view-orders"]',

        // Optional extras (shown if your UI provides them)
        DELIVERY_DATE: '[data-testid="delivery-date"]',
        SHIPPING_ADDRESS: '[data-testid="shipping-address"]',
        PAYMENT_METHOD: '[data-testid="payment-method"]',
        TAXES_AND_FEES: '[data-testid="taxes-fees"]',
    };

    elements = {
        page: () => cy.get(this.selectors.MAIN_CONTENT),
        content: () => cy.get(this.selectors.SUCCESS_CONTENT),
        icon: () => cy.get(this.selectors.SUCCESS_ICON),
        orderInfo: () => cy.get(this.selectors.ORDER_INFO),
        orderNumber: () => cy.get(this.selectors.ORDER_NUMBER),
        confirmation: () => cy.get(this.selectors.CONFIRMATION_MESSAGE),
        btnContinue: () => cy.get(this.selectors.CONTINUE_SHOPPING_BUTTON),
        btnViewOrders: () => cy.get(this.selectors.VIEW_ORDERS_BUTTON),
    };

    visit() { super.visit('/checkout/success'); }

    // ---- Assertions / Helpers ----
    assertOrderConfirmed() {
        this.elements.page().should('be.visible');
        this.elements.content().should('be.visible');
        this.elements.confirmation().should('be.visible');
        // icon is nice-to-have; don’t fail if a11y-only UIs hide it
        cy.get('body').then($b => {
            if ($b.find(this.selectors.SUCCESS_ICON).length) {
                this.elements.icon().should('be.visible');
            }
        });
    }

    readOrderId() {
        return cy.get('body').then($b => {
            if ($b.find(this.selectors.ORDER_NUMBER).length) {
                return this.elements.orderNumber().invoke('text').then(t => t.trim());
            }
            // Fallback: scrape from order info
            if ($b.find(this.selectors.ORDER_INFO).length) {
                return this.elements.orderInfo().invoke('text').then(txt => {
                    const m = String(txt).match(/[A-Z0-9-]{6,}/);
                    return (m && m[0]) || '';
                });
            }
            return cy.wrap('');
        });
    }

    clickContinueShopping() { this.elements.btnContinue().click(); }

    clickViewOrdersIfPresent() {
        cy.get('body').then($b => {
            if ($b.find(this.selectors.VIEW_ORDERS_BUTTON).length) {
                this.elements.btnViewOrders().click();
            }
        });
    }
}

export default new SuccessPage();
