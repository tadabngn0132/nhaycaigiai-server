# Server Architecture

## 1. Tổng quan

Server là REST API viết bằng Express + TypeScript, chạy theo ES Modules. Dữ liệu
được validate bằng Zod, lưu vào PostgreSQL thông qua Prisma và có thể gửi email
xác nhận bằng Nodemailer.

Kiến trúc hiện tại đi theo các lớp:

```text
HTTP request
  → middleware
  → route
  → controller
  → service
  → validation / Prisma / mail
  → controller response
  → error middleware nếu có lỗi
```

Nguyên tắc trách nhiệm:

- Route chỉ khai báo endpoint và nối request với controller.
- Controller chuyển dữ liệu HTTP vào service và tạo HTTP response.
- Service chứa nghiệp vụ, không phụ thuộc chi tiết trình bày UI.
- Validation kiểm tra dữ liệu đầu vào trước khi ghi database.
- Prisma là lớp truy cập PostgreSQL.
- Middleware xử lý các concern dùng chung như security, CORS, logging, rate
  limit, 404 và lỗi.

## 2. Request flow

### Tạo registration

```text
POST /api/registrations
  → Helmet / Morgan / CORS / rate limit / body parser
  → routes.createRegistration
  → controllers.createRegistration
  → services.createRegistration
      ├─ validateRegistration(input)
      ├─ tạo registration code
      ├─ tính tiền và nội dung chuyển khoản
      ├─ map giá trị API sang Prisma enum
      ├─ prisma.registration.create()
      └─ sendRegistrationConfirmation()
  → HTTP 201 + RegistrationConfirmation
```

Nếu validation, database hoặc nghiệp vụ phát sinh lỗi, `asyncHandler` chuyển lỗi
tới `errorHandler`, sau đó server trả response JSON nhất quán.

### Đọc registration

```text
GET /api/registrations/:registrationCode
  → controller
  → service
  → prisma.registration.findUnique()
  → HTTP 200 hoặc 404
```

### Graceful shutdown

Khi process nhận `SIGINT` hoặc `SIGTERM`, `server.ts` ngừng nhận request mới,
đóng HTTP server, disconnect Prisma và thoát process.

## 3. Trạng thái tích hợp

| Chức năng | Triển khai hiện tại | Trạng thái |
| --- | --- | --- |
| Validate registration | Zod server schema | Thật |
| Lưu và đọc registration | Prisma + PostgreSQL | Thật |
| Mã registration | Timestamp + random bytes | Thật |
| Giá vé/payment metadata | Vẫn được tính và lưu để tương thích schema | Dormant trong MVP |
| Thông tin ngân hàng | Biến môi trường với giá trị mặc định | Chưa dùng trong active flow |
| Gửi email | SMTP qua Nodemailer | Thật khi đủ biến SMTP |
| Xử lý lỗi email | Log lỗi, không rollback registration | Best-effort |
| QR ngân hàng | Server chưa tạo QR | Chưa triển khai |
| SePay/xác minh thanh toán | Chưa có gateway/webhook | Ngoài phạm vi MVP |
| Cập nhật trạng thái thanh toán | Schema có `PAID`, nhưng chưa có endpoint cập nhật | Chưa triển khai |
| Danh sách program/workshop | Server chưa có model/endpoint program | Chưa triển khai |
| Authentication/authorization | Chưa có | Chưa triển khai |
| Automated tests | Script test hiện là placeholder | Chưa triển khai |

### Lưu ý vận hành và bảo mật

- `GET /registrations` hiện trả toàn bộ registration và chưa được bảo vệ bằng
  authentication. Endpoint này không nên public trong production.
- `GET /registrations/:registrationCode` cũng chưa có authorization; người có
  code có thể đọc record tương ứng.
- Rate limit hiện áp dụng chung: tối đa 100 request trong 15 phút cho mỗi client
  theo cơ chế mặc định của `express-rate-limit`.
