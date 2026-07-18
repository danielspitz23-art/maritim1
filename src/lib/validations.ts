import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Email invalide'),
  password: z.string().min(6, 'Minimum 6 caractères'),
});

export const registerSchema = z.object({
  email: z.string().email('Email invalide'),
  password: z.string().min(8, 'Minimum 8 caractères'),
  confirmPassword: z.string(),
  firstName: z.string().min(2, 'Prénom requis'),
  lastName: z.string().min(2, 'Nom requis'),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Les mots de passe ne correspondent pas',
  path: ['confirmPassword'],
});

export const vesselSchema = z.object({
  name: z.string().min(2, 'Nom requis'),
  imoNumber: z.string().regex(/^IMO\d{7}$/, 'Format IMO invalide (ex: IMO1234567)').optional().or(z.literal('')),
  mmsi: z.string().regex(/^\d{9}$/, 'MMSI doit contenir 9 chiffres').optional().or(z.literal('')),
  flag: z.string().optional(),
  vesselType: z.string().optional(),
  yearBuilt: z.coerce.number().int().min(1900).max(2030).optional(),
  grossTonnage: z.coerce.number().positive().optional(),
  netTonnage: z.coerce.number().positive().optional(),
  deadweight: z.coerce.number().positive().optional(),
  lengthOverall: z.coerce.number().positive().optional(),
  beam: z.coerce.number().positive().optional(),
  depth: z.coerce.number().positive().optional(),
});

export const operationSchema = z.object({
  clientId: z.string().min(1, 'Client requis'),
  vesselId: z.string().min(1, 'Navire requis'),
  productType: z.string().min(1, 'Produit requis'),
  quantityRequested: z.coerce.number().positive('Quantité doit être positive'),
  unit: z.string().default('MT'),
  nominationRef: z.string().optional(),
  flashpoint: z.coerce.number().min(60, 'Point d\'éclair minimum 60°C').optional(),
});

export const clientSchema = z.object({
  name: z.string().min(2, 'Nom requis'),
  legalName: z.string().optional(),
  registrationNumber: z.string().optional(),
  taxId: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  country: z.string().optional(),
  postalCode: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email().optional().or(z.literal('')),
  contactPerson: z.string().optional(),
  contactPhone: z.string().optional(),
  contactEmail: z.string().email().optional().or(z.literal('')),
  paymentTerms: z.string().optional(),
  creditLimit: z.coerce.number().positive().optional(),
});

export const crewSchema = z.object({
  firstName: z.string().min(2, 'Prénom requis'),
  lastName: z.string().min(2, 'Nom requis'),
  position: z.string().optional(),
  rank: z.string().optional(),
  certificateNumber: z.string().optional(),
  certificateExpiry: z.string().optional(),
  medicalExpiry: z.string().optional(),
});

export const certificateSchema = z.object({
  type: z.string().min(1, 'Type requis'),
  name: z.string().min(2, 'Nom requis'),
  issuingAuthority: z.string().optional(),
  certificateNumber: z.string().optional(),
  issueDate: z.string().optional(),
  expiryDate: z.string().optional(),
  vesselId: z.string().optional(),
});

export const documentSchema = z.object({
  title: z.string().min(2, 'Titre requis'),
  type: z.string().min(1, 'Type requis'),
  description: z.string().optional(),
  vesselId: z.string().optional(),
});

export const notificationSchema = z.object({
  title: z.string().min(2, 'Titre requis'),
  message: z.string().optional(),
  type: z.enum(['info', 'warning', 'success', 'error']).default('info'),
  link: z.string().optional(),
});

export const settingSchema = z.object({
  key: z.string().min(2, 'Clé requise'),
  value: z.string().min(1, 'Valeur requise'),
  category: z.string().default('general'),
  description: z.string().optional(),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type VesselInput = z.infer<typeof vesselSchema>;
export type OperationInput = z.infer<typeof operationSchema>;
export type ClientInput = z.infer<typeof clientSchema>;
export type CrewInput = z.infer<typeof crewSchema>;
export type CertificateInput = z.infer<typeof certificateSchema>;
export type DocumentInput = z.infer<typeof documentSchema>;
