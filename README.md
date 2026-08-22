# GLP-1 Doctor Dashboard

You are building a DESKTOP-FIRST MVP web app.

IMPORTANT:
- This is an MVP, not a full product
- Do NOT add features not explicitly listed
- Focus on functionality over polish
- Use mock data (local state or localStorage)
- No authentication required
- No mobile optimization required

Build a GLP-1 Patient Monitoring Dashboard for doctors.

CORE GOAL:
Help doctors quickly identify which GLP-1 patients are doing well and which need attention.

PAGES (ONLY THESE 3):

1) /dashboard
- KPIs: active patients, average weight loss, adherence rate, % with alerts
- Section: “Patients needing attention” (top 3–5)
- Recent activity list

2) /patients
- List view of patients
- Search by name
- Filters: Critical, Warning, OK
- Sort by last update
- Clicking a row opens patient profile

3) /patients/:id
- Patient overview card (name, age, sex, medication, dose, week)
- Weight evolution line chart
- Side effects list
- Recent activity timeline

ALERT LOGIC (RULE-BASED, NO AI):
- No weight recorded for 14+ days → Warning
- Nausea severity ≥7 in 2+ check-ins → Critical
- Vomiting recorded → Critical
- Adherence <80% → Warning
- Weight loss <0.2kg/week for 4 weeks → Warning

ADD PATIENT:
- Simple modal (single step)
- Fields: name, age, sex, medication, dose, initial weight, current weight, target weight

OUT OF SCOPE (DO NOT BUILD):
- Messaging/chat
- Reports
- Exports (PDF/Excel)
- Prescriptions
- AI recommendations
- Mobile app

TECH:
- React + Tailwind-style components
- Simple layout: sidebar + topbar
- Desktop only

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://glp-watch-doctor.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/51a4fa1f-514f-4316-a01d-d4acc098a12c).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
