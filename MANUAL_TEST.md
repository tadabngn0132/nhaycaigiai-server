# Server Manual Test

## 1. Phạm vi

Checklist này kiểm tra REST API cho MVP registration-only:

- Health check.
- Tạo competition, audience và workshop registration.
- Server-side validation.
- Lưu/đọc dữ liệu PostgreSQL.
- Error response.
- Email xác nhận tùy chọn.

SePay, QR và xác minh thanh toán không thuộc phạm vi test MVP. Registration mới
phải có status `REGISTERED`.

## 2. Chuẩn bị

Tạo `.env` từ `.env.example`, cấu hình tối thiểu `DATABASE_URL`, sau đó:

```powershell
npm.cmd install
npx.cmd prisma migrate deploy
npm.cmd run dev
```

Base URL dùng trong ví dụ:

```text
http://localhost:3000/api
```

Server cũng đang mount route ở root, nhưng manual test nên dùng `/api` giống
client.

## 3. Payload hợp lệ

### Competition competitor

```json
{
  "programSlug": "morning-battle",
  "programTitle": "Morning Battle",
  "programType": "competition",
  "ticketTypes": ["competitor"],
  "fullName": "Nguyễn Minh Anh",
  "stageName": "M.Anh",
  "dateOfBirth": "2000-05-20",
  "phone": "0912345678",
  "email": "minh.anh.competitor@example.com",
  "socialLink": "https://instagram.com/minhanh.dance",
  "city": "Hà Nội",
  "category": "solo",
  "danceStyle": "Hip-hop",
  "crewName": "NCG Test Crew",
  "experience": "1-3-years",
  "note": "Manual test competitor registration",
  "acceptedTerms": true
}
```

### Competition audience

```json
{
  "programSlug": "evening-showcase",
  "programTitle": "Evening Showcase",
  "programType": "competition",
  "ticketTypes": ["audience"],
  "fullName": "Trần Thu Hà",
  "dateOfBirth": "1998-11-15",
  "phone": "+84987654321",
  "email": "thu.ha.audience@example.com",
  "socialLink": "",
  "city": "TP. Hồ Chí Minh",
  "note": "",
  "acceptedTerms": true
}
```

### Workshop

```json
{
  "programSlug": "september-foundation-lab",
  "programTitle": "Foundation Lab",
  "programType": "workshop",
  "ticketTypes": ["audience"],
  "fullName": "Lê Hoàng Nam",
  "dateOfBirth": "2002-01-10",
  "phone": "0901123456",
  "email": "hoang.nam.workshop@example.com",
  "socialLink": "https://facebook.com/hoangnam.test",
  "city": "Đà Nẵng",
  "note": "Manual test workshop registration",
  "acceptedTerms": true
}
```

## 4. Cách gửi request bằng PowerShell

Lưu một payload vào biến rồi gọi API:

```powershell
$body = @{
  programSlug = 'morning-battle'
  programTitle = 'Morning Battle'
  programType = 'competition'
  ticketTypes = @('competitor')
  fullName = 'Nguyen Minh Anh'
  stageName = 'M.Anh'
  dateOfBirth = '2000-05-20'
  phone = '0912345678'
  email = 'minh.anh.competitor@example.com'
  socialLink = 'https://instagram.com/minhanh.dance'
  city = 'Ha Noi'
  category = 'solo'
  danceStyle = 'Hip-hop'
  crewName = 'NCG Test Crew'
  experience = '1-3-years'
  note = 'Manual test competitor registration'
  acceptedTerms = $true
} | ConvertTo-Json

$registration = Invoke-RestMethod `
  -Uri 'http://localhost:3000/api/registrations' `
  -Method Post `
  -ContentType 'application/json; charset=utf-8' `
  -Body $body

$registration
```

## 5. Test cases API

### S-01 — Health check

```powershell
Invoke-RestMethod 'http://localhost:3000/api/health'
```

Mong đợi HTTP 200:

```json
{ "status": "ok" }
```

### S-02 — Tạo competition competitor

Gửi payload competition competitor.

Mong đợi:

- HTTP 201.
- Có `registrationCode` dạng `NCG30-xxxxxx-xxxx`.
- `programType` là `competition`.
- `fullName` và `email` đúng payload.
- Record PostgreSQL có status `registered`.
- Optional empty value được lưu thành `null` khi phù hợp.

Response hiện vẫn có `amount`, `transferContent` và `bankInfo` để tương thích
schema cũ; client MVP không sử dụng các field này.