- Email chỉ được bật khi có đủ `SMTP_HOST`, `SMTP_USER` và `SMTP_PASS`.
- Lỗi gửi email chỉ được log; registration vẫn được tạo và API vẫn thành công.
- MVP ghi registration mới với status `REGISTERED`; email chỉ xác nhận hồ sơ và
  không chứa số tiền hoặc nội dung chuyển khoản.
- `CORS_ORIGIN` nên đặt đúng frontend origin khi deploy, không nên để `*` nếu API
  sau này dùng credential/cookie.

## 4. Folder structure

```text
server/
├─ prisma/
│  ├─ migrations/
│  │  ├─ 20260710035432_create_registration/
│  │  │  └─ migration.sql
│  │  └─ migration_lock.toml
│  └─ schema.prisma
├─ src/
│  ├─ configs/
│  │  ├─ index.ts
│  │  └─ prisma.ts
│  ├─ controllers/
│  │  └─ index.ts
│  ├─ middlewares/
│  │  ├─ common.ts
│  │  └─ index.ts
│  ├─ routes/
│  │  └─ index.ts
│  ├─ services/
│  │  ├─ index.ts
│  │  └─ mail.ts
│  ├─ types/
│  │  ├─ errors.ts
│  │  ├─ index.ts
│  │  └─ registration.ts
│  ├─ utils/
│  │  ├─ databaseError.ts
│  │  └─ index.ts
│  ├─ validations/
│  │  └─ registration/
│  │     ├─ constants.ts
│  │     ├─ index.ts
│  │     └─ schema.ts
│  ├─ app.ts
│  └─ server.ts
├─ .env.example
├─ package.json
├─ prisma.config.ts
├─ README.md
└─ tsconfig.json
```

## 5. Trách nhiệm chi tiết

### `src/server.ts`

Runtime entry point:

- Import Express app và config.
- Listen trên `config.port`.
- Xử lý `SIGINT`/`SIGTERM`.
- Đóng HTTP server và Prisma connection khi shutdown.

Không khai báo route hoặc nghiệp vụ trong file này.

### `src/app.ts`

Khởi tạo và cấu hình Express app. Thứ tự middleware hiện tại:

1. `helmet()` thêm security headers.
2. Morgan request logger.
3. CORS.
4. API rate limiter.
5. JSON parser giới hạn 1 MB.
6. URL-encoded parser.
7. Routes.
8. 404 handler.
9. Global error handler.

Router đang được mount ở cả `/` và `/api`, nên endpoint có thể được gọi bằng
hai dạng như `/health` và `/api/health`. Client hiện dùng prefix `/api`.

### `src/configs/`

#### `configs/index.ts`

Đọc biến môi trường bằng `dotenv` và cung cấp config tập trung:

- Runtime environment và port.
- CORS origin.
- Thông tin ngân hàng.
- Cấu hình SMTP/mail.

Các module khác nên đọc config qua file này thay vì tự đọc `process.env`, ngoại
trừ bootstrap chuyên biệt như Prisma connection.

#### `configs/prisma.ts`

Khởi tạo `PrismaClient` bằng PostgreSQL adapter và `DATABASE_URL`. Trong
development, client được cache trên `globalThis` để tránh tạo nhiều connection
khi hot reload.

### `src/routes/index.ts`

Khai báo API routes:

| Method | Path | Controller/response |
| --- | --- | --- |
| `GET` | `/health` | `{ "status": "ok" }` |
| `POST` | `/registrations` | Tạo registration, trả `201` |
| `GET` | `/registrations` | Danh sách registration mới nhất trước |
| `GET` | `/registrations/:registrationCode` | Một registration theo code |

Controller async được bọc bằng `asyncHandler` để lỗi đi vào error middleware.

### `src/controllers/index.ts`

Adapter giữa HTTP và service:

- Lấy body hoặc route params từ Express request.
- Gọi registration service tương ứng.
- Trả JSON bằng `sendSuccess`.

