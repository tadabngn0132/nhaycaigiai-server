# nhaycaigiai-server

API server cho form dang ky tham gia dau giai/workshop.

## Chay local

```bash
npm install
npm run dev
```

Mac dinh server chay tai `http://localhost:3000`.

## Endpoints

- `GET /health`
- `POST /registrations`
- `GET /registrations`
- `GET /registrations/:registrationCode`

Frontend co the dung:

```env
VITE_API_URL=http://localhost:3000
```

Du lieu dang ky hien duoc luu tai `data/registrations.json` de co the chay ngay khong can cai them database driver.
