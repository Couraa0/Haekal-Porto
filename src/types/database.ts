export interface MetricItem {
  value: string;
  label: string;
}

export interface AboutHighlightItem {
  title: string;
  description: string;
}

export interface SiteProfile {
  id: number;
  navbar_brand: string;
  seo_title: string;

  // Hero
  availability_active: boolean;
  availability_text: string;
  full_name: string;
  typing_roles: string[];
  hero_headline: string;
  hero_description: string;
  primary_cta_text: string;
  primary_cta_link: string;
  secondary_cta_text: string;
  secondary_cta_link: string;
  cv_button_text: string;
  profile_photo_url: string;
  cv_file_url: string;
  metrics: MetricItem[];

  // About
  about_badge: string;
  about_title: string;
  about_description: string;
  about_highlights: AboutHighlightItem[];

  // Section Headers
  skills_badge: string;
  skills_title: string;
  skills_subtitle: string;

  experience_badge: string;
  experience_title: string;
  experience_subtitle: string;

  projects_badge: string;
  projects_title: string;
  projects_subtitle: string;

  certifications_badge: string;
  certifications_title: string;
  certifications_subtitle: string;

  // Contact & Footer
  contact_badge: string;
  contact_title: string;
  contact_subtitle: string;
  email: string;
  whatsapp: string;
  linkedin_url: string;
  linkedin_label: string;
  location: string;
  footer_tagline: string;
  footer_copyright: string;
  updated_at?: string;
}

export interface ProjectCategory {
  id: string;
  name: string;
  slug: string;
  sort_order: number;
  created_at?: string;
}

export interface ProjectItem {
  id: string;
  category_id: string | null;
  title: string;
  summary: string;
  detail_content: string;
  result_metric: string;
  tools: string[];
  thumbnail_url: string;
  attachment_url: string;
  attachment_label: string;
  is_featured: boolean;
  sort_order: number;
  created_at?: string;
  project_categories?: ProjectCategory | null;
}

export interface ExperienceItem {
  id: string;
  role_title: string;
  company_name: string;
  employment_type: string;
  location: string;
  period: string;
  logo_url: string;
  description: string;
  sort_order: number;
  created_at?: string;
}

export interface EducationItem {
  id: string;
  institution: string;
  degree: string;
  gpa: string;
  period: string;
  logo_url: string;
  description: string;
  sort_order: number;
  created_at?: string;
}

export interface SkillItem {
  id: string;
  category: string;
  name: string;
  level_badge: string;
  sort_order: number;
  created_at?: string;
}

export interface CertificationItem {
  id: string;
  name: string;
  issuer: string;
  issue_year: string;
  credential_id: string;
  credential_url: string;
  image_url: string;
  sort_order: number;
  created_at?: string;
}

export interface MessageItem {
  id: string;
  sender_name: string;
  sender_email: string;
  sender_phone?: string | null;
  subject: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export type WebsiteLogEventType =
  | 'page_view'
  | 'login_success'
  | 'login_failed'
  | 'logout'
  | 'contact_submit'
  | 'security_alert';

export type WebsiteLogSeverity = 'info' | 'warning' | 'danger';

export interface WebsiteLogItem {
  id: string;
  event_type: WebsiteLogEventType;
  severity: WebsiteLogSeverity;
  path: string;
  page_title: string;
  visitor_id: string;
  device_type: 'mobile' | 'tablet' | 'desktop';
  referrer: string;
  user_agent: string;
  summary: string;
  metadata?: Record<string, unknown>;
  created_at: string;
}

export interface BioSettings {
  id: number;
  seo_title: string;
  hub_badge_text: string;
  id_badge_code: string;
  status_active: boolean;
  status_text: string;
  location_override: string;

  main_card_badge: string;
  main_card_title: string;
  main_card_description: string;
  main_card_url: string;

  links_section_title: string;
  links_section_badge: string;
  highlights_section_title: string;
  highlights_section_badge: string;

  vcard_full_name: string;
  vcard_title: string;
  vcard_org: string;
  vcard_email: string;
  vcard_phone: string;
  vcard_url: string;
  vcard_note: string;

  show_qr_button: boolean;
  show_vcard_button: boolean;
  show_cv_button: boolean;
  show_featured_highlights: boolean;
  updated_at?: string;
}

export type BioIconKey =
  | 'linkedin'
  | 'mail'
  | 'whatsapp'
  | 'file-text'
  | 'globe'
  | 'calculator'
  | 'award'
  | 'briefcase';

export type BioAccentColor =
  | 'emerald'
  | 'forest'
  | 'teal'
  | 'blue'
  | 'amber'
  | 'slate';

export interface BioLinkRow {
  id: string;
  title: string;
  subtitle: string;
  url: string;
  icon_key: BioIconKey;
  accent_color: BioAccentColor;
  use_profile_cv: boolean;
  is_active: boolean;
  sort_order: number;
  created_at?: string;
}

export interface PortfolioBundle {
  profile: SiteProfile | null;
  categories: ProjectCategory[];
  projects: ProjectItem[];
  experiences: ExperienceItem[];
  educations: EducationItem[];
  skills: SkillItem[];
  certifications: CertificationItem[];
}

export interface BioHubBundle {
  profile: SiteProfile | null;
  settings: BioSettings | null;
  links: BioLinkRow[];
  projects: ProjectItem[];
  categories: ProjectCategory[];
  certifications: CertificationItem[];
}
