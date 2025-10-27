export enum RoutePath {
  Financials = '/financials',
  Forms = '/forms',
  Hub = '/menu',
  Insurance = '/insurance',
  Logout = '/logout',
  MedicationReview = '/medications',
  PatientInfo = '/patient-info',
  Profile = '/profile',
  ProfileEditContact = '/profile/edit-contact',
  ProfileEditBilling = '/profile/edit-billing',
  ProfileEditPersonal = '/profile/edit-personal',
  Screeners = '/questionnaires',
  SocialHistory = '/social-history',
  Pharmacy = '/pharmacies',
  SurgicalHistory = '/surgical-history',
  GynHistory = '/gyn-history',
  MedicalHistory = '/medical-history',
  FamilyHistory = '/family-history',
  Allergies = '/allergies',
}

export enum AuthRoutePath {
  AuthRedirect = '/auth-redirect',
  AuthVerification = '/verify',
  Base = '/authorization',
  AccDemographicAuth = '/client-demographic',
  FodDemographicAuth = '/on-demand',
  DemographicAuth = '/demographic',
  TFALanding = '/tfa',
  PCIReturnLanding = '/redirect/pci-to-financials',
  PortalLanding = '/portal-landing',
  WhoAreYou = '/who-are-you',
  OnDemandWhoAreYou = '/on-demand/who-are-you',
}

export enum InsuranceRoutePath {
  AddInsuranceCard = '/add',
  InsuranceCardReview = '', // used in amplitude analytics
}

export enum PharmaciesRoutes {
  PharmacyReview = '',
  AddPharmacy = '/add',
}

export enum FamilyHistoryRoutes {
  Root = '/family-history',
  Add = '/add',
  Edit = '/edit',
  Search = '/search',
}

export enum SurgicalHistoryRoutes {
  Add = '/add',
}

export enum AllergiesRoutes {
  Root = '/allergies',
  Add = '/add',
  Update = '/update',
  Search = '/search',
}

export enum MedicationsRoutePath {
  UpdateMedication = '/update',
  AddMedication = '/add',
  MedicationSearch = '/search',
}

export enum ErrorPath {
  PageNotFound = '/page-not-found',
  LWAError = '/lwa-error',
  Default = '/error',
}

export enum OnDemandRoutes {
  Base = '/on-demand',
  TreatmentPlan = '/treatment-plan',
  Forms = '/forms',
  Insurance = '/insurance',
  Success = '/success',
  Screeners = '/questionnaires',
  Logout = '/logout',
}
