import * as XLSX from "xlsx";

export interface EmployeeData {
  employeeId: string;
  name: string;
  position: string;
  email: string;
  contact: string;
  department: string;
  bankAccount: string;
}

export interface SalaryData {
  employeeId: string;
  month: string;
  basicSalary: number;
  hra: number;
  specialAllowance: number;
  incentives: number;
  bonus: number;
  overtime: number;
  vlsl: number;
  grossSalary: number;
}

export interface DeductionData {
  employeeId: string;
  month: string;
  providentFund: number;
  esi: number;
  professionalTax: number;
  tds: number;
  others: number;
  totalDeductions: number;
}

export interface SalarySlipData {
  employee: EmployeeData;
  salary: SalaryData;
  deductions: DeductionData;
  netPay: number;
}

export const parseExcel = async (file: File): Promise<SalarySlipData[]> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const data = new Uint8Array(event.target?.result as ArrayBuffer);
      const workbook = XLSX.read(data, { type: "array" });

      const employeeSheet = workbook.Sheets["Employee"] || workbook.Sheets[0];
      const salarySheet = workbook.Sheets["Salary"] || workbook.Sheets[1];
      const deductionsSheet =
        workbook.Sheets["Deductions"] || workbook.Sheets[2];

      const employees: EmployeeData[] = XLSX.utils.sheet_to_json(employeeSheet);
      const salaries: SalaryData[] = XLSX.utils.sheet_to_json(salarySheet);
      const deductions: DeductionData[] =
        XLSX.utils.sheet_to_json(deductionsSheet);

      const combinedData: SalarySlipData[] = employees.map((emp) => {
        const salary = salaries.find((s) => s.employeeId === emp.employeeId);
        const deduction = deductions.find(
          (d) => d.employeeId === emp.employeeId,
        );

        if (!salary || !deduction) {
          console.warn(`Missing data for employee ${emp.employeeId}`);
        }

        return {
          employee: emp,
          salary: salary || ({} as SalaryData),
          deductions: deduction || ({} as DeductionData),
          netPay:
            (salary?.grossSalary || 0) - (deduction?.totalDeductions || 0),
        };
      });

      resolve(combinedData);
    };
    reader.onerror = reject;
    reader.readAsArrayBuffer(file);
  });
};
