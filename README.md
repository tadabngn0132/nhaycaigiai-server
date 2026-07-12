# nhaycaigiai-server

API server cho form dang ky tham gia dau giai/workshop.

Pham vi MVP hien tai la registration-only, chua tich hop SePay. Registration
duoc luu voi trang thai `REGISTERED`; cac truong payment trong schema duoc giu
lai de phat trien o giai doan sau.

Tai lieu tong quan kien truc, request flow, database va trach nhiem tung file:
[ARCHITECTURE.md](./ARCHITECTURE.md).

Checklist va payload test thu cong: [MANUAL_TEST.md](./MANUAL_TEST.md).

## Chay local

```bash
npm install
npm run dev
```

Build va chay production:

```bash
npm run build
npm start
```

Can cau hinh `DATABASE_URL` tro den PostgreSQL truoc khi chay. Prisma migration:

```bash
npx prisma migrate deploy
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

Du lieu dang ky duoc luu trong PostgreSQL thong qua Prisma.
