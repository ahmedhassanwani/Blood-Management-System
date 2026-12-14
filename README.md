# Rashid Memorial Blood Link

A responsive front-end semester project for connecting volunteer blood donors with people seeking blood.

## Pages
- `index.html`: public landing page, process and transparency information, partner-status notice, and blood-bank directory search.
- `donor.html`: separate three-step donor application form.

## Run locally
Open `index.html` in a browser. No build step is required.

## Donor application handling (current demo)
- Applications are saved in the browser's local storage under `srw_donors_v2`.
- On submission, the browser opens a pre-filled email addressed to `ahmedbinrashid2004@gmail.com`. The user must press Send in their email application.
- The site does not send email automatically and does not sync applications between devices.
- Browser local storage is not a secure production database. Do not enter sensitive medical information.

## Blood-bank directory
The directory starts empty. Do not add a hospital or blood bank as an official partner unless the relationship and permission to publish it have been confirmed. Stock shown by a future integration must be verified with the facility.

## Production requirements
For real multi-user storage and automatic email notifications, connect a secure backend/database and an email provider. Add server-side validation, access controls, retention/deletion procedures, HTTPS, and consent/privacy notices before collecting real donor information.
