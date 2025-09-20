import BasePage from './BasePage';

class PaymentPage extends BasePage {
    // Payment Page Selectors
    selectors = {
        // Form + fields
        PAYMENT_FORM: '[data-testid="payment-form"]',
        CARDHOLDER_NAME_INPUT: '[data-testid="cardholder-input"]',
        CARD_NUMBER_INPUT: '[data-testid="card-number-input"]',
        EXPIRY_DATE_INPUT: '[data-testid="expiry-input"]',
        CVV_INPUT: '[data-testid="cvv-input"]',

        // Actions
        PAY_BUTTON: '[data-testid="complete-payment"]',
        BACK_BUTTON: '[data-testid="back-to-address"]',

        // Optional: inline errors (add these testids in the UI if you can)
        ERROR_MESSAGE: '.error-message',
        CARDHOLDER_ERROR: '[data-testid="cardholder-error"]',
        CARD_NUMBER_ERROR: '[data-testid="card-number-error"]',
        EXPIRY_ERROR: '[data-testid="expiry-error"]',
        CVV_ERROR: '[data-testid="cvv-error"]',

        // Optional: total shown in the summary
        ORDER_TOTAL: '[data-testid="order-total"]',
    };

    elements = {
        paymentForm: () => cy.get(this.selectors.PAYMENT_FORM),
        cardholderNameInput: () => cy.get(this.selectors.CARDHOLDER_NAME_INPUT),
        cardNumberInput: () => cy.get(this.selectors.CARD_NUMBER_INPUT),
        expiryDateInput: () => cy.get(this.selectors.EXPIRY_DATE_INPUT),
        cvvInput: () => cy.get(this.selectors.CVV_INPUT),
        orderDetails: () => cy.get(this.selectors.ORDER_DETAILS),

        payButton: () => cy.get(this.selectors.PAY_BUTTON),
        backButton: () => cy.get(this.selectors.BACK_BUTTON),
        errorMessage: () => cy.get(this.selectors.ERROR_MESSAGE),
    };

    visit() { super.visit('/checkout/payment'); }

    // ----- Basic verifications -----
    verifyPaymentForm() {
        this.elements.paymentForm().should('be.visible');
    }

    verifyCreditCardFields() {
        this.elements.cardholderNameInput().should('be.visible');
        this.elements.cardNumberInput().should('be.visible');
        this.elements.expiryDateInput().should('be.visible');
        this.elements.cvvInput().should('be.visible');
    }

    // ----- Interactions -----
    fillPaymentDetails({ cardholderName, cardNumber, expiryDate, cvv }) {
        this.elements.cardholderNameInput().clear().type(cardholderName);
        this.elements.cardNumberInput().clear().type(cardNumber);
        this.elements.expiryDateInput().clear().type(expiryDate);
        this.elements.cvvInput().clear().type(cvv);
    }

    clearAllFields() {
        this.elements.cardholderNameInput().clear();
        this.elements.cardNumberInput().clear();
        this.elements.expiryDateInput().clear();
        this.elements.cvvInput().clear();
    }

    clickPayButton() { this.elements.payButton().click(); }
    clickBackButton() { this.elements.backButton().click(); }

    // ----- Business-logic assertions -----
    assertPayDisabledOrBlocked() {
        // Prefer disabled attribute; fallback: clicking pay keeps us here + shows errors
        this.elements.payButton().then($btn => {
            if ($btn.is(':disabled')) {
                cy.wrap($btn).should('be.disabled');
            } else {
                // not disabled; ensure we remain on payment page after click
                this.clickPayButton();
                cy.url().should('include', '/checkout/payment');
                this.assertValidationErrorsVisible();
            }
        });
    }

    assertPayEnabled() {
        this.elements.payButton().should('be.enabled');
    }

    assertValidationErrorsVisible() {
        // If testids exist, use them; otherwise fallback to generic text near fields
        cy.get('body').then($b => {
            const has = sel => $b.find(sel).length > 0;

            if (has(this.selectors.CARDHOLDER_ERROR)) cy.get(this.selectors.CARDHOLDER_ERROR).should('be.visible');
            if (has(this.selectors.CARD_NUMBER_ERROR)) cy.get(this.selectors.CARD_NUMBER_ERROR).should('be.visible');
            if (has(this.selectors.EXPIRY_ERROR)) cy.get(this.selectors.EXPIRY_ERROR).should('be.visible');
            if (has(this.selectors.CVV_ERROR)) cy.get(this.selectors.CVV_ERROR).should('be.visible');

            // Card Holder Name
            cy.get(this.selectors.CARDHOLDER_NAME_INPUT)
                .siblings(this.selectors.ERROR_MESSAGE)
                .should('contain.text', 'This field is required');

            // Card Number
            cy.get(this.selectors.CARD_NUMBER_INPUT)
                .siblings(this.selectors.ERROR_MESSAGE)
                .should('contain.text', 'This field is required');

            // Expiry Date
            cy.get(this.selectors.EXPIRY_DATE_INPUT)
                .siblings(this.selectors.ERROR_MESSAGE)
                .should('contain.text', 'This field is required');

            // CVV
            cy.get(this.selectors.CVV_INPUT)
                .siblings(this.selectors.ERROR_MESSAGE)
                .should('contain.text', 'This field is required');

        });
    }

    readOrderTotal() {
        return cy.get('body').then($b => {
            if ($b.find(this.selectors.ORDER_TOTAL).length) {
                return cy.get(this.selectors.ORDER_TOTAL).invoke('text').then(t => {
                    const n = parseFloat(String(t).replace(/[^\d.]/g, ''));
                    return Number.isFinite(n) ? n : 0;
                });
            }
            // If ORDER_TOTAL not present, try parsing ORDER_DETAILS
            return this.elements.orderDetails().invoke('text').then(txt => {
                const m = String(txt).match(/\$?\d+(?:\.\d{2})?/);
                return m ? parseFloat(m[0].replace(/[^\d.]/g, '')) : 0;
            });
        });
    }

    verifyMainContent() { this.verifyPaymentForm(); }
}

export default new PaymentPage();
