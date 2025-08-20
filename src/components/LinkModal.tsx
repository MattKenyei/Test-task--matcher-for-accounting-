import React, { useState } from "react";
import { Payment, Invoice } from "../types";

type Props = {
  isOpen: boolean;
  selectedPayment: Payment | null;
  selectedInvoice: Invoice | null;
  onClose: () => void;
  onConfirm: (note?: string) => void;
  onSelectInvoice: (inv: Invoice | null) => void;
};

export default function LinkModal({
  isOpen,
  selectedPayment,
  selectedInvoice,
  onClose,
  onConfirm,
  onSelectInvoice,
}: Props) {
  const [note, setNote] = useState("");
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-3xl bg-white rounded shadow-lg">
        <div className="p-4 border-b flex items-center justify-between">
          <h3 className="text-lg font-medium">Связать платёж и счёт</h3>
          <button onClick={onClose} className="text-sm text-gray-600">
            Закрыть
          </button>
        </div>

        <div className="p-4 grid grid-cols-2 gap-4">
          <div className="border rounded p-3">
            <h4 className="font-semibold mb-2">Платёж</h4>
            {selectedPayment ? (
              <div className="text-sm space-y-1">
                <div>
                  <strong>№</strong> {selectedPayment.number}
                </div>
                <div>
                  <strong>Дата</strong>{" "}
                  {new Date(selectedPayment.createdAt).toLocaleDateString()}
                </div>
                <div>
                  <strong>Тип</strong> {selectedPayment.type}
                </div>
                <div>
                  <strong>Сумма</strong> {selectedPayment.amount.toFixed(2)}
                </div>
                <div>
                  <strong>Заказчик</strong> {selectedPayment.customer}{" "}
                  {selectedPayment.customerInn
                    ? `(${selectedPayment.customerInn})`
                    : ""}
                </div>
                <div>
                  <strong>Исполнитель</strong> {selectedPayment.contractor}{" "}
                  {selectedPayment.contractorInn
                    ? `(${selectedPayment.contractorInn})`
                    : ""}
                </div>
                <div>
                  <strong>ФИО экзаменуемого</strong>{" "}
                  {selectedPayment.studentFullname}
                </div>
                <div>
                  <strong>Комментарий платежа</strong>{" "}
                  {selectedPayment.paymentComment ?? "—"}
                </div>
                <div>
                  <strong>Комментарий бухгалтера</strong>{" "}
                  {selectedPayment.accountantComment ?? "—"}
                </div>
              </div>
            ) : (
              <div className="text-sm text-gray-500">Платёж не выбран</div>
            )}
          </div>

          <div className="border rounded p-3">
            <h4 className="font-semibold mb-2">Счёт</h4>
            {selectedInvoice ? (
              <div className="text-sm space-y-1">
                <div>
                  <strong>№</strong> {selectedInvoice.number}
                </div>
                <div>
                  <strong>Тип</strong> {selectedInvoice.type}
                </div>
                <div>
                  <strong>Сумма</strong> {selectedInvoice.amount.toFixed(2)}
                </div>
                <div>
                  <strong>ФИО экзаменуемого</strong>{" "}
                  {selectedInvoice.studentFullname}
                </div>
                <div>
                  <strong>Квалификация</strong> {selectedInvoice.qualification}
                </div>
                <div>
                  <strong>Заказчик</strong> {selectedInvoice.customer}{" "}
                  {selectedInvoice.customerInn
                    ? `(${selectedInvoice.customerInn})`
                    : ""}
                </div>
                <div>
                  <strong>Исполнитель</strong> {selectedInvoice.contractor}{" "}
                  {selectedInvoice.contractorInn
                    ? `(${selectedInvoice.contractorInn})`
                    : ""}
                </div>
                <div>
                  <strong>Назначение платежа</strong>{" "}
                  {selectedInvoice.purpose ?? "—"}
                </div>
              </div>
            ) : (
              <div className="text-sm text-gray-500">
                Счёт не выбран
                <div className="mt-2 text-xs text-gray-400">
                  Выберите счёт в правой колонке или создайте новый.
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="p-4 border-t">
          <label className="block text-sm font-medium mb-1">
            Комментарий (необязательно)
          </label>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={300}
            className="w-full border rounded p-2 h-24"
          />

          <div className="mt-4 flex items-center justify-end gap-2">
            <button className="px-4 py-2 border rounded" onClick={onClose}>
              Отмена
            </button>
            <button
              disabled={!selectedPayment || !selectedInvoice}
              onClick={() => {
                onConfirm(note);
                setNote("");
              }}
              className="px-4 py-2 bg-blue-600 text-white rounded disabled:opacity-50"
            >
              Подтвердить связку
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
