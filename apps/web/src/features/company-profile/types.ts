export type CompanyProfile = {
  id: number;
  name: string;
  address: string;
  phone: string;
  email: string | null;
  bankName: string;
  bankAccount: string;
  bankHolder: string;
  updatedAt: string;
};

export type CompanyProfileInput = {
  name: string;
  address: string;
  phone: string;
  email?: string;
  bankName: string;
  bankAccount: string;
  bankHolder: string;
};
