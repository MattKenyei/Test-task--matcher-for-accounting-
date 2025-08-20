import { Payment, Invoice } from "../types";

const PAYMENTS_MOCK: Payment[] = Array.from({ length: 45 }).map((_, i) => ({
  id: i + 1,
  number: `P-${1000 + i}`,
  createdAt: new Date(Date.now() - i * 86400000).toISOString(),
  type: i % 3 === 0 ? "cash" : "electronic",
  amount: parseFloat((100 + (i % 7) * 50 + i * 3.14).toFixed(2)),
  customer: `Customer ${i % 10}`,
  customerInn: `INN${100000 + i}`,
  contractor: `Contractor ${i % 4}`,
  contractorInn: `CINN${200000 + i}`,
  studentFullname: `Student ${i % 15}`,
  paymentComment: i % 5 === 0 ? "Оплата по договору" : undefined,
  accountantComment: undefined,
}));

const INVOICES_MOCK: Invoice[] = Array.from({ length: 60 }).map((_, i) => ({
  id: i + 1,
  number: `I-${2000 + i}`,
  type: i % 2 === 0 ? "training" : "fee",
  studentFullname: `Student ${i % 15}`,
  qualification: ("Q" + ((i % 9) + 1)).slice(0, 10),
  amount: parseFloat((50 + (i % 6) * 75 + i * 2.5).toFixed(2)),
  customer: `Customer ${i % 12}`,
  customerInn: `INN${300000 + i}`,
  contractor: `Contractor ${i % 5}`,
  contractorInn: `CINN${400000 + i}`,
  purpose: i % 4 === 0 ? "Оплата обучения" : "Прочая услуга",
}));

function pretendNetwork<T>(data: T, delay = 300) {
  return new Promise<T>((res) => setTimeout(() => res(data), delay));
}

export async function fetchPayments({ page = 1, perPage = 20 } = {}) {
  const start = (page - 1) * perPage;
  const items = PAYMENTS_MOCK.slice(start, start + perPage);
  return pretendNetwork({ items, total: PAYMENTS_MOCK.length, page, perPage });

  // for prod use axios (REMOVE COMMENT!!!)
  // const res = await axios.get('/api/payments', { params: { page, perPage }})
  // return res.data
}

export async function fetchInvoices({ page = 1, perPage = 20 } = {}) {
  const start = (page - 1) * perPage;
  const items = INVOICES_MOCK.slice(start, start + perPage);
  return pretendNetwork({ items, total: INVOICES_MOCK.length, page, perPage });

  // for prod use axios (REMOVE COMMENT!!!)
  // const res = await axios.get('/api/invoices', { params: { page, perPage }})
  // return res.data
}

export async function createMatch({
  paymentId,
  invoiceId,
  note,
}: {
  paymentId: number;
  invoiceId: number;
  note?: string;
}) {
  // for prod use axios (REMOVE COMMENT!!!) 
  // const res = await axios.post('/api/matches', { paymentId, invoiceId, note })
  // return res.data
  return pretendNetwork(
    { id: Math.floor(Math.random() * 10000), paymentId, invoiceId, note },
    400
  );
}

// helicopter - helicopter, hehe
// ONLY FOR MOCK btw
export async function patchPaymentComment(
  paymentId: number,
  accountantComment?: string
) {
  const p = PAYMENTS_MOCK.find((x) => x.id === paymentId);
  if (p) p.accountantComment = accountantComment;
  return pretendNetwork({ success: true });
}
