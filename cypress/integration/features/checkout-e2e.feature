@e2e @smoke
Feature: Checkout end-to-end

  Background:
    Given User is on the homepage

  Scenario: Happy path purchase and order appears in history
    When the user opens the first product and adds it to the cart
    Then the cart subtotal equals unit price times quantity
    When the user proceeds to checkout
    And the user fills a valid shipping address
    And the user continues to payment
    Then the payment page total matches the cart subtotal
    When the user fills valid card details
    And the user completes the purchase
    Then the user sees an order confirmation with an order number
    And the success page total matches the cart subtotal
    When the user navigates to their profile
    Then the order appears in order history with a total and status

  Scenario: Address validation blocks navigation
    When the user opens the first product and adds it to the cart
    And the user proceeds to checkout
    And the user tries to continue without filling the address
    Then address validation errors are shown
    And the app remains on the address page

  Scenario: Payment validation blocks completion
    When the user opens the first product and adds it to the cart
    And the user proceeds to checkout
    And the user fills a valid shipping address
    And the user continues to payment
    And the user attempts payment with incomplete details
    Then payment validation errors are shown
    And the app remains on the payment page
