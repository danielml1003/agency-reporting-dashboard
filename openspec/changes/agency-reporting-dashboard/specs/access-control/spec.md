# Spec Delta

## Purpose

Controls who can see what: people sign in with one of four accounts, the admin account sees everything, and each brand account sees only its own brand's report.

## ADDED Requirements

### Requirement: Password sign-in with four accounts
The system SHALL provide four accounts: `admin` with the admin role, and `nordwell`, `lumera` and `peak`, each with the brand role for its own brand. People SHALL sign in with an account name and password.

#### Scenario: Each account can sign in
- **WHEN** each of the four accounts signs in with its correct password
- **THEN** sign-in succeeds for all four

### Requirement: Failed sign-in reveals nothing
A failed sign-in SHALL show the same message whether the account name or the password was wrong, and SHALL NOT start a session.

#### Scenario: Wrong password
- **WHEN** someone signs in as `peak` with a wrong password
- **THEN** they see "Wrong account name or password" and stay signed out
- **AND** the account name they typed stays filled in, and the password is cleared

#### Scenario: Unknown account
- **WHEN** someone signs in as an account name that does not exist
- **THEN** they see the same message and stay signed out

### Requirement: Where each account lands
After sign-in, the admin account SHALL land on the admin overview and a brand account SHALL land on its own report.

#### Scenario: Lumera signs in
- **WHEN** `lumera` signs in
- **THEN** Lumera's report opens

### Requirement: Signed-out visitors are sent to sign-in
Any page other than sign-in SHALL send a visitor without a valid session to the sign-in page. A session that is expired, altered or signed with an old secret SHALL count as no session.

#### Scenario: Opening the admin overview signed out
- **WHEN** a signed-out visitor opens the admin overview
- **THEN** they are sent to the sign-in page and no report data is returned

#### Scenario: An altered session
- **WHEN** a request carries a session whose contents were changed after it was issued
- **THEN** it is treated as signed out

### Requirement: The admin sees everything
The admin account SHALL be able to open the admin overview, every brand detail, and every brand's report.

#### Scenario: Admin opens Peak's report
- **WHEN** the admin opens Peak's report
- **THEN** the report is shown
- **AND** it offers a link back to the admin overview

#### Scenario: A brand's own report has no admin link
- **WHEN** `peak` opens its own report
- **THEN** there is no link to the admin overview

### Requirement: A brand account sees only its own brand
A brand account SHALL be able to open only its own report. Any other brand's report and any admin page SHALL return a forbidden response with no report data.

#### Scenario: Nordwell tries Peak's report
- **WHEN** `nordwell` opens Peak's report address
- **THEN** the response is forbidden (403) and contains no Peak data

#### Scenario: A brand tries the admin overview
- **WHEN** `lumera` opens the admin overview
- **THEN** the response is forbidden (403) and contains no admin data

### Requirement: Access is checked where the data is read
Access SHALL be checked when a page reads its data, not only when a request first arrives, so that skipping the first check never exposes data.

#### Scenario: The request-level check is bypassed
- **WHEN** a request reaches a brand page without passing the request-level check, for example through a crafted header
- **THEN** the page still checks the session and returns no data unless the account may see that brand

### Requirement: Sessions last 7 days in a protected cookie
A session SHALL last 7 days. It SHALL be kept in a cookie that page scripts cannot read, that is sent only over HTTPS, and that is not sent with cross-site requests other than top-level navigation.

#### Scenario: Session after 8 days
- **WHEN** a session was issued 8 days ago
- **THEN** it is treated as signed out

### Requirement: Sign-out
A signed-in person SHALL be able to sign out, which ends their session in that browser.

#### Scenario: Signing out
- **WHEN** a signed-in brand account signs out and then opens its report address
- **THEN** it is sent to the sign-in page

### Requirement: Signing everyone out
Changing the session signing secret SHALL end every existing session. Sessions SHALL NOT otherwise be revoked before they expire.

#### Scenario: Rotating the secret
- **WHEN** the signing secret is changed
- **THEN** every existing session is treated as signed out

### Requirement: Pages are never shared between accounts
Responses for signed-in pages SHALL be built for each request and SHALL NOT be stored by shared caches.

#### Scenario: Two brands in a row on one browser
- **WHEN** `nordwell` signs in and views its report, signs out, and `peak` signs in on the same browser
- **THEN** Peak sees only Peak's report, and no Nordwell data appears in any response

### Requirement: Passwords are never stored or committed in plain text
Account passwords SHALL be stored only as one-way hashes, and SHALL be set from configuration kept outside the source code.

#### Scenario: Inspecting stored accounts
- **WHEN** the stored accounts are inspected
- **THEN** no plain-text password is present, and none appears anywhere in the repository
