Feature: Homepage user experience

  Background:
    Given User is on the homepage

  Scenario: Product catalog is visible with meaningful content
    Then User can see a clear product catalog title
    And User can browse through available products
    And User can see product images, names, prices, and descriptions

  Scenario: Search filters results and clearing restores full list
    When User types a product name in the search field
    Then the product list filters to show matching results
    And User can see only products that match their search
    And User can clear the search to see all products again

  Scenario: Sort by price toggles ascending and descending
    When User clicks the sort by price button
    Then the products are arranged from lowest to highest price
    When User clicks the sort button again
    Then the products are arranged from highest to lowest price

  Scenario: Empty search shows a helpful message
    When User searches for a product that doesn't exist
    Then User sees a helpful message indicating no results found
    And User can modify their search to find available products

  Scenario: Open a product details page from the grid
    When User opens the first product details from the grid
    Then User is taken to the product detail page
