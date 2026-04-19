import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function ProtectedPageShell({
  eyebrow,
  title,
  description,
  children,
}) {
  return (
    <div className="min-h-screen bg-background text-text-primary">
      <Navbar />
      <main className="pb-20">
        <section className="border-b border-gray-200 bg-[linear-gradient(180deg,#ffffff_0%,#fafafa_100%)]">
          <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-text-secondary">
              {eyebrow}
            </p>
            <h1 className="mt-4 text-4xl font-semibold tracking-tight text-text-primary sm:text-5xl">
              {title}
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-8 text-text-secondary sm:text-base">
              {description}
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          {children}
        </section>
      </main>
      <Footer />
    </div>
  );
}
