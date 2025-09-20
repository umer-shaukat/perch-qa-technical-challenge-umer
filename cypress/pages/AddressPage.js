import BasePage from './BasePage';

class AddressPage extends BasePage {
    // Address Page Selectors
    selectors = {
        // Address form
        ADDRESS_FORM: '[data-testid="address-form"]',
        FIRST_NAME_INPUT: '[data-testid="firstname-input"]',
        EMAIL_INPUT: '[data-testid="email-input"]',
        PHONE_INPUT: '[data-testid="phone-input"]',
        STREET_INPUT: '[data-testid="street-input"]',
        CITY_INPUT: '[data-testid="city-input"]',
        STATE_INPUT: '[data-testid="state-input"]',
        ZIP_CODE_INPUT: '[data-testid="zipcode-input"]',
        COUNTRY_INPUT: '[data-testid="country-input"]',

        // Validation (generic; app may render one or many)
        VALIDATION_ERROR: '[data-testid="validation-error"]',

        // Actions
        BACK_BUTTON: '[data-testid="back-to-cart"]',
        CONTINUE_BUTTON: '[data-testid="continue-to-payment"]'
    };

    elements = {
        addressForm: () => cy.get(this.selectors.ADDRESS_FORM),
        firstNameInput: () => cy.get(this.selectors.FIRST_NAME_INPUT),
        emailInput: () => cy.get(this.selectors.EMAIL_INPUT),
        phoneInput: () => cy.get(this.selectors.PHONE_INPUT),
        streetInput: () => cy.get(this.selectors.STREET_INPUT),
        cityInput: () => cy.get(this.selectors.CITY_INPUT),
        stateInput: () => cy.get(this.selectors.STATE_INPUT),
        zipCodeInput: () => cy.get(this.selectors.ZIP_CODE_INPUT),
        countryInput: () => cy.get(this.selectors.COUNTRY_INPUT),
        validationErrors: () => cy.get(this.selectors.VALIDATION_ERROR),
        backButton: () => cy.get(this.selectors.BACK_BUTTON),
        continueButton: () => cy.get(this.selectors.CONTINUE_BUTTON),
    };

    visit() { super.visit('/checkout/address'); }

    // ---------- Verifications ----------
    verifyAddressForm() { this.elements.addressForm().should('be.visible'); }

    verifyAddressFormFields() {
        const fields = [
            'firstNameInput', 'emailInput', 'phoneInput',
            'streetInput', 'cityInput', 'stateInput', 'zipCodeInput', 'countryInput'
        ];
        fields.forEach(k => this.elements[k]().should('be.visible'));
    }

    // ---------- Interactions ----------
    fillShippingAddress(addressData) {
        const map = [
            { key: 'firstNameInput', dataKey: 'firstName' },
            { key: 'emailInput', dataKey: 'email' },
            { key: 'phoneInput', dataKey: 'phone' },
            { key: 'streetInput', dataKey: 'street' },
            { key: 'cityInput', dataKey: 'city' },
            { key: 'stateInput', dataKey: 'state' },
            { key: 'zipCodeInput', dataKey: 'zipCode' },
            { key: 'countryInput', dataKey: 'country' },
        ];
        map.forEach(({ key, dataKey }) => {
            if (addressData[dataKey] !== undefined && addressData[dataKey] !== null) {
                this.elements[key]().clear().type(String(addressData[dataKey]));
            }
        });
    }

    clearAllFields() {
        [
            'firstNameInput', 'emailInput', 'phoneInput',
            'streetInput', 'cityInput', 'stateInput', 'zipCodeInput', 'countryInput'
        ].forEach(k => this.elements[k]().clear());
    }

    clickBackButton() { this.elements.backButton().click(); }
    clickContinueButton() { this.elements.continueButton().click(); }

    // ---------- Business-logic assertions ----------
    assertValidationErrorsVisible() {
        // Generic error container(s) visible
        this.elements.validationErrors().should('exist').and('be.visible');
    }

    assertRemainOnAddressPage() {
        cy.url().should('include', '/checkout/address');
    }

    assertFieldValues(addressData) {
        if (addressData.firstName !== undefined)
            this.elements.firstNameInput().should('have.value', String(addressData.firstName));
        if (addressData.email !== undefined)
            this.elements.emailInput().should('have.value', String(addressData.email));
        if (addressData.phone !== undefined)
            this.elements.phoneInput().should('have.value', String(addressData.phone));
        if (addressData.street !== undefined)
            this.elements.streetInput().should('have.value', String(addressData.street));
        if (addressData.city !== undefined)
            this.elements.cityInput().should('have.value', String(addressData.city));
        if (addressData.state !== undefined)
            this.elements.stateInput().should('have.value', String(addressData.state));
        if (addressData.zipCode !== undefined)
            this.elements.zipCodeInput().should('have.value', String(addressData.zipCode));
        if (addressData.country !== undefined)
            this.elements.countryInput().should('have.value', String(addressData.country));
    }

    verifyMainContent() { this.verifyAddressForm(); }
}

export default new AddressPage();
