# Campus Common

A separate Express exercise with a cream/green editorial design, sidebar navigation, responsive pages, and sample student data. Existing exercises and HospitalPortal are unchanged.

From the workspace root:

```powershell
cd CampusPortal
npm install
npm start
```

Open http://localhost:3000/home. If another project uses port 3000:

```powershell
$env:PORT=3001
npm start
```

Routes: `/home`, `/about`, `/contact`, `/student`, `/student/1`, `/students/Juan/BSIT`. Unknown pages and student IDs return 404. `POST /api/contact` validates form fields and returns a demo confirmation; submissions are not saved or emailed. Student records and contact address are examples. Google Fonts are optional; system fonts provide fallbacks.
