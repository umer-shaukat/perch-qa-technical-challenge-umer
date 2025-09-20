Feature: Product page

  Background:
    Given User is on the homepage
    And the cart is empty
    And User navigates to a product page

  Scenario: Product details are complete and back navigation works
    Then User can see comprehensive product information
    And User can easily navigate back to browse more products

  Scenario: Quantity selection updates as the user changes it
    When User chooses a quantity from the dropdown
    Then the selected quantity is clearly displayed
    And User can change their selection before adding to cart

  Scenario: Add to cart preserves selected quantity and redirects to cart
    When User chooses a quantity from the dropdown
    And User clicks the "Add to Cart" button
    Then the product is successfully added to User's cart
    And User is redirected to view their cart contents

  Scenario: Multiple quantity changes are reflected before adding
    When User selects different quantities from the dropdown
    Then each selection is properly reflected
    And User can make multiple changes before finalizing
