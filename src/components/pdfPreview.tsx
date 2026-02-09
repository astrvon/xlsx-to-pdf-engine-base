import React, { useState } from "react";
import { parseExcel, type SalarySlipData } from "../lib/excel/parseExcel";
import { generatePdf } from "../lib/pdf/generatePdf";
import baseTemplate from "../lib/pdf/templates/baseTemplate";
import dayjs from "dayjs";

const formatCurrency: (amount: number) => string = (amount) =>
  amount.toLocaleString("id-ID", {
    style: "currency",
    currency: "IDR",
  });

const formatPdf = (data: SalarySlipData) => {
  return {
    title: "SALARY SLIP",
    employeeTitle: JSON.stringify([
      ["Employee Details", "Net Pay", formatCurrency(data.netPay)],
    ]),
    employeeInfo: JSON.stringify([
      [
        "Employee Name:",
        data.employee.name,
        "Department:",
        data.employee.department,
      ],
      [
        "Employee ID:",
        data.employee.employeeId,
        "Designation:",
        data.employee.position,
      ],
      [
        "E-mail:",
        data.employee.email,
        "Bank Account:",
        data.employee.bankAccount,
      ],
      [
        "Contact:",
        data.employee.contact,
        "Pay Period:",
        dayjs(data.salary.month).format("dddd, DD MMM YYYY"),
      ],
    ]),
    salaryTable: JSON.stringify([
      [
        "Basic Salary",
        formatCurrency(data.salary.basicSalary),
        "Provident Fund",
        formatCurrency(data.deductions.providentFund),
      ],
      [
        "HRA",
        formatCurrency(data.salary.hra),
        "ESI",
        formatCurrency(data.deductions.esi),
      ],
      [
        "Special Allowance",
        formatCurrency(data.salary.specialAllowance),
        "Professional Tax",
        formatCurrency(data.deductions.professionalTax),
      ],
      [
        "Incentives",
        formatCurrency(data.salary.incentives),
        "Salary Advance",
        formatCurrency(data.deductions.tds),
      ],
      [
        "Bonus",
        formatCurrency(data.salary.bonus),
        "TDS",
        formatCurrency(data.deductions.tds),
      ],
      [
        "Over Time Pay",
        formatCurrency(data.salary.overtime),
        "Others",
        formatCurrency(data.deductions.others),
      ],
      ["VL/SL", formatCurrency(data.salary.vlsl), "", ""],
      [
        "Gross Salary",
        formatCurrency(data.salary.grossSalary),
        "Total Deduction",
        formatCurrency(data.deductions.totalDeductions),
      ],
    ]),
    netPay: JSON.stringify([["NET SALARY", formatCurrency(data.netPay)]]),
    signatures: JSON.stringify([["Employee Signature", "Employer Signature"]]),
  };
};

export default function PdfPreview() {
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);

  const handleExcelUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const parsed = await parseExcel(file);
    const rows = parsed.map((data) => formatPdf(data));

    console.log({ rows });

    // const exampleData = [
    //   {
    //     title: "SALARY SLIP",
    //     employeeTitle: JSON.stringify([
    //       [
    //         "Employee Details",
    //         "Net Pay",
    //         String(
    //           Number(5300).toLocaleString("en-US", {
    //             style: "currency",
    //             currency: "USD",
    //           }),
    //         ),
    //       ],
    //     ]),
    //     employeeInfo: JSON.stringify([
    //       ["Employee Name:", "Selena Gomez", "Department:", "IT"],
    //       ["Employee ID:", "1234567", "Designation:", "Software Dev"],
    //       ["E-mail:", "selena@gmail.com", "Bank Account:", "987654321"],
    //       [
    //         "Contact:",
    //         "723 567 1234",
    //         "Pay Period:",
    //         dayjs().format("MMM YYYY"),
    //       ],
    //     ]),
    //     salaryTable: JSON.stringify([
    //       ["Basic Salary", "$2,500.00", "Provident Fund", "$200.00"],
    //       ["HRA", "$500.00", "ESI", "$100.00"],
    //       ["Special Allowance", "$1,500.00", "Professional Tax", "$300.00"],
    //       ["Incentives", "$500.00", "Salary Advance", "$200.00"],
    //       ["Bonus", "$500.00", "TDS", "$200.00"],
    //       ["Over Time Pay", "$500.00", "Others", "$200.00"],
    //       ["VL/SL", "$500.00", "", ""],
    //       ["Gross Salary", "$6,500.00", "Total Deduction", "$1,200.00"],
    //     ]),
    //     netPay: JSON.stringify([
    //       [
    //         "NET SALARY",
    //         String(
    //           Number(5300).toLocaleString("en-US", {
    //             style: "currency",
    //             currency: "USD",
    //           }),
    //         ),
    //       ],
    //     ]),
    //     signatures: JSON.stringify([
    //       ["Employee Signature:", "Employer Signature:"],
    //     ]),
    //   },
    // ];

    const url = await generatePdf(baseTemplate, rows);
    // const url = await generatePdf(baseTemplate, exampleData);
    setPdfUrl(url);
  };

  console.log({ pdfUrl });

  return (
    <div className="w-full h-screen p-4">
      <input
        type="file"
        accept=".xlsx"
        onChange={handleExcelUpload}
        className="block w-full mb-2 bg-neutral-700 rounded drop-shadow p-1"
      />
      {pdfUrl && (
        <iframe
          src={pdfUrl}
          width="100%"
          height="850"
          title="Generated PDF Preview"
          className="border border-neutral-800 rounded-xl drop-shadow"
        />
      )}
    </div>
  );
}
