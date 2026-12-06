# Sahulat — FemHack demo

## Project files
- index.html — website structure, provider profile and booking dialogs
- style.css — responsive light-mode design
- script.js — search, filters, profile, validation and booking management
- providers.json — sample provider data loaded by the website

## Run it
1. Keep all five files in the same folder.
2. Open the folder in VS Code.
3. Start it with the Live Server extension.
4. Open the local address shown by Live Server.

Do not double-click index.html: the browser needs Live Server to load providers.json.

## Test the core features
1. Search for electrician, tutor or a provider name.
2. Choose a service category.
3. Filter by area and sort by price or rating.
4. Open a provider profile and choose Book now.
5. Submit an empty form to test required-field validation.
6. Submit a valid Pakistani mobile number such as 03001234567.
7. Open My bookings and mark a booking Confirmed, Completed or Cancelled.
8. Resize the browser to mobile and tablet widths.

## Demo limitations
- This is a front-end prototype; it does not contact real providers or process payments.
- Bookings are saved in this browser with localStorage and do not sync to another device.
- Provider entries are synthetic sample data. Replace them with the official supplied providers.json if your event pack contains one.
- The Urdu button translates a few main labels only; the rest of the interface remains English.
- The project uses HTML, CSS and JavaScript, not Java.

## AI-use disclosure
- ChatGPT was used for coding assistance and project documentation. The participant should review, test and be ready to explain every submitted feature.
