Feature: Cart page

  Background:
    Given User is on the homepage
    And User has added products to their cart

  Scenario: Review items and totals
    Then User can see all the items they've selected
    And User can review product details and quantities
    And User can see the total cost of their purchase
    And User has options to continue shopping or checkout

  Scenario: Update quantity recalculates subtotal
    When User selects a different quantity from the dropdown
    Then the quantity is updated in User's cart
    And the total cost is recalculated automatically
    And User can see the new subtotal

  Scenario: Remove item updates totals / empty state
    When User clicks the remove button for that product
    Then the item is removed from User's cart

  Scenario: Continue shopping preserves cart
    When User clicks the "Continue Shopping" button
    Then User is taken back to browse more products
    And User's current cart items are preserved

  Scenario: Proceed to checkout
    When User clicks "Proceed to Checkout"
    Then User is taken to the address page to enter shipping information

  Scenario: Empty cart experience
    Given User has an empty cart
    When User visits the cart page
    Then User sees a helpful message about their empty cart
    And User has the option to start shopping
