import { apiClient } from "./client";
import type { PaidPlanId, Subscription } from "./subscription";

export type BillingInterval = "month" | "year";

/** What a new workspace's free trial includes, as sign-up gives it. */
export interface TrialTerms {
  days: number;
  seats: number;
  open_projects: number;
  ai_messages: number;
}

/** Whether plans can be bought by card, the public token Paddle's checkout opens with, and the free trial's terms. */
export interface BillingConfig {
  enabled: boolean;
  environment: "sandbox" | "production";
  client_token: string | null;
  /** Missing from an API older than the trial card. */
  trial?: TrialTerms;
}

/** A card price; amounts are in the currency's smallest unit (cents). */
export interface Price {
  price_id: string;
  amount: number;
  currency: string;
}

/** A plan with its limits and card prices; a null limit means no limit, a null price means not sold by card. */
export interface CatalogPlan {
  id: PaidPlanId;
  name: string;
  seats: number | null;
  open_projects: number | null;
  ai_messages_per_month: number | null;
  month: Price | null;
  year: Price | null;
  yearly_saving_percent: number | null;
  /** The invoiced price as configured, shown when the plan has no card price. */
  price_label: string | null;
}

export interface PlanChoice {
  plan: PaidPlanId;
  interval: BillingInterval;
}

export interface ChangePreview {
  charge_now: number;
  credit: number;
  currency: string;
  next_billed_at: string | null;
  next_amount: number | null;
}

export interface Invoice {
  id: string;
  billed_at: string | null;
  plan_name: string | null;
  interval: BillingInterval | null;
  amount: number;
  currency: string;
  status: string;
  invoice_number: string | null;
}

export async function fetchBillingConfig(): Promise<BillingConfig> {
  const { data } = await apiClient.get<BillingConfig>("/billing/config");
  return data;
}

export async function fetchBillingPlans(): Promise<CatalogPlan[]> {
  const { data } = await apiClient.get<CatalogPlan[]>("/billing/plans");
  return data;
}

export async function startCheckout(choice: PlanChoice): Promise<string> {
  const { data } = await apiClient.post<{ transaction_id: string }>("/billing/checkout", choice);
  return data.transaction_id;
}

export async function previewPlanChange(choice: PlanChoice): Promise<ChangePreview> {
  const { data } = await apiClient.post<ChangePreview>("/billing/change/preview", choice);
  return data;
}

export async function changePlan(choice: PlanChoice): Promise<Subscription> {
  const { data } = await apiClient.post<Subscription>("/billing/change", choice);
  return data;
}

export async function cancelSubscription(): Promise<Subscription> {
  const { data } = await apiClient.post<Subscription>("/billing/cancel");
  return data;
}

export async function keepSubscription(): Promise<Subscription> {
  const { data } = await apiClient.post<Subscription>("/billing/keep");
  return data;
}

export async function openBillingPortal(): Promise<{ overview_url: string; payment_method_url: string | null }> {
  const { data } = await apiClient.get<{ overview_url: string; payment_method_url: string | null }>("/billing/portal");
  return data;
}

export async function listInvoices(): Promise<Invoice[]> {
  const { data } = await apiClient.get<Invoice[]>("/billing/invoices");
  return data;
}

export async function invoiceLink(transactionId: string): Promise<string> {
  const { data } = await apiClient.get<{ url: string }>(`/billing/invoices/${encodeURIComponent(transactionId)}/link`);
  return data.url;
}
