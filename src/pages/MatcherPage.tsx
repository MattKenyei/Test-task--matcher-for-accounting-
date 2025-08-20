import React, { useState } from "react";
import {
  fetchPayments,
  fetchInvoices,
  createMatch,
  patchPaymentComment,
} from "../api/api";
import LinkModal from "../components/LinkModal";
import { Payment, Invoice } from "../types";

export default function MatcherPage() {
  const [pageP, setPageP] = useState(1);
  const [pageI, setPageI] = useState(1);
  const [paymentsData, setPaymentsData] = useState<{
    items: Payment[];
    total: number;
    page: number;
    perPage: number;
  } | null>(null);
  const [invoicesData, setInvoicesData] = useState<{
    items: Invoice[];
    total: number;
    page: number;
    perPage: number;
  } | null>(null);
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [isModalOpen, setModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  React.useEffect(() => {
    loadPayments(pageP);
  }, [pageP]);
  React.useEffect(() => {
    loadInvoices(pageI);
  }, [pageI]);

  async function loadPayments(page = 1) {
    setLoading(true);
    const data = await fetchPayments({ page, perPage: 20 });
    setPaymentsData(data);
    const last = Math.max(1, Math.ceil(data.total / data.perPage));
    if (page > last) setPageP(last);
    setLoading(false);
  }

  async function loadInvoices(page = 1) {
    setLoading(true);
    const data = await fetchInvoices({ page, perPage: 20 });
    setInvoicesData(data);
    const last = Math.max(1, Math.ceil(data.total / data.perPage));
    if (page > last) setPageI(last);
    setLoading(false);
  }

  async function onConfirmLink(note?: string) {
    if (!selectedPayment || !selectedInvoice) return;
    await createMatch({
      paymentId: selectedPayment.id,
      invoiceId: selectedInvoice.id,
      note,
    });
    setModalOpen(false);
    await patchPaymentComment(selectedPayment.id, note);
    loadPayments(pageP);
  }

  async function onInlineCommentSave(paymentId: number, value: string) {
    await patchPaymentComment(paymentId, value);
    loadPayments(pageP);
  }

  const payPer = paymentsData?.perPage ?? 20;
  const payTotal = paymentsData?.total ?? 0;
  const payLastPage = Math.max(1, Math.ceil(payTotal / payPer));

  const invPer = invoicesData?.perPage ?? 20;
  const invTotal = invoicesData?.total ?? 0;
  const invLastPage = Math.max(1, Math.ceil(invTotal / invPer));

  return (
    <div className="max-w-[1800px] mx-auto p-4 h-screen flex flex-col">
      <header className="mb-4">
        <h1 className="text-2xl font-semibold">
          Сопоставление платежей и счетов
        </h1>
      </header>

      <div className="flex gap-4 flex-1">
        {/* Payments */}
        <div className="w-1/2 bg-white rounded shadow p-4 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-medium">Платежи</h2>
            <div className="text-sm text-gray-500">
              Всего: {paymentsData?.total ?? "—"}
            </div>
          </div>

          <div className="overflow-auto scroll-area flex-1">
            <table className="min-w-full text-sm">
              <thead className="text-left text-xs text-gray-500 sticky top-0 bg-white">
                <tr>
                  <th className="p-2">№</th>
                  <th className="p-2">Дата</th>
                  <th className="p-2">Тип</th>
                  <th className="p-2">Сумма</th>
                  <th className="p-2">Заказчик (ИНН)</th>
                  <th className="p-2">Исполнитель (ИНН)</th>
                  <th className="p-2">ФИО</th>
                  <th className="p-2">Коммент. платежа</th>
                  <th className="p-2">Коммент. бух.</th>
                </tr>
              </thead>
              <tbody>
                {loading && (
                  <tr>
                    <td colSpan={9} className="p-4">
                      Загрузка...
                    </td>
                  </tr>
                )}
                {!loading &&
                  paymentsData?.items.map((p) => (
                    <tr key={p.id} className="hover:bg-gray-50">
                      <td
                        className="p-2 cursor-pointer"
                        onClick={() => {
                          setSelectedPayment(p);
                          setModalOpen(true);
                        }}
                      >
                        {p.number}
                      </td>
                      <td className="p-2">
                        {new Date(p.createdAt).toLocaleDateString()}
                      </td>
                      <td className="p-2">{p.type}</td>
                      <td className="p-2">{p.amount.toFixed(2)}</td>
                      <td className="p-2">
                        {p.customer} {p.customerInn ? `(${p.customerInn})` : ""}
                      </td>
                      <td className="p-2">
                        {p.contractor}{" "}
                        {p.contractorInn ? `(${p.contractorInn})` : ""}
                      </td>
                      <td className="p-2">{p.studentFullname}</td>
                      <td className="p-2 text-sm break-words max-w-[200px]">
                        {p.paymentComment ?? "—"}
                      </td>
                      <td className="p-2">
                        <InlineComment
                          payment={p}
                          onSave={onInlineCommentSave}
                        />
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>

          <div className="mt-3 flex items-center justify-between">
            <div className="text-sm text-gray-600">
              Страница {paymentsData?.page ?? pageP} из {payLastPage}
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setPageP((s) => Math.max(1, s - 1))}
                className="px-3 py-1 border rounded"
                disabled={pageP <= 1}
              >
                Prev
              </button>
              <button
                onClick={() => setPageP((s) => Math.min(payLastPage, s + 1))}
                className="px-3 py-1 border rounded"
                disabled={pageP >= payLastPage}
              >
                Next
              </button>
            </div>
          </div>
        </div>

        {/* Invoices */}
        <div className="w-1/2 bg-white rounded shadow p-4 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-medium">Счета</h2>
            <div className="text-sm text-gray-500">
              Всего: {invoicesData?.total ?? "—"}
            </div>
          </div>

          <div className="overflow-auto scroll-area flex-1">
            <table className="min-w-full text-sm">
              <thead className="text-left text-xs text-gray-500 sticky top-0 bg-white">
                <tr>
                  <th className="p-2">№</th>
                  <th className="p-2">Тип</th>
                  <th className="p-2">ФИО</th>
                  <th className="p-2">Кв.</th>
                  <th className="p-2">Сумма</th>
                  <th className="p-2">Заказчик (ИНН)</th>
                  <th className="p-2">Исполнитель (ИНН)</th>
                  <th className="p-2">Назначение</th>
                </tr>
              </thead>
              <tbody>
                {loading && (
                  <tr>
                    <td colSpan={8} className="p-4">
                      Загрузка...
                    </td>
                  </tr>
                )}
                {!loading &&
                  invoicesData?.items.map((inv) => (
                    <tr
                      key={inv.id}
                      className={`${
                        selectedInvoice?.id === inv.id ? "bg-blue-50" : ""
                      } hover:bg-gray-50 cursor-pointer`}
                      onClick={() => setSelectedInvoice(inv)}
                    >
                      <td className="p-2">{inv.number}</td>
                      <td className="p-2">{inv.type}</td>
                      <td className="p-2">{inv.studentFullname}</td>
                      <td className="p-2">{inv.qualification}</td>
                      <td className="p-2">{inv.amount.toFixed(2)}</td>
                      <td className="p-2">
                        {inv.customer}{" "}
                        {inv.customerInn ? `(${inv.customerInn})` : ""}
                      </td>
                      <td className="p-2">
                        {inv.contractor}{" "}
                        {inv.contractorInn ? `(${inv.contractorInn})` : ""}
                      </td>
                      <td className="p-2 text-sm break-words max-w-[200px]">
                        {inv.purpose ?? "—"}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>

          <div className="mt-3 flex items-center justify-between">
            <div className="text-sm text-gray-600">
              Страница {invoicesData?.page ?? pageI} из {invLastPage}
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setPageI((s) => Math.max(1, s - 1))}
                className="px-3 py-1 border rounded"
                disabled={pageI <= 1}
              >
                Prev
              </button>
              <button
                onClick={() => setPageI((s) => Math.min(invLastPage, s + 1))}
                className="px-3 py-1 border rounded"
                disabled={pageI >= invLastPage}
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>

      <LinkModal
        isOpen={isModalOpen}
        selectedPayment={selectedPayment}
        selectedInvoice={selectedInvoice}
        onClose={() => setModalOpen(false)}
        onConfirm={onConfirmLink}
        onSelectInvoice={(inv) => setSelectedInvoice(inv)}
      />
    </div>
  );
}

function InlineComment({
  payment,
  onSave,
}: {
  payment: Payment;
  onSave: (id: number, value: string) => void;
}) {
  const [editing, setEditing] = React.useState(false);
  const [value, setValue] = React.useState(payment.accountantComment ?? "");

  return editing ? (
    <div className="flex gap-2">
      <input
        className="border p-1 rounded text-sm"
        value={value}
        onChange={(e) => setValue(e.target.value)}
      />
      <button
        className="px-2 py-1 bg-green-600 text-white rounded text-sm"
        onClick={() => {
          onSave(payment.id, value);
          setEditing(false);
        }}
      >
        Save
      </button>
      <button
        className="px-2 py-1 border rounded text-sm"
        onClick={() => {
          setValue(payment.accountantComment ?? "");
          setEditing(false);
        }}
      >
        Cancel
      </button>
    </div>
  ) : (
    <div className="flex items-center gap-2">
      <div className="text-sm">{payment.accountantComment ?? "—"}</div>
      <button
        className="text-xs text-blue-600"
        onClick={() => setEditing(true)}
      >
        Edit
      </button>
    </div>
  );
}