Controller không validate, tính tiền hoặc gọi Prisma trực tiếp.

### `src/services/`

#### `services/index.ts`

Chứa nghiệp vụ registration hiện tại:

- Cấu hình giá và tên vé.
- Map API values sang Prisma enum.
- Tính tổng tiền và tóm tắt vé.
- Sinh registration code.
- Validate input.
- Chuẩn hóa optional field trước khi lưu.
- Chọn status `REGISTERED` cho toàn bộ registration trong MVP registration-only.
- Vẫn tính payment metadata để giữ response/schema tương thích, nhưng active
  client flow không sử dụng metadata này.
- Tạo, lấy một và liệt kê registration qua Prisma.
- Gửi email xác nhận sau khi database insert thành công.

Khi feature phát triển, nên tách file này thành module theo chức năng như
`registration.service.ts`, `ticket.service.ts` hoặc repository riêng.

#### `services/mail.ts`

Tạo Nodemailer transporter khi SMTP được bật và gửi email text xác nhận hồ sơ.
Email MVP không chứa hướng dẫn thanh toán. Nếu
SMTP chưa cấu hình, hàm trả về mà không gửi. Nếu gửi lỗi, hàm log lỗi và không
ném lỗi lên request flow.

### `src/validations/registration/`

#### `constants.ts`

Các rule dùng lại trong validation:

- Program types hợp lệ.
- Ticket types hợp lệ.
- Competition categories hợp lệ.
- Regex số điện thoại.
- Giới hạn 500 ký tự cho note.

#### `schema.ts`

Zod schema cho payload tạo registration. Schema trim/normalize chuỗi, kiểm tra
email, URL, phone, accepted terms và các enum.

`superRefine` yêu cầu thêm `stageName`, `crewName`, `category`, `danceStyle` và
`experience` khi đăng ký competition với vé competitor.

#### `index.ts`

Chạy `safeParse`. Nếu không hợp lệ, chuyển Zod issues thành `details` theo field
và ném `AppError` với HTTP 400. Nếu hợp lệ, trả dữ liệu đã normalize.

### `src/middlewares/`

#### `common.ts`

- `requestLogger`: Morgan `dev` ở development và `combined` ở production.
- `apiLimiter`: rate limit 100 request/15 phút, dùng standard rate-limit
  headers.

#### `index.ts`

- `notFoundHandler`: trả HTTP 404 cho route không tồn tại.
- `errorHandler`: xử lý invalid JSON, `AppError` và lỗi không mong đợi; che
  message nội bộ với lỗi server 5xx.

Error response có dạng:

```json
{
  "message": "Du lieu dang ky khong hop le.",
  "details": {
    "email": "Email chua dung dinh dang."
  }
}
```

`details` chỉ xuất hiện khi có lỗi chi tiết theo field.

### `src/types/`

| File | Trách nhiệm |
| --- | --- |
| `errors.ts` | Định nghĩa `AppError` gồm status code, details và cause |
| `registration.ts` | Kiểu `RegistrationConfirmation` trả về sau khi tạo đăng ký |
| `index.ts` | Barrel export cho các type/class công khai của folder |

### `src/utils/`

#### `utils/index.ts`

- `sendSuccess`: trả dữ liệu JSON với status code tùy chọn.
- `sendError`: trả error JSON với message/details.
- `asyncHandler`: chuyển rejection từ async controller sang Express error
  middleware.

#### `utils/databaseError.ts`

Chuẩn hóa Prisma error code thành `AppError`:

| Prisma code | HTTP | Ý nghĩa |
| --- | ---: | --- |
| `P2002` | 409 | Dữ liệu unique đã tồn tại |
| `P2025` | 404 | Không tìm thấy record |
| `P1000` | 503 | Database authentication thất bại |
| `P1001` | 503 | Không kết nối được database |
| `P1002` | 503 | Database connection timeout |

Lỗi không được map trả về lỗi 500 chung.

## 6. Database và Prisma

