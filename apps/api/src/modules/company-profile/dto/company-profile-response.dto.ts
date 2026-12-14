export class CompanyProfileResponseDto {
  id: number;
  name: string;
  address: string;
  phone: string;
  email: string | null;
  bankName: string;
  bankAccount: string;
  bankHolder: string;
  updatedAt: Date;
}
