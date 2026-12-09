import CertShow from "@/components/home/certshow";
import CertPosition from "@/components/home/certposition";
import CertTrend from "@/components/home/certtrend";
import CertPath from "@/components/home/certpath";
import CertExam from "@/components/home/certexam";
import CertReview from "@/components/home/certreview";
import CertBetween from "@/components/home/certbetween";

export default function HomePage() {
  return (
    <main className="w-full">
      <CertShow />
      <CertPosition />
      <CertTrend />
      <CertPath />
      <CertExam />
      <CertBetween />
      <CertReview />
    </main>
  );
}
