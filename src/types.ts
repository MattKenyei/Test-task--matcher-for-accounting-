export type Payment = {
  id: number;
  number: string;
  createdAt: string;
  type: "electronic" | "cash";
  amount: number;
  customer?: string;
  customerInn?: string;
  contractor?: string;
  contractorInn?: string;
  studentFullname?: string;
  paymentComment?: string;
  accountantComment?: string;
};

export type Invoice = {
  id: number;
  number: string;
  type: "training" | "fee";
  studentFullname?: string;
  qualification?: string;
  amount: number;
  customer?: string;
  customerInn?: string;
  contractor?: string;
  contractorInn?: string;
  purpose?: string;
};
