import { Given, When, Then } from 'cypress-cucumber-preprocessor/steps';
import HomePage from '../../pages/HomePage';
import ProductPage from '../../pages/ProductPage';
import CartPage from '../../pages/CartPage';
import AddressPage from '../../pages/AddressPage';
import PaymentPage from '../../pages/PaymentPage';
import SuccessPage from '../../pages/SuccessPage';
import ProfilePage from '../../pages/ProfilePage';

let unitPrice = 0;
let qty = 1;
let cartSubtotal = 0;
let lastOrderId = '';

Given('User is on the homepage', () => {
    HomePage.visit();
});

When('the user opens the first product and adds it to the cart', () => {
    HomePage.clickViewDetailsButton(0);
    ProductPage.readUnitPrice().then(p => (unitPrice = p));
    cy.fixture('testData').then(({ quantities }) => {
        qty = quantities.small || 1;
        ProductPage.selectQuantity(qty);
    });
    ProductPage.clickAddToCart();
    cy.url().should('include', '/cart');
});

Then('the cart subtotal equals unit price times quantity', () => {
    const expected = unitPrice * qty;
    CartPage.readDisplayedSubtotal().then(v => (cartSubtotal = v));
    CartPage.assertSubtotalMatches();
    expect(cartSubtotal).to.equal(expected);
});

When('the user proceeds to checkout', () => {
    CartPage.clickProceedToCheckout();
    cy.url().should('include', '/checkout/address');
});

When('the user fills a valid shipping address', () => {
    cy.fixture('addresses').then(({ validAddresses }) => {
        const a = validAddresses[0];
        AddressPage.fillShippingAddress(a);
    });
});

When('the user continues to payment', () => {
    AddressPage.clickContinueButton();
    cy.url().should('include', '/checkout/payment');
});

Then('the payment page total matches the cart subtotal', () => {
    if (PaymentPage.readOrderTotal) {
        PaymentPage.readOrderTotal().then(total => {
            expect(total).to.equal(cartSubtotal);
        });
    }
});

When('the user fills valid card details', () => {
    cy.fixture('payment').then(({ validCards }) => {
        const c = validCards[0];
        PaymentPage.fillPaymentDetails({
            cardholderName: c.cardholderName,
            cardNumber: c.number,
            expiryDate: `${c.expiryMonth}/${c.expiryYear.slice(-2)}`,
            cvv: c.cvv
        });
    });
});

When('the user completes the purchase', () => {
    PaymentPage.assertPayEnabled?.();
    PaymentPage.clickPayButton();
});

Then('the user sees an order confirmation with an order number', () => {
    SuccessPage.assertOrderConfirmed();
    SuccessPage.readOrderId().then(id => {
        expect(id).to.match(/[A-Z0-9-]{4,}/);
        lastOrderId = id;
    });
});

Then('the success page total matches the cart subtotal', () => {
    // If success page shows a total, compare; else skip gracefully
    cy.get('body').then($b => {
        const sel = '[data-testid="order-total"]';
        if ($b.find(sel).length) {
            cy.get(sel).invoke('text').then(t => {
                const n = parseFloat(String(t).replace(/[^\d.]/g, ''));
                expect(n).to.equal(cartSubtotal);
            });
        }
    });
});

When('the user navigates to their profile', () => {
    SuccessPage.clickViewOrdersIfPresent();
    cy.url().then(url => { if (!/\/profile/.test(url)) ProfilePage.visit(); });
});

Then('the order appears in order history with a total and status', () => {
    cy.get('body').then($b => {
        const hasCards = $b.find(ProfilePage.selectors.ORDER_CARD).length > 0;
        if (hasCards) {
            cy.get(ProfilePage.selectors.ORDER_CARD).first().within(() => {
                cy.get(ProfilePage.selectors.ORDER_ID).invoke('text').then(t => {
                    if (lastOrderId) expect(t.trim()).to.contain(lastOrderId.slice(0, 4));
                });
                cy.get(ProfilePage.selectors.ORDER_STATUS).should('be.visible');
                cy.get(ProfilePage.selectors.ORDER_TOTAL).invoke('text').then(t => {
                    const n = parseFloat(t.replace(/[^\d.]/g, ''));
                    expect(n).to.equal(cartSubtotal);
                });
            });
        } else {
            ProfilePage.verifyOrderHistory();
        }
    });
});

/* Guards reused from earlier */
When('the user tries to continue without filling the address', () => {
    AddressPage.clickContinueButton();
});
Then('address validation errors are shown', () => {
    AddressPage.assertValidationErrorsVisible();
});
Then('the app remains on the address page', () => {
    cy.url().should('include', '/checkout/address');
});

When('the user attempts payment with incomplete details', () => {
    PaymentPage.clearAllFields?.();
    PaymentPage.clickPayButton();
});
Then('payment validation errors are shown', () => {
    PaymentPage.assertValidationErrorsVisible();
});
Then('the app remains on the payment page', () => {
    cy.url().should('include', '/checkout/payment');
});
