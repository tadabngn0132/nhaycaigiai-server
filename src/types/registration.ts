export interface RegistrationConfirmation {
  registrationCode: string
  amount: number
  transferContent: string
  bankInfo: {
    bankName: string
    accountNumber: string
    accountName: string
    branch: string
  }
  ticketSummary: string
  programTitle: string
  programType: 'competition' | 'workshop'
  email: string
  fullName: string
}
