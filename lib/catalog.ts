export type VendorSlug = string;

export interface Vendor {
  slug: string;
  name: string;
}

export interface Exam {
  vendor: VendorSlug;
  slug: string;
  examcode: string;
  examtitle: string;
  examname: string;
  examcertification: string;
  price: number;
  review: number;
  updateDate: string;
  totalQuestions: number;
  formats: string[];
  follower: string;
}
