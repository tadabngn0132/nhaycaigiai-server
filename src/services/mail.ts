import nodemailer from 'nodemailer'
import config from '../configs/index.js'
import type { RegistrationConfirmation } from '../types/index.js'

const transporter = config.mail.enabled
  ? nodemailer.createTransport({
      host: config.mail.host,
      port: config.mail.port,
      secure: config.mail.secure,
      auth: {
        user: config.mail.user,
        pass: config.mail.pass,
      },
    })
  : null

export const sendRegistrationConfirmation = async (registration: RegistrationConfirmation): Promise<void> => {
  if (!transporter) return

  try {
    await transporter.sendMail({
      from: config.mail.from,
      to: registration.email,
      subject: `Xac nhan dang ky ${registration.registrationCode}`,
      text: [
        `Xin chao ${registration.fullName},`,
        `Ma dang ky: ${registration.registrationCode}`,
        `Chuong trinh: ${registration.programTitle}`,
        `Loai ve: ${registration.ticketSummary}`,
        `So tien: ${registration.amount.toLocaleString('vi-VN')} VND`,
        `Noi dung chuyen khoan: ${registration.transferContent}`,
      ].join('\n'),
    })
  } catch (error) {
    console.error('Khong the gui email xac nhan:', error)
  }
}
