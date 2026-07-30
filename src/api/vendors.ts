import { apiClient } from "./client";
import type { Audited, Page } from "../types/api";

export interface Vendor extends Audited {
  code: string;
  name: string;
  contact_name: string | null;
  email: string | null;
  phone: string | null;
  tax_id: string | null;
  address: string | null;
  notes: string | null;
  is_active: boolean;
}

export async function listVendors(limit = 10, offset = 0, activeOnly = false, q = ""): Promise<Page<Vendor>> {
  const { data } = await apiClient.get<Page<Vendor>>("/vendors", {
    params: { limit, offset, active_only: activeOnly, ...(q ? { q } : {}) },
  });
  return data;
}

export async function createVendor(input: {
  code: string;
  name: string;
  contact_name?: string;
  email?: string;
  phone?: string;
  tax_id?: string;
  address?: string;
  notes?: string;
}): Promise<Vendor> {
  const { data } = await apiClient.post("/vendors", input);
  return data;
}

type VendorPatch = Partial<
  Pick<Vendor, "name" | "contact_name" | "email" | "phone" | "tax_id" | "address" | "notes" | "is_active">
>;

export async function updateVendor(id: string, patch: VendorPatch): Promise<Vendor> {
  const { data } = await apiClient.patch(`/vendors/${id}`, patch);
  return data;
}

export async function bulkUploadVendors(file: File) {
  const formData = new FormData();
  formData.append("file", file);
  const { data } = await apiClient.post("/vendors/bulk-upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
}

export function getVendorsTemplateUrl() {
  return `${apiClient.defaults.baseURL}/vendors/template`;
}