### S-03 — Tạo audience registration

Gửi payload audience không có competition-only fields.

Mong đợi HTTP 201 và không yêu cầu `stageName`, `crewName`, `category`,
`danceStyle`, `experience`.

### S-04 — Tạo workshop registration

Gửi payload workshop.

Mong đợi HTTP 201, `programType` là `workshop` và database status là
`registered`.

### S-05 — Lấy registration theo code

```powershell
$code = $registration.registrationCode
Invoke-RestMethod "http://localhost:3000/api/registrations/$code"
```

Mong đợi HTTP 200 và record có đúng registration code vừa tạo.

### S-06 — Code không tồn tại

```powershell
Invoke-RestMethod 'http://localhost:3000/api/registrations/NCG30-NOT-FOUND'
```

Mong đợi HTTP 404 với JSON có `message`.

### S-07 — Danh sách registration

```powershell
Invoke-RestMethod 'http://localhost:3000/api/registrations'
```

Mong đợi HTTP 200, array được sắp xếp theo `createdAt` mới nhất trước.

Lưu ý: endpoint này chưa có authentication, chỉ test trong môi trường local.

## 6. Test cases validation

Tạo bản sao payload hợp lệ rồi thay field theo bảng:

| ID | Thay đổi payload | HTTP mong đợi | `details` mong đợi |
| --- | --- | ---: | --- |
| SV-01 | Bỏ `programSlug` | 400 | `programSlug` |
| SV-02 | `programType: "merch"` | 400 | `programType` |
| SV-03 | `ticketTypes: []` | 400 | `ticketTypes` |
| SV-04 | `ticketTypes: ["vip"]` | 400 | `ticketTypes` |
| SV-05 | `fullName: "A"` | 400 | `fullName` |
| SV-06 | `phone: "12345"` | 400 | `phone` |
| SV-07 | `email: "invalid"` | 400 | `email` |
| SV-08 | `socialLink: "facebook.com/test"` | 400 | `socialLink` |
| SV-09 | `acceptedTerms: false` | 400 | `acceptedTerms` |
| SV-10 | Note dài hơn 500 ký tự | 400 | `note` |
| SV-11 | Competitor bỏ `stageName` | 400 | `stageName` |
| SV-12 | Competitor bỏ `crewName` | 400 | `crewName` |
| SV-13 | Competitor bỏ `category` | 400 | `category` |
| SV-14 | Competitor bỏ `danceStyle` | 400 | `danceStyle` |
| SV-15 | Competitor bỏ `experience` | 400 | `experience` |

Response validation có dạng:

```json
{
  "message": "Du lieu dang ky khong hop le.",
  "details": {
    "email": "Email chua dung dinh dang."
  }
}
```

### Invalid JSON

Gửi body JSON bị thiếu dấu đóng ngoặc. Mong đợi HTTP 400:

```json
{ "message": "JSON khong hop le." }
```

### Body quá lớn

Gửi body lớn hơn 1 MB. Mong đợi request bị từ chối bởi Express body parser.

### Rate limit

Gửi hơn 100 request trong 15 phút từ cùng client. Mong đợi HTTP 429:

```json
{ "message": "Qua nhieu yeu cau. Vui long thu lai sau." }
```

Không chạy rate-limit test trên môi trường dùng chung nếu chưa được phép.

## 7. Kiểm tra email tùy chọn

### SMTP chưa cấu hình

- Tạo registration vẫn trả HTTP 201.
- Không có email được gửi.
- Không làm request thất bại.

### SMTP đã cấu hình

- Email gửi tới địa chỉ trong payload.
- Subject chứa registration code.
- Nội dung có họ tên, registration code, chương trình và loại vé.
- Email không có hướng dẫn thanh toán trong MVP.

### SMTP lỗi

- Server log lỗi gửi email.
- API vẫn trả registration thành công vì email là best-effort.

## 8. Kiểm tra database

Sau khi tạo registration, xác nhận record:

- `registration_code` unique.
- `date_of_birth` lưu dạng date.
- Email được lowercase bởi Zod schema.
- Optional empty string được normalize thành `null` trong service.
- `accepted_terms` là `true`.
- `status` là `registered` cho MVP.
- `created_at` và `updated_at` có giá trị.

Có thể dùng Prisma Studio trong môi trường local:

```powershell
npx.cmd prisma studio
```

Không sửa dữ liệu production khi manual test.
