import { appStore, type BillingInvoice, type BillingMetrics, type EmployeeUtilization, type ClientBillability, type UnbillableCategory, type BillingInsight } from '../appStore';
import { mockApiCall, errorResponse } from './config';
import type { ApiResult } from './types';

export async function getInvoices(): Promise<ApiResult<BillingInvoice[]>> {
  return mockApiCall(() => appStore.billingInvoices);
}

export async function createInvoice(data: Omit<BillingInvoice, 'id' | 'createdAt'>): Promise<ApiResult<BillingInvoice>> {
  if (!data.invoiceNumber.trim()) return errorResponse('VALIDATION_ERROR', 'Invoice number is required');
  return mockApiCall(() => appStore.createBillingInvoice(data));
}

export async function updateInvoice(id: string, data: Partial<BillingInvoice>): Promise<ApiResult<BillingInvoice>> {
  return mockApiCall(() => {
    const result = appStore.updateBillingInvoice(id, data);
    if (!result) throw new Error(`Invoice ${id} not found`);
    return result;
  });
}

export async function deleteInvoice(id: string): Promise<ApiResult<boolean>> {
  return mockApiCall(() => {
    const result = appStore.deleteBillingInvoice(id);
    if (!result) throw new Error(`Invoice ${id} not found`);
    return result;
  });
}

export async function getMetrics(): Promise<ApiResult<BillingMetrics>> {
  return mockApiCall(() => appStore.billingMetrics);
}

// ─── Utilization / Billability ─────────────────────────

// ─── Employee Utilization ──────────────────────────────

export async function getEmployeeUtilization(): Promise<ApiResult<EmployeeUtilization[]>> {
  return mockApiCall(() => appStore.employeeUtilization);
}

export async function createEmployeeUtilization(data: Omit<EmployeeUtilization, 'id'>): Promise<ApiResult<EmployeeUtilization>> {
  if (!data.name.trim()) return errorResponse('VALIDATION_ERROR', 'Employee name is required');
  return mockApiCall(() => appStore.createEmployeeUtilization(data));
}

export async function updateEmployeeUtilization(id: string, data: Partial<EmployeeUtilization>): Promise<ApiResult<EmployeeUtilization>> {
  return mockApiCall(() => {
    const result = appStore.updateEmployeeUtilization(id, data);
    if (!result) throw new Error(`Employee utilization ${id} not found`);
    return result;
  });
}

export async function deleteEmployeeUtilization(id: string): Promise<ApiResult<boolean>> {
  return mockApiCall(() => {
    const result = appStore.deleteEmployeeUtilization(id);
    if (!result) throw new Error(`Employee utilization ${id} not found`);
    return result;
  });
}

// ─── Client Billability ───────────────────────────────

export async function getClientBillability(): Promise<ApiResult<ClientBillability[]>> {
  return mockApiCall(() => appStore.clientBillability);
}

export async function createClientBillability(data: Omit<ClientBillability, 'id'>): Promise<ApiResult<ClientBillability>> {
  if (!data.name.trim()) return errorResponse('VALIDATION_ERROR', 'Client name is required');
  return mockApiCall(() => appStore.createClientBillability(data));
}

export async function updateClientBillability(id: string, data: Partial<ClientBillability>): Promise<ApiResult<ClientBillability>> {
  return mockApiCall(() => {
    const result = appStore.updateClientBillability(id, data);
    if (!result) throw new Error(`Client billability ${id} not found`);
    return result;
  });
}

export async function deleteClientBillability(id: string): Promise<ApiResult<boolean>> {
  return mockApiCall(() => {
    const result = appStore.deleteClientBillability(id);
    if (!result) throw new Error(`Client billability ${id} not found`);
    return result;
  });
}

// ─── Unbillable Categories ────────────────────────────

export async function getUnbillableCategories(): Promise<ApiResult<UnbillableCategory[]>> {
  return mockApiCall(() => appStore.unbillableCategories);
}

export async function createUnbillableCategory(data: Omit<UnbillableCategory, 'id'>): Promise<ApiResult<UnbillableCategory>> {
  if (!data.category.trim()) return errorResponse('VALIDATION_ERROR', 'Category name is required');
  return mockApiCall(() => appStore.createUnbillableCategory(data));
}

export async function updateUnbillableCategory(id: string, data: Partial<UnbillableCategory>): Promise<ApiResult<UnbillableCategory>> {
  return mockApiCall(() => {
    const result = appStore.updateUnbillableCategory(id, data);
    if (!result) throw new Error(`Unbillable category ${id} not found`);
    return result;
  });
}

export async function deleteUnbillableCategory(id: string): Promise<ApiResult<boolean>> {
  return mockApiCall(() => {
    const result = appStore.deleteUnbillableCategory(id);
    if (!result) throw new Error(`Unbillable category ${id} not found`);
    return result;
  });
}

// ─── Billing Insights ─────────────────────────────────

export async function getBillingInsights(): Promise<ApiResult<BillingInsight[]>> {
  return mockApiCall(() => appStore.billingInsights);
}

export async function createBillingInsight(data: Omit<BillingInsight, 'id'>): Promise<ApiResult<BillingInsight>> {
  if (!data.title.trim()) return errorResponse('VALIDATION_ERROR', 'Insight title is required');
  return mockApiCall(() => appStore.createBillingInsight(data));
}

export async function updateBillingInsight(id: string, data: Partial<BillingInsight>): Promise<ApiResult<BillingInsight>> {
  return mockApiCall(() => {
    const result = appStore.updateBillingInsight(id, data);
    if (!result) throw new Error(`Billing insight ${id} not found`);
    return result;
  });
}

export async function deleteBillingInsight(id: string): Promise<ApiResult<boolean>> {
  return mockApiCall(() => {
    const result = appStore.deleteBillingInsight(id);
    if (!result) throw new Error(`Billing insight ${id} not found`);
    return result;
  });
}