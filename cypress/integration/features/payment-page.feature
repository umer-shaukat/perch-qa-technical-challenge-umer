Feature: Payment page

  Background:
    Given User is on the homepage
    And User has added products to their cart
    And User goes to the address page and completes their address information
    And User has proceeded to payment

  Scenario: Card fields are present
    Then User can input their card number, expiration date, and CVV
    And User can enter the cardholder name as it appears on the card

  Scenario: Invalid / blank payment blocks completion
    When User tries to proceed with incomplete payment details
    Then User cannot complete the purchase until all payment fields are valid

  Scenario: Navigate back to address
    When User clicks the "Back to Address" button
    Then User is returned to the address page

  Scenario: Complete purchase with valid payment
    When User has entered all valid payment information
    And User clicks "Complete Purchase"
    Then User is taken to the order confirmation page