### `prisma/schema.prisma`

Khai báo PostgreSQL datasource, Prisma Client generator, các enum và model
`Registration`.

Các enum:

- `ProgramType`: competition, workshop.
- `TicketType`: competitor, audience.
- `CompetitionCategory`: solo, duo, team.
- `RegistrationStatus`: pending payment, registered, paid, cancelled.

Model `Registration` gồm:

- Identity: UUID và registration code unique.
- Program/ticket information.
- Personal/contact information.
- Competition-only information.
- Payment metadata: amount, transfer content, ticket summary, status.
- Audit timestamps: created/updated.

Database có index cho `email`, `phone`, `status` và unique index cho
`registrationCode`.

### `prisma/migrations/`

- `20260710035432_create_registration/migration.sql`: migration khởi tạo enum,
  bảng registrations và index.
- `migration_lock.toml`: khóa database provider của migration history.

Không chỉnh migration đã deploy. Khi đổi schema, tạo migration mới.

### `prisma.config.ts`

Chỉ định vị trí Prisma schema, migrations và datasource URL cho Prisma CLI.

## 7. Biến môi trường

| Biến | Bắt buộc | Mặc định/vai trò |
| --- | --- | --- |
| `NODE_ENV` | Không | `development` |
| `PORT` | Không | `3000` |
| `CORS_ORIGIN` | Không | `*`; nên cấu hình khi deploy |
| `DATABASE_URL` | Có | PostgreSQL connection string |
| `BANK_NAME` | Không | Tên ngân hàng trả cho client |
| `BANK_ACCOUNT_NUMBER` | Không | Số tài khoản |
| `BANK_ACCOUNT_NAME` | Không | Chủ tài khoản |
| `BANK_BRANCH` | Không | Chi nhánh |
| `SMTP_HOST` | Không | SMTP host; thiếu thì email bị tắt |
| `SMTP_PORT` | Không | `587` |
| `SMTP_SECURE` | Không | `false` |
| `SMTP_USER` | Không | SMTP username |
| `SMTP_PASS` | Không | SMTP password |
| `MAIL_FROM` | Không | Sender, fallback sang `SMTP_USER` |

Không commit file `.env` thật hoặc credential vào Git. Dùng `.env.example` làm
mẫu cấu hình.

## 8. Root configuration

| File | Trách nhiệm |
| --- | --- |
| `.env.example` | Mẫu biến môi trường, không chứa secret thật |
| `package.json` | Dependencies và scripts dev/build/start/typecheck |
| `package-lock.json` | Khóa phiên bản dependency; không chỉnh tay |
| `tsconfig.json` | TypeScript strict, NodeNext, build output vào `dist` |
| `prisma.config.ts` | Prisma CLI configuration |
| `README.md` | Hướng dẫn cài đặt/chạy nhanh và endpoint |

`node_modules/` và `dist/` là thư mục sinh tự động, không phải source.

## 9. Quy ước mở rộng

Khi thêm feature hoặc endpoint:

1. Thêm route và bọc async controller bằng `asyncHandler`.
2. Controller chỉ đọc request và trả response.
3. Đặt nghiệp vụ trong service; không gọi Prisma trực tiếp từ route/controller.
4. Validate mọi dữ liệu bên ngoài trước khi dùng.
5. Chuẩn hóa expected error thành `AppError`.
6. Map database error bằng utility thay vì lộ raw Prisma error.
7. Thay đổi schema phải có migration mới.
8. Không gửi secret, internal stack trace hoặc raw database error cho client.
9. Endpoint quản trị hoặc dữ liệu cá nhân phải có authentication và
   authorization trước khi deploy production.
10. Giá vé và rule thanh toán phải có một nguồn dữ liệu đáng tin cậy; tránh để
    client quyết định số tiền.

### Hướng dependency mong muốn

```text
routes
  → controllers
    → services
      → validations / configs / Prisma / external services
```

Các lớp phía dưới không import ngược route hoặc controller.
