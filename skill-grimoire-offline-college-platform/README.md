# Skill Grimoire Offline College Platform

This updated website version matches the current operating model:

- Students do not register through the website.
- There is no online payment gateway.
- There is no refund policy page.
- Exam mode is offline through partnered colleges.
- Student registration is handled directly by colleges.
- Staff/admin tools are included as a front-end coordination prototype.
- PhD holder profiles are not shown for now.
- Terms & Conditions page is a placeholder until Varun Anna shares final content.

## Main pages

- `index.html` - Home page with notice board, video hero, scholarship summary
- `about.html` - About and industry-readiness mission
- `exam-details.html` - Offline exam details and scholarship breakup
- `preparation.html` - Preparation approach without mentor profiles
- `for-colleges.html` - College partnership workflow and template download
- `staff-admin.html` - Staff/admin prototype for notices, colleges, and ranking preview
- `contact.html` - Founder/CEO contact details and social links
- `privacy-policy.html`, `terms.html`, `disclaimer.html` - Legal pages

## Scholarship structure

Degree students:
- 1st Year Degree: Top 4 students receive ₹50,000 each
- 2nd Year Degree: Top 4 students receive ₹50,000 each
- 3rd Year Degree: Top 4 students receive ₹50,000 each
- Total: 12 students, ₹6,00,000

PU students:
- 1st PU: Top 6 students receive ₹50,000 each
- 2nd PU: Top 6 students receive ₹50,000 each
- Total: 12 students, ₹6,00,000

Combined scholarship pool: ₹12,00,000.

## Spreadsheet template

The official offline coordination workbook is available at:

`data/skill-grimoire-college-template.xlsx`

It contains:
- Dashboard
- Colleges
- Students
- Results
- Scholarship Winners
- Notices
- Lists

## Staff admin note

The Staff Admin page currently stores data in the browser only. It is useful for demo and internal preview. For real multi-user use, connect it to Supabase or Google Sheets API.

## Deployment

Upload this folder to Vercel, Netlify, GitHub Pages, or any static hosting service. Open `index.html` to preview locally.
