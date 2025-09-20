Feature: Success page

  Background:
    Given User is on the homepage
    And User has completed the checkout process
    And User has reached the order confirmation page

  Scenario: Confirmation shows and order number is displayed
    Then User can see a clear confirmation that their order was successful
    And User can see their order number prominently displayed

  Scenario: Continue shopping returns to home
    When User clicks the "Continue Shopping" button
    Then User is taken back to the homepage

  Scenario: View orders goes to profile and shows order history
    When User clicks the "View Your Orders" button
    Then User is taken to their profile page
    And User can see their complete order history
    And the placed order appears in history
