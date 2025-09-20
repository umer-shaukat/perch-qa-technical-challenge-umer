Feature: Profile page

  Background:
    Given User is on the homepage
    And User is logged into their account

  Scenario: Profile shows the signed-in user’s info
    When User navigates to their profile page
    Then the profile header is visible
    And the profile name and email are shown and non-empty
    And the Back to Home button is visible

  Scenario: Entering Edit mode shows inputs with current values
    When User navigates to their profile page
    And the user clicks Edit Profile
    Then the name and email inputs appear with current values prefilled

  Scenario: Invalid name and email block save and keep edit mode
    When User navigates to their profile page
    And the user clicks Edit Profile
    And the user types "in" as name
    And the user types "john" as email
    And the user clicks Save
    Then the name validation message is shown
    And the email validation message is shown
    And the Save button is disabled
    And the page remains in Edit mode

  Scenario: Fixing inputs removes errors and enables Save
    When User navigates to their profile page
    And the user clicks Edit Profile
    And the user types "John Doe" as name
    And the user types "john.doe@example.com" as email
    Then the validation messages disappear
    And the Save button becomes enabled
    When the user clicks Save
    Then the profile switches to read-only mode
    And the profile shows name "John Doe" and email "john.doe@example.com"

  Scenario: Cancel closes edit and reverts unsaved changes
    When User navigates to their profile page
    And the current profile name is noted
    And the user clicks Edit Profile
    And the user types "Temp Name" as name
    And the user clicks Cancel
    Then the edit inputs are closed
    And the profile name equals the originally noted value

  Scenario: Empty order history shows a helpful CTA
    When User navigates to their profile page
    Then the Order History section is visible
    And an empty-orders message is shown
    And the Start Shopping button is visible

  Scenario: Back to Home from Profile
    When User navigates to their profile page
    And the user clicks Back to Home
    Then the app is on the homepage
