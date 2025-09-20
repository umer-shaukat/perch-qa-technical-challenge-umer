import BasePage from './BasePage';

class ProfilePage extends BasePage {
    selectors = {
        // Page
        PROFILE_PAGE: '[data-testid="profile-page"]',
        PROFILE_HEADER: '.profile-header',

        // Buttons
        BACK_TO_HOME_BUTTON: '[data-testid="back-to-home"]',
        EDIT_PROFILE_BUTTON: '[data-testid="edit-profile"]',
        SAVE_PROFILE_BUTTON: '[data-testid="save-profile"]',
        CANCEL_EDIT_BUTTON: '[data-testid="cancel-edit"]',
        START_SHOPPING_BUTTON: '[data-testid="start-shopping"]',

        // Personal info (view + edit)
        PROFILE_CARD: '.profile-card',
        PROFILE_NAME: '[data-testid="profile-name"]',
        PROFILE_EMAIL: '[data-testid="profile-email"]',
        PROFILE_NAME_INPUT: '[data-testid="profile-name-input"]',
        PROFILE_EMAIL_INPUT: '[data-testid="profile-email-input"]',

        // Order history
        ORDERS_CARD: '.orders-card',
        NO_ORDERS: '[data-testid="no-orders"]',
        ORDER_DATE: '.order-date',
        ORDER_TOTAL: '.order-total .value',
        ORDER_ITEMS: '.order-items',

        // Optional testids (if you add them later)
        NAME_ERROR: '[data-testid="profile-name-error"]',
        EMAIL_ERROR: '[data-testid="profile-email-error"]',
        ORDER_CARD: '[data-testid="order-card"]',
        ORDER_ID: '[data-testid="order-id"]',
        ORDER_STATUS: '[data-testid="order-status"]',
        TOAST: '[role="alert"]',
    };

    // ===== Element getters =====
    elements = {
        profilePage: () => cy.get(this.selectors.PROFILE_PAGE),
        profileHeader: () => cy.get(this.selectors.PROFILE_HEADER),
        profileCard: () => cy.get(this.selectors.PROFILE_CARD),

        profileName: () => cy.get(this.selectors.PROFILE_NAME),
        profileEmail: () => cy.get(this.selectors.PROFILE_EMAIL),
        profileNameInput: () => cy.get(this.selectors.PROFILE_NAME_INPUT),
        profileEmailInput: () => cy.get(this.selectors.PROFILE_EMAIL_INPUT),

        ordersCard: () => cy.get(this.selectors.ORDERS_CARD),
        orderDate: () => cy.get(this.selectors.ORDER_DATE),
        orderTotal: () => cy.get(this.selectors.ORDER_TOTAL),
        orderItems: () => cy.get(this.selectors.ORDER_ITEMS),

        editProfileButton: () => cy.get(this.selectors.EDIT_PROFILE_BUTTON),
        saveProfileButton: () => cy.get(this.selectors.SAVE_PROFILE_BUTTON),
        backToHomeButton: () => cy.get(this.selectors.BACK_TO_HOME_BUTTON),
        cancelEditButton: () => cy.get(this.selectors.CANCEL_EDIT_BUTTON),
        startShoppingButton: () => cy.get(this.selectors.START_SHOPPING_BUTTON),
        noOrders: () => cy.get(this.selectors.NO_ORDERS),
    };

    // ===== Convenience =====
    visit() { super.visit('/profile'); }

    // Error <span> sits next to the input in your DOM
    nameErrorSpan() {
        return cy.get(this.selectors.PROFILE_NAME_INPUT).siblings('span.error-message');
    }
    emailErrorSpan() {
        return cy.get(this.selectors.PROFILE_EMAIL_INPUT).siblings('span.error-message');
    }

    assertNameError() {
        cy.get('body').then($b => {
            if ($b.find(this.selectors.NAME_ERROR).length) {
                cy.get(this.selectors.NAME_ERROR).should('be.visible');
            } else {
                this.nameErrorSpan()
                    .should('be.visible')
                    .and('contain.text', 'at least 3');
            }
        });
    }

    assertEmailError() {
        cy.get('body').then($b => {
            if ($b.find(this.selectors.EMAIL_ERROR).length) {
                cy.get(this.selectors.EMAIL_ERROR).should('be.visible');
            } else {
                this.emailErrorSpan()
                    .should('be.visible')
                    .and('contain.text', 'valid email');
            }
        });
    }

    assertNoValidationErrors() {
        // If testids exist, ensure gone
        cy.get('body').then($b => {
            if ($b.find(this.selectors.NAME_ERROR).length) {
                cy.get(this.selectors.NAME_ERROR).should('not.exist');
            }
            if ($b.find(this.selectors.EMAIL_ERROR).length) {
                cy.get(this.selectors.EMAIL_ERROR).should('not.exist');
            }
        });
        // Generic: no error spans in profile card
        this.elements.profileCard().find('span.error-message').should('not.exist');
    }

    // Simple view checks (kept from your base)
    verifyPersonalInformation() {
        this.elements.profileCard().should('be.visible');
        this.elements.profileName().should('be.visible');
        this.elements.profileEmail().should('be.visible');
    }
    verifyOrderHistory() { this.elements.ordersCard().should('be.visible'); }
    verifyNoOrdersMessage() { this.elements.noOrders().should('be.visible'); }

    // Actions
    clickEditProfile() { this.elements.editProfileButton().click(); }
    saveProfileChanges() { this.elements.saveProfileButton().click(); }
    clickBackToHome() { this.elements.backToHomeButton().click(); }
    clickCancelEdit() { this.elements.cancelEditButton().click(); }
    clickStartShopping() { this.elements.startShoppingButton().click(); }

    updateProfileName(v) { this.elements.profileNameInput().clear().type(v); }
    updateProfileEmail(v) { this.elements.profileEmailInput().clear().type(v); }
}

export default new ProfilePage();
